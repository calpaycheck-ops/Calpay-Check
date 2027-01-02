export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: 'How do I calculate my take home pay in California in 2027?',
    answer:
      'Start with your gross pay, subtract pre tax deductions such as a traditional 401(k) and Section 125 health premiums, then subtract federal income tax, Social Security, Medicare, California income tax, and California SDI. Subtract any post tax deductions like Roth contributions or union dues, and what remains is your net take home pay. The calculator above walks through every step automatically.',
  },
  {
    question: 'What taxes are taken out of a California paycheck in 2027?',
    answer:
      'Employees pay federal income tax, Social Security (6.2% up to the $192,300 wage base in 2027), Medicare (1.45%, plus an additional 0.9% on wages over $200,000), California personal income tax (1% to 12.3%, plus 1% over $1 million), and California State Disability Insurance (SDI at 1.4% starting January 1, 2027). California has no city or county income tax. Unemployment insurance and the Employment Training Tax are paid by your employer.',
  },
  {
    question: 'How much is California SDI in 2027?',
    answer:
      'The California SDI withholding rate is 1.4% of all covered wages starting January 1, 2027, up from 1.3% previously. There is no wage cap, which means higher earners pay SDI on every dollar of covered income.',
  },
  {
    question: 'Does California tax overtime pay?',
    answer:
      'Yes. For payroll withholding, overtime and double time earnings are treated as regular wages, so federal income tax, California income tax, Social Security, Medicare, and SDI all apply. Note that if a federal deduction for qualified overtime premium pay applies to your return, you claim it when filing taxes rather than through standard paycheck withholding.',
  },
  {
    question: 'Why is my real paycheck slightly different from this estimate?',
    answer:
      'This tool annualizes your pay and applies published federal and California income tax brackets with the standard deduction and standard credits. Your employer runs exact IRS Publication 15T and California EDD withholding tables using every election on your W4 and DE4 forms, such as multiple jobs, extra withholding, itemized adjustments, or supplemental bonus withholding. Small differences of a few dollars are normal.',
  },
  {
    question: 'Are HSA contributions tax free in California?',
    answer:
      'No. California is one of the few states that does not conform to federal HSA tax rules. Cafeteria plan HSA contributions reduce your federal income tax, Social Security, and Medicare taxes, but California still includes HSA contributions in state taxable income. Our calculator accounts for this exact difference when you enter an HSA contribution.',
  },
  {
    question: 'What is the California minimum wage in 2027?',
    answer:
      'The California statewide minimum wage rises to $17.40 per hour starting January 1, 2027. Many cities and counties enforce higher local wage floors (such as San Francisco, Los Angeles, San Jose, and West Hollywood), and certain sectors including fast food and healthcare have separate higher minimums.',
  },
  {
    question: 'Does this calculator store or transmit my salary information?',
    answer:
      'No. All calculations run strictly in your browser using client side JavaScript. Saved comparison snapshots stay inside your own device storage and are never sent to any external server.',
  },
  {
    question: 'Is California paycheck tax the same in every city (LA, SF, San Diego)?',
    answer:
      'Yes. California prohibits cities and counties from levying local personal wage income taxes. Whether you work in Los Angeles, San Francisco, San Diego, San Jose, or Sacramento, your paycheck uses the exact same state income tax brackets and SDI rate. Only local minimum wages and cost of living differ.',
  },
  {
    question: 'How accurate is this California paycheck calculator for 2027 planning?',
    answer:
      'The calculator preserves our verified federal and California bracket engine (including California HSA nonconformity and exemption credits), while this page also lists the official 2027 statutory updates including the 1.4% SDI rate, $192,300 Social Security wage base, $25,500 employee 401(k) limit, and $17.40 minimum wage. For standard W2 paychecks, estimates closely track employer payroll withholding.',
  },
];
