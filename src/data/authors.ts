export interface AuthorProfile {
  name: string;
  role: string;
  slug: string;
  initials: string;
  accentClass: string;
  bio: string;
  focus: string[];
  sources: string;
}

export const AUTHORS: Record<string, AuthorProfile> = {
  'Elena Morales': {
    name: 'Elena Morales',
    role: 'Payroll & Tax Research Editor',
    slug: 'elena-morales',
    initials: 'EM',
    accentClass: 'from-emerald-500 to-cyan-500',
    bio: 'Elena maintains the federal and California withholding formulas behind CalPaycheck, translating annual IRS and Franchise Tax Board notices into plain-English paycheck examples. She reviews every rate update against primary government publications before it goes live.',
    focus: ['CA Income Tax Brackets', 'W-4 & DE 4 Withholding', 'Salary Breakdowns'],
    sources: 'IRS Rev. Proc. 2025-32, IRS Pub. 15-T, CA FTB Schedules X/Y/Z',
  },
  'David Chen': {
    name: 'David Chen',
    role: 'California Benefits & Tax Analyst',
    slug: 'david-chen',
    initials: 'DC',
    accentClass: 'from-sky-500 to-indigo-500',
    bio: 'David covers payroll deductions, pre-tax retirement accounts, and California non-conformity rules such as HSA state taxation and uncapped SDI. His guides focus on helping W-2 employees compare real take-home pay across benefit elections.',
    focus: ['401(k) & HSA Taxes', 'CA SDI (1.3%)', 'Bonus Withholding'],
    sources: 'CA EDD Payroll Notices, SSA Wage Base Bulletins, IRS Contribution Limits',
  },
  'Marcus Grant': {
    name: 'Marcus Grant',
    role: 'California Wage & Workplace Policy Writer',
    slug: 'marcus-grant',
    initials: 'MG',
    accentClass: 'from-amber-500 to-orange-500',
    bio: 'Marcus writes practical guides on California Labor Code § 510 overtime, double-time shifts, statewide minimum wage adjustments, and city-level pay ordinances. He tests hourly schedules directly against CalPaycheck’s overtime engine to keep every example accurate.',
    focus: ['Daily & Weekly Overtime', 'Minimum Wage Floors', 'Hourly Paychecks'],
    sources: 'CA DIR Labor Code § 510, Local City Minimum Wage Ordinances',
  },
};

export function getAuthorProfile(name: string): AuthorProfile {
  return (
    AUTHORS[name] || {
      name,
      role: 'CalPaycheck Editorial Contributor',
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      initials: name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      accentClass: 'from-emerald-500 to-sky-500',
      bio: 'Contributor to the CalPaycheck editorial research team covering 2026 California paycheck calculations, withholding rules, and take-home pay examples.',
      focus: ['California Paychecks', 'Tax Research'],
      sources: 'IRS, SSA, California FTB, and California EDD publications',
    }
  );
}
