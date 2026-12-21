/**
 * California Paycheck Calculator - 2026 Tax Engine
 * Sources: IRS 2026 inflation adjustments (Rev. Proc. 2025-32),
 * SSA 2026 wage base, California FTB Tax News Oct 2026 (Schedules X/Y/Z),
 * and CA EDD 2026 SDI rate.
 */

export type FilingStatus = 'single' | 'mfj' | 'hoh';
export type PayFrequency = 'weekly' | 'biweekly' | 'semimonthly' | 'monthly';
export type PayType = 'salary' | 'hourly';

export interface TaxBracket {
  cap: number;
  rate: number;
}

export const TAX_2026 = {
  year: 2026,
  updated: 'December 8, 2026',
  fed: {
    std: { single: 16100, mfj: 32200, hoh: 24150 } as Record<FilingStatus, number>,
    brackets: {
      single: [
        { cap: 12400, rate: 0.1 },
        { cap: 50400, rate: 0.12 },
        { cap: 105700, rate: 0.22 },
        { cap: 201775, rate: 0.24 },
        { cap: 256225, rate: 0.32 },
        { cap: 640600, rate: 0.35 },
        { cap: Infinity, rate: 0.37 },
      ],
      mfj: [
        { cap: 24800, rate: 0.1 },
        { cap: 100800, rate: 0.12 },
        { cap: 211400, rate: 0.22 },
        { cap: 403550, rate: 0.24 },
        { cap: 512450, rate: 0.32 },
        { cap: 768700, rate: 0.35 },
        { cap: Infinity, rate: 0.37 },
      ],
      hoh: [
        { cap: 17700, rate: 0.1 },
        { cap: 67450, rate: 0.12 },
        { cap: 105700, rate: 0.22 },
        { cap: 201750, rate: 0.24 },
        { cap: 256200, rate: 0.32 },
        { cap: 640600, rate: 0.35 },
        { cap: Infinity, rate: 0.37 },
      ],
    } as Record<FilingStatus, TaxBracket[]>,
    childCredit: 2200,
    otherDependentCredit: 500,
    k401Limit: 24500,
  },
  ss: {
    rate: 0.062,
    wageBase: 184500,
  },
  medicare: {
    rate: 0.0145,
    addlRate: 0.009,
    addlThreshold: 200000,
  },
  ca: {
    std: { single: 5900, mfj: 11800, hoh: 11800 } as Record<FilingStatus, number>,
    exemption: { single: 158, mfj: 316, hoh: 158 } as Record<FilingStatus, number>,
    dependentCredit: 491,
    sdiRate: 0.013,
    sdiRate2027: 0.014,
    mhstThreshold: 1000000,
    mhstRate: 0.01,
    minWage: 16.9,
    brackets: {
      single: [
        { cap: 11456, rate: 0.01 },
        { cap: 27157, rate: 0.02 },
        { cap: 42861, rate: 0.04 },
        { cap: 59498, rate: 0.06 },
        { cap: 75197, rate: 0.08 },
        { cap: 384109, rate: 0.093 },
        { cap: 460927, rate: 0.103 },
        { cap: 768213, rate: 0.113 },
        { cap: Infinity, rate: 0.123 },
      ],
      mfj: [
        { cap: 22912, rate: 0.01 },
        { cap: 54314, rate: 0.02 },
        { cap: 85722, rate: 0.04 },
        { cap: 118996, rate: 0.06 },
        { cap: 150394, rate: 0.08 },
        { cap: 768218, rate: 0.093 },
        { cap: 921854, rate: 0.103 },
        { cap: 1536426, rate: 0.113 },
        { cap: Infinity, rate: 0.123 },
      ],
      hoh: [
        { cap: 22927, rate: 0.01 },
        { cap: 54316, rate: 0.02 },
        { cap: 70018, rate: 0.04 },
        { cap: 86654, rate: 0.06 },
        { cap: 102356, rate: 0.08 },
        { cap: 522385, rate: 0.093 },
        { cap: 626864, rate: 0.103 },
        { cap: 1044771, rate: 0.113 },
        { cap: Infinity, rate: 0.123 },
      ],
    } as Record<FilingStatus, TaxBracket[]>,
  },
};

export const PAY_PERIODS: Record<PayFrequency, number> = {
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
};

export const FREQUENCY_LABELS: Record<PayFrequency, string> = {
  weekly: 'Weekly',
  biweekly: 'Every 2 weeks',
  semimonthly: 'Twice a month',
  monthly: 'Monthly',
};

export const STATUS_LABELS: Record<FilingStatus, string> = {
  single: 'Single',
  mfj: 'Married filing jointly',
  hoh: 'Head of household',
};

export interface PaycheckInput {
  payType: PayType;
  salary: number;
  rate: number;
  hours: number;
  otHours: number;
  dtHours: number;
  frequency: PayFrequency;
  status: FilingStatus;
  k401Pct: number;
  health: number; // per paycheck, Section 125 pre-tax
  hsa: number; // per paycheck, federal & FICA pre-tax (taxed by CA)
  postTax: number; // per paycheck
  extraFed: number; // per paycheck
  children: number;
  otherDeps: number;
}

export const DEFAULT_INPUT: PaycheckInput = {
  payType: 'salary',
  salary: 75000,
  rate: 28,
  hours: 40,
  otHours: 0,
  dtHours: 0,
  frequency: 'biweekly',
  status: 'single',
  k401Pct: 0,
  health: 0,
  hsa: 0,
  postTax: 0,
  extraFed: 0,
  children: 0,
  otherDeps: 0,
};

export interface BracketSlice {
  floor: number;
  cap: number;
  rate: number;
  taxableInBracket: number;
  taxInBracket: number;
  fillRatio: number;
}

export interface PaycheckResult {
  periods: number;
  annual: {
    gross: number;
    k401: number;
    k401Capped: boolean;
    health: number;
    hsa: number;
    fedTax: number;
    ss: number;
    med: number;
    addlMed: number;
    caTax: number;
    caMhst: number;
    sdi: number;
    post: number;
    totalTax: number;
    net: number;
  };
  effectiveRate: number;
  takeHomeRatio: number;
  fedMarginal: number;
  caMarginal: number;
  fedTaxable: number;
  caTaxable: number;
  fedSlices: BracketSlice[];
  caSlices: BracketSlice[];
}

function nz(v: number): number {
  return Number.isFinite(v) && v > 0 ? v : 0;
}

export function computeBracketSlices(income: number, table: TaxBracket[]): BracketSlice[] {
  const slices: BracketSlice[] = [];
  let prev = 0;
  for (let i = 0; i < table.length; i++) {
    const { cap, rate } = table[i];
    const taxableInBracket = Math.max(0, Math.min(income, cap) - prev);
    const width = cap === Infinity ? Math.max(taxableInBracket, 100000) : cap - prev;
    const fillRatio = cap === Infinity ? (taxableInBracket > 0 ? 1 : 0) : Math.min(1, taxableInBracket / width);
    slices.push({
      floor: prev,
      cap,
      rate,
      taxableInBracket,
      taxInBracket: taxableInBracket * rate,
      fillRatio,
    });
    prev = cap;
  }
  return slices;
}

export function bracketTax(income: number, table: TaxBracket[]): number {
  let tax = 0;
  let prev = 0;
  for (let i = 0; i < table.length; i++) {
    const { cap, rate } = table[i];
    if (income > prev) {
      tax += (Math.min(income, cap) - prev) * rate;
    }
    if (income <= cap) break;
    prev = cap;
  }
  return tax;
}

export function marginalRate(income: number, table: TaxBracket[]): number {
  for (let i = 0; i < table.length; i++) {
    if (income <= table[i].cap) return table[i].rate;
  }
  return table[table.length - 1].rate;
}

export function calculatePaycheck(inp: PaycheckInput): PaycheckResult {
  const st: FilingStatus = TAX_2026.fed.brackets[inp.status] ? inp.status : 'single';
  const P = PAY_PERIODS[inp.frequency] || 26;

  let annualGross = 0;
  if (inp.payType === 'hourly') {
    const weekly =
      nz(inp.rate) * nz(inp.hours) +
      nz(inp.rate) * 1.5 * nz(inp.otHours) +
      nz(inp.rate) * 2 * nz(inp.dtHours);
    annualGross = weekly * 52;
  } else {
    annualGross = nz(inp.salary);
  }

  const rawK401 = (annualGross * Math.min(nz(inp.k401Pct), 100)) / 100;
  const k401 = Math.min(rawK401, TAX_2026.fed.k401Limit);
  const k401Capped = rawK401 > TAX_2026.fed.k401Limit;

  const health = Math.min(nz(inp.health) * P, annualGross);
  const hsa = Math.min(nz(inp.hsa) * P, Math.max(0, annualGross - health));
  const post = nz(inp.postTax) * P;
  const extraFed = nz(inp.extraFed) * P;
  const kids = Math.floor(nz(inp.children));
  const others = Math.floor(nz(inp.otherDeps));

  // Section 125 health premiums & cafeteria-plan HSA reduce FICA wages
  const ficaWages = Math.max(0, annualGross - health - hsa);

  // Federal income tax
  const fedTaxable = Math.max(0, annualGross - k401 - health - hsa - TAX_2026.fed.std[st]);
  const fedCredit = kids * TAX_2026.fed.childCredit + others * TAX_2026.fed.otherDependentCredit;
  const fedTax = Math.max(0, bracketTax(fedTaxable, TAX_2026.fed.brackets[st]) - fedCredit) + extraFed;

  // FICA
  const ss = Math.min(ficaWages, TAX_2026.ss.wageBase) * TAX_2026.ss.rate;
  const addlMed = Math.max(0, ficaWages - TAX_2026.medicare.addlThreshold) * TAX_2026.medicare.addlRate;
  const med = ficaWages * TAX_2026.medicare.rate + addlMed;

  // California income tax (CA does NOT conform to federal HSA exclusion)
  const caTaxable = Math.max(0, annualGross - k401 - health - TAX_2026.ca.std[st]);
  const caMhst = Math.max(0, caTaxable - TAX_2026.ca.mhstThreshold) * TAX_2026.ca.mhstRate;
  const caBase = bracketTax(caTaxable, TAX_2026.ca.brackets[st]) + caMhst;
  const caCredit = TAX_2026.ca.exemption[st] + (kids + others) * TAX_2026.ca.dependentCredit;
  const caTax = Math.max(0, caBase - caCredit);

  // CA SDI (1.3% of all wages, no cap; CA SDI applies to gross less Sec 125 health)
  const sdiWages = Math.max(0, annualGross - health);
  const sdi = sdiWages * TAX_2026.ca.sdiRate;

  const totalTax = fedTax + ss + med + caTax + sdi;
  const net = annualGross - k401 - health - hsa - post - totalTax;

  return {
    periods: P,
    annual: {
      gross: annualGross,
      k401,
      k401Capped,
      health,
      hsa,
      fedTax,
      ss,
      med,
      addlMed,
      caTax,
      caMhst,
      sdi,
      post,
      totalTax,
      net,
    },
    effectiveRate: annualGross > 0 ? totalTax / annualGross : 0,
    takeHomeRatio: annualGross > 0 ? Math.max(0, net) / annualGross : 0,
    fedMarginal: marginalRate(fedTaxable, TAX_2026.fed.brackets[st]),
    caMarginal: marginalRate(caTaxable, TAX_2026.ca.brackets[st]),
    fedTaxable,
    caTaxable,
    fedSlices: computeBracketSlices(fedTaxable, TAX_2026.fed.brackets[st]),
    caSlices: computeBracketSlices(caTaxable, TAX_2026.ca.brackets[st]),
  };
}

export const REFERENCE_SALARIES = [
  30000, 40000, 50000, 60000, 65000, 70000, 75000, 80000, 90000, 100000, 120000, 135000, 150000,
  175000, 200000, 250000,
];

export const fmtMoney = (n: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);

export const fmtMoney0 = (n: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);

export const fmtPct = (ratio: number, digits = 1): string =>
  `${(ratio * 100).toFixed(digits).replace(/\.0$/, '')}%`;
