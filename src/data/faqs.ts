export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: 'How do I calculate my take-home pay in California?',
    answer:
      'Start with your gross pay, subtract pre-tax deductions such as a traditional 401(k) and Section 125 health premiums, then subtract federal income tax, Social Security, Medicare, California income tax, and California SDI. Subtract any post-tax deductions like Roth contributions or union dues, and what remains is your net (take-home) pay. The calculator above handles every step automatically for 2026.',
  },
  {
    question: 'What taxes are taken out of a paycheck in California?',
    answer:
      'Employees pay federal income tax, Social Security (6.2% up to $184,500 in 2026), Medicare (1.45%, plus an additional 0.9% on wages over $200,000), California personal income tax (1% to 12.3%, plus 1% over $1 million), and California State Disability Insurance (SDI at 1.3%). California has no city or county income tax. Unemployment insurance and the Employment Training Tax are paid by your employer.',
  },
  {
    question: 'How much is California SDI in 2026?',
    answer:
      'The 2026 California SDI withholding rate is 1.3% of all taxable wages. Since January 1, 2024, there has been no wage cap, meaning high earners pay SDI on every dollar earned. The California EDD has announced that the SDI rate rises to 1.4% starting January 1, 2027.',
  },
  {
    question: 'Does California tax overtime pay?',
    answer:
      'Yes. For payroll withholding, overtime and double-time earnings are treated as regular wages, so federal income tax, California income tax, Social Security, Medicare, and SDI all apply. Note that if a federal deduction for qualified overtime premium pay applies to your return, you claim it when filing taxes rather than through standard paycheck withholding.',
  },
  {
    question: 'Why is my real paycheck slightly different from this estimate?',
    answer:
      'This tool annualizes your pay and applies the 2026 tax brackets with the standard deduction and standard credits. Your employer runs exact IRS Publication 15-T and California EDD withholding tables using every election on your W-4 and DE 4 (multiple jobs, extra withholding, itemized adjustments, or mid-year bonus supplemental withholding). Small differences of a few dollars are normal.',
  },
  {
    question: 'Are HSA contributions tax-free in California?',
    answer:
      'No—California is one of the few states that does not conform to federal HSA tax rules. Cafeteria-plan HSA contributions reduce your federal income tax, Social Security, and Medicare taxes, but California still includes HSA contributions in state taxable income. Our calculator accounts for this exact difference when you enter an HSA contribution.',
  },
  {
    question: 'What is the California minimum wage in 2026?',
    answer:
      'The California statewide minimum wage is $16.90 per hour in 2026. Many cities and counties enforce higher local wage floors (such as San Francisco, Los Angeles, San Jose, and West Hollywood), and certain sectors including fast food and healthcare have separate higher minimums.',
  },
  {
    question: 'Does this calculator store or transmit my salary information?',
    answer:
      'No. All calculations run strictly in your browser using client-side JavaScript. Saved comparison snapshots stay inside your own device storage (localStorage) and are never sent to any external server.',
  },
  {
    question: 'Is California paycheck tax the same in every city (LA, SF, San Diego)?',
    answer:
      'Yes. California prohibits cities and counties from levying local personal wage income taxes. Whether you work in Los Angeles, San Francisco, San Diego, San Jose, or Sacramento, your paycheck uses the exact same state income tax brackets and 1.3% SDI rate—only local minimum wages and cost of living differ.',
  },
  {
    question: 'How accurate is a free California paycheck calculator for 2026?',
    answer:
      'Our California paycheck calculator uses official 2026 IRS Rev. Proc. 2025-32 federal brackets, the $184,500 Social Security wage cap, California FTB 2026 Schedules X/Y/Z, and the 1.3% uncapped CA SDI rate (plus HSA non-conformity). For standard W-2 paychecks, estimates typically land within a few dollars of your employer’s actual payroll withholding.',
  },
];
