import React, { useState } from 'react';
import { Check, Copy, Mail, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { AUTHORS } from '../data/authors';
import { Breadcrumbs, handleSpaClick } from './Breadcrumbs';

export type InfoPageType =
  | 'about'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'disclaimer'
  | 'cookie-policy'
  | 'editorial-policy'
  | 'advertising-disclosure';

interface InfoPageProps {
  page: InfoPageType;
  onNavigate: (path: string) => void;
  onOpenCookiePrefs?: () => void;
}

const PAGE_LABELS: Record<InfoPageType, string> = {
  about: 'About Us',
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
  disclaimer: 'Tax Disclaimer',
  'cookie-policy': 'Cookie Policy',
  'editorial-policy': 'Editorial Policy',
  'advertising-disclosure': 'Advertising Disclosure',
  contact: 'Contact Us',
};

const CONTACT_EMAIL = 'hello@calpaycheck.online';
const UPDATED_DATE = 'December 31, 2026';

export function InfoPages({ page, onNavigate, onOpenCookiePrefs }: InfoPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Question');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const mailtoHref = (() => {
    const subject = `[CalPaycheck] ${topic}`;
    const bodyLines = [
      name.trim() ? `Name: ${name.trim()}` : null,
      email.trim() ? `Reply email: ${email.trim()}` : null,
      `Topic: ${topic}`,
      '',
      message.trim(),
    ].filter((line): line is string => line !== null);
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
  })();

  const linkClass =
    'font-medium text-[#4338CA] dark:text-[#C4B5FD] underline decoration-[#4338CA]/40 dark:decoration-[#C4B5FD]/40 underline-offset-2 hover:decoration-current';

  return (
    <div className="max-w-3xl mx-auto px-5 pt-8">
      <Breadcrumbs
        items={[{ label: 'Calculator', href: '/' }, { label: PAGE_LABELS[page] }]}
        onNavigate={onNavigate}
      />
      <div className="glass-panel rounded-2xl p-7 sm:p-10 space-y-6">
        {page === 'about' && (
          <>
            <p className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD]">
              About calpaycheck.online · Updated {UPDATED_DATE}
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
              About CalPaycheck
            </h1>
            <div className="space-y-5 text-sm sm:text-base leading-[1.75] text-[#2A315A] dark:text-[#CBD5E1]">
              <p>
                CalPaycheck (<strong>calpaycheck.online</strong>) is an independent California
                paycheck calculator and payroll education site built for California employees, job
                seekers, freelancers transitioning to W-2 roles, and small-business hiring managers.
                Our mission is to make California take-home pay clear, transparent, and private—with
                no account signup and no paywall.
              </p>

              <section className="space-y-2.5">
                <h2 className="font-serif text-2xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  How our calculations stay accurate
                </h2>
                <p>
                  Every rate and threshold inside our calculator and guides is checked against
                  primary government publications rather than third-party summaries:
                </p>
                <ul className="list-disc list-inside space-y-1.5">
                  <li>
                    <a
                      href="https://www.irs.gov/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      IRS
                    </a>{' '}
                    Revenue Procedure 2025-32 federal income tax brackets, standard deductions, and
                    Publication 15-T withholding methods, plus 2027{' '}
                    <a
                      href="https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      401(k) contribution limits ($25,500)
                    </a>
                    .
                  </li>
                  <li>
                    Social Security wage base thresholds ($184,500 in 2026;{' '}
                    <a
                      href="https://public-inspection.federalregister.gov/2026-21796.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      $192,300 in 2027
                    </a>
                    ).
                  </li>
                  <li>
                    California Franchise Tax Board (FTB) Schedules X, Y, and Z, standard deductions,
                    exemption credits, and HSA non-conformity rules.
                  </li>
                  <li>
                    <a
                      href="https://edd.ca.gov/en/Payroll_taxes/Rates_and_withholding"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      California EDD
                    </a>{' '}
                    SDI rates (1.3% uncapped in 2026; 1.4% starting January 1, 2027).
                  </li>
                  <li>
                    <a
                      href="https://dir.ca.gov/DIRNews/2026/2026-66.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      California DIR
                    </a>{' '}
                    statewide minimum wage and Labor Code § 510 overtime rules.
                  </li>
                </ul>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-serif text-2xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Privacy-first by design
                </h2>
                <p>
                  Every paycheck, overtime, and tax-bracket calculation runs 100% locally in your
                  web browser. We never send, log, or store the salaries, hourly wages, or dependent
                  counts you enter. Saved comparison snapshots stay exclusively on your own device.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-serif text-2xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  How CalPaycheck is funded
                </h2>
                <p>
                  To keep every calculator and guide free, CalPaycheck is supported by display
                  advertising such as Google AdSense. Advertisements never influence our tax
                  formulas, salary breakdowns, or editorial guides. Learn more in our{' '}
                  <a
                    href="/advertising-disclosure"
                    onClick={(e) => handleSpaClick(e, '/advertising-disclosure', onNavigate)}
                    className={linkClass}
                  >
                    Advertising Disclosure
                  </a>{' '}
                  and{' '}
                  <a
                    href="/editorial-policy"
                    onClick={(e) => handleSpaClick(e, '/editorial-policy', onNavigate)}
                    className={linkClass}
                  >
                    Editorial Policy
                  </a>
                  .
                </p>
              </section>

              <section className="pt-4 border-t border-[#4338CA]/15 dark:border-white/10 space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Editorial Team &amp; Contributors
                </h2>
                <div className="space-y-4">
                  {Object.values(AUTHORS).map((author) => (
                    <div
                      key={author.slug}
                      className="rounded-xl border border-[#4338CA]/15 dark:border-white/12 bg-white/30 dark:bg-white/5 p-4 flex gap-4 items-start"
                    >
                      <div
                        aria-hidden="true"
                        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${author.accentClass} text-white font-serif font-bold text-base flex items-center justify-center shrink-0`}
                      >
                        {author.initials}
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="font-semibold text-[#0F1435] dark:text-[#F8FAFC] text-base">
                          {author.name}
                        </h3>
                        <p className="text-xs text-[#4338CA] dark:text-[#C4B5FD]">{author.role}</p>
                        <p className="text-sm text-[#3A426E] dark:text-[#CBD5E1] leading-relaxed">
                          {author.bio}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <p className="pt-2">
                Questions or corrections?{' '}
                <a
                  href="/contact"
                  onClick={(e) => handleSpaClick(e, '/contact', onNavigate)}
                  className={linkClass}
                >
                  Contact our editorial team →
                </a>
              </p>
            </div>
          </>
        )}

        {page === 'privacy' && (
          <>
            <p className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD]">
              Last updated: {UPDATED_DATE}
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
              Privacy Policy
            </h1>
            <div className="space-y-5 text-sm sm:text-base leading-[1.75] text-[#2A315A] dark:text-[#CBD5E1]">
              <p>
                CalPaycheck (<strong>https://calpaycheck.online</strong>) respects your privacy.
                This Privacy Policy explains what information is processed when you visit our site,
                how advertising cookies work when enabled, and how you can exercise your privacy
                rights under California law (CCPA/CPRA) and European/UK law (GDPR).
              </p>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  1. Calculator inputs stay on your device
                </h2>
                <p>
                  All paycheck, salary, hourly, overtime, and tax-bracket calculations run entirely
                  in your browser using client-side JavaScript. We do not collect, transmit, store,
                  or sell your income figures, filing status, 401(k) deferrals, or dependent details.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  2. Local browser storage (localStorage)
                </h2>
                <p>
                  We use essential browser storage solely to remember your light/dark display theme,
                  optional paycheck comparison snapshots you save, and your cookie consent choice.
                  You can clear this data at any time through your browser settings.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  3. Standard web server logs
                </h2>
                <p>
                  Like most websites, our hosting provider automatically records standard technical
                  request data (such as IP address, browser type, referring URL, date/time, and
                  requested page path) for security, reliability, and abuse prevention. We do not
                  combine these logs with calculator inputs.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  4. Google AdSense &amp; third-party advertising cookies
                </h2>
                <p>
                  CalPaycheck may use Google AdSense to display advertisements. Third-party vendors,
                  including Google, use cookies to serve ads based on a user’s prior visits to this
                  website or other websites. Google’s use of advertising cookies enables it and its
                  partners to serve ads based on your visit to <strong>calpaycheck.online</strong>{' '}
                  and/or other sites on the Internet.
                </p>
                <p>
                  We use Google Consent Mode v2 so advertising cookies default to{' '}
                  <strong>denied</strong> until you choose to accept them in our cookie banner. You
                  can opt out of personalized advertising anytime through{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Google Ads Settings
                  </a>
                  , review how Google uses data at{' '}
                  <a
                    href="https://policies.google.com/technologies/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Google Advertising Policies
                  </a>
                  , or opt out of participating third-party ad networks at{' '}
                  <a
                    href="https://optout.aboutads.info/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    aboutads.info
                  </a>
                  .
                </p>
                {onOpenCookiePrefs && (
                  <button
                    type="button"
                    onClick={onOpenCookiePrefs}
                    className="mt-1 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-[#4338CA]/25 dark:border-[#8B5CF6]/35 text-[#4338CA] dark:text-[#C4B5FD] hover:bg-[#4338CA]/8 dark:hover:bg-[#8B5CF6]/10 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Manage Cookie Preferences
                  </button>
                )}
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  5. California Privacy Rights (CCPA / CPRA)
                </h2>
                <p>
                  California residents have the right to know what personal information is
                  collected, request deletion of personal information we hold (if any, such as an
                  email you send us), opt out of the “sale” or “sharing” of personal information for
                  cross-context behavioral advertising (via Cookie Preferences above), and not be
                  discriminated against for exercising these rights.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  6. EEA &amp; UK Privacy Rights (GDPR)
                </h2>
                <p>
                  If you visit from the European Economic Area, United Kingdom, or Switzerland,
                  advertising cookies are only placed with your explicit consent. You may withdraw
                  or change your consent anytime using the “Cookie Preferences” control in our
                  footer, and you have the right to access, rectify, or erase any personal data you
                  send us by email.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  7. Children’s privacy (COPPA)
                </h2>
                <p>
                  CalPaycheck is intended for working adults and general audiences aged 13 and
                  older. We do not knowingly collect personal information from children under 13.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  8. External links, policy updates &amp; contact
                </h2>
                <p>
                  Our guides link to official government sources (such as IRS, SSA, FTB, EDD, and
                  DIR). We are not responsible for the privacy practices of external websites. If we
                  update this Privacy Policy, we will revise the “Last updated” date at the top of
                  this page.
                </p>
                <p>
                  For privacy inquiries or data requests, email{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              </section>
            </div>
          </>
        )}

        {page === 'cookie-policy' && (
          <>
            <p className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD]">
              Last updated: {UPDATED_DATE}
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
              Cookie Policy
            </h1>
            <div className="space-y-5 text-sm sm:text-base leading-[1.75] text-[#2A315A] dark:text-[#CBD5E1]">
              <p>
                This Cookie Policy explains how <strong>calpaycheck.online</strong> uses local
                browser storage and cookies, including how Google AdSense advertising cookies
                operate when enabled and how you can control them at any time.
              </p>

              <section className="space-y-3">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Storage &amp; cookies used on CalPaycheck
                </h2>
                <div className="rounded-xl border border-[#4338CA]/15 dark:border-white/12 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-xs text-[#5B6489] dark:text-[#A5B4D4] border-b border-[#4338CA]/15 dark:border-white/10 bg-[#4338CA]/5 dark:bg-white/5">
                        <th className="text-left font-semibold py-2.5 px-3.5">Name / Provider</th>
                        <th className="text-left font-semibold py-2.5 px-3.5">Category</th>
                        <th className="text-left font-semibold py-2.5 px-3.5">Purpose</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#4338CA]/10 dark:divide-white/8 text-xs sm:text-sm">
                      <tr>
                        <td className="py-2.5 px-3.5 font-mono text-xs">calpaycheck_theme_v1</td>
                        <td className="py-2.5 px-3.5">Essential (localStorage)</td>
                        <td className="py-2.5 px-3.5">Remembers Indigo Dark or Pearl Light mode</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3.5 font-mono text-xs">calpaycheck_scenarios_v1</td>
                        <td className="py-2.5 px-3.5">Essential (localStorage)</td>
                        <td className="py-2.5 px-3.5">Stores up to 3 comparison snapshots locally</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3.5 font-mono text-xs">
                          calpaycheck_cookie_consent_v1
                        </td>
                        <td className="py-2.5 px-3.5">Essential (localStorage)</td>
                        <td className="py-2.5 px-3.5">Saves your cookie consent choice</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3.5">Google AdSense / DoubleClick</td>
                        <td className="py-2.5 px-3.5">Advertising (optional)</td>
                        <td className="py-2.5 px-3.5">
                          Serves and measures ads when advertising consent is granted
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  How to manage or withdraw your consent
                </h2>
                <p>
                  Advertising cookies remain turned off by default via Google Consent Mode v2 until
                  you accept them. You can update your choice at any time using the button below or
                  the “Cookie Preferences” link in the website footer.
                </p>
                {onOpenCookiePrefs && (
                  <button
                    type="button"
                    onClick={onOpenCookiePrefs}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#4338CA] text-white hover:bg-[#3730A3] dark:bg-[#8B5CF6] dark:text-[#F8FAFC] cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Manage Cookie Preferences
                  </button>
                )}
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Opt-out links &amp; browser controls
                </h2>
                <p>
                  You can also block or delete cookies in Chrome, Safari, Firefox, or Edge settings,
                  or manage personalized ads directly via{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Google Ads Settings
                  </a>
                  ,{' '}
                  <a
                    href="https://optout.networkadvertising.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Network Advertising Initiative
                  </a>
                  , and{' '}
                  <a
                    href="https://optout.aboutads.info/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Digital Advertising Alliance
                  </a>
                  .
                </p>
              </section>
            </div>
          </>
        )}

        {page === 'terms' && (
          <>
            <p className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD]">
              Last updated: {UPDATED_DATE}
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
              Terms &amp; Conditions
            </h1>
            <div className="space-y-5 text-sm sm:text-base leading-[1.75] text-[#2A315A] dark:text-[#CBD5E1]">
              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  1. Acceptance of terms
                </h2>
                <p>
                  By accessing or using <strong>calpaycheck.online</strong> (CalPaycheck), you agree
                  to these Terms &amp; Conditions. If you do not agree with any part of these terms,
                  please discontinue using the site.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  2. Informational estimates only
                </h2>
                <p>
                  CalPaycheck provides paycheck, overtime, tax-bracket, and salary-comparison
                  estimates for general educational use only. Nothing on this site constitutes legal,
                  accounting, tax, financial, or payroll advice. Always verify actual withholding
                  and tax filings with your employer’s payroll department, the IRS, the California
                  FTB/EDD, or a licensed CPA.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  3. Intellectual property &amp; acceptable use
                </h2>
                <p>
                  The site’s design, written guides, tables, and original code are owned by
                  CalPaycheck and protected by applicable copyright laws. You may use the
                  calculators for personal or internal workplace planning and quote short excerpts
                  with attribution and a link back to calpaycheck.online. You may not scrape,
                  republish full articles without permission, disrupt service availability, or
                  attempt unauthorized access.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  4. Third-party links &amp; advertisements
                </h2>
                <p>
                  Our pages link to government publications and may display third-party
                  advertisements such as Google AdSense. We do not endorse and are not responsible
                  for the content, offers, or privacy practices of external websites or advertisers.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  5. Disclaimer of warranties &amp; limitation of liability
                </h2>
                <p>
                  CalPaycheck is provided on an “as is” and “as available” basis without warranties
                  of any kind, express or implied, including accuracy, completeness, or fitness for
                  a particular purpose. To the fullest extent permitted by law, CalPaycheck shall not
                  be liable for any direct, indirect, incidental, or consequential damages arising
                  from your use of the calculators, articles, or estimates.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  6. Governing law &amp; updates
                </h2>
                <p>
                  These terms are governed by the laws of the State of California, United States,
                  without regard to conflict-of-law principles. We may revise these Terms &amp;
                  Conditions at any time by updating this page. Questions can be sent to{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              </section>
            </div>
          </>
        )}

        {page === 'disclaimer' && (
          <>
            <p className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD]">
              Last updated: {UPDATED_DATE}
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
              Tax &amp; Editorial Disclaimer
            </h1>
            <div className="space-y-5 text-sm sm:text-base leading-[1.75] text-[#2A315A] dark:text-[#CBD5E1]">
              <p>
                All tools, tables, salary breakdowns, and articles on{' '}
                <strong>calpaycheck.online</strong> are provided strictly for general educational
                and informational purposes.
              </p>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  No tax, legal, or financial advice
                </h2>
                <p>
                  CalPaycheck is not a CPA firm, law firm, financial advisor, or payroll processor.
                  You should not rely on this site as a substitute for advice from a qualified
                  professional familiar with your individual tax situation.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Not affiliated with government agencies
                </h2>
                <p>
                  CalPaycheck is an independent website and is not endorsed by, sponsored by, or
                  affiliated with the Internal Revenue Service (IRS), Social Security Administration
                  (SSA), California Franchise Tax Board (FTB), California Employment Development
                  Department (EDD), or California Department of Industrial Relations (DIR).
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Why your real paystub may differ
                </h2>
                <p>
                  Our calculators model published federal and California rate schedules closely,
                  but real paychecks vary based on exact W-4 and DE 4 elections, mid-year job
                  changes, supplemental bonus withholding, imputed income, garnishments, and local
                  city minimum wage rules. Always confirm official figures with HR or a licensed
                  tax advisor.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Advertising disclosure
                </h2>
                <p>
                  This website may display third-party advertisements (such as Google AdSense) to
                  keep our tools free. Ads are clearly labeled and do not constitute endorsements.
                  Read our full{' '}
                  <a
                    href="/advertising-disclosure"
                    onClick={(e) => handleSpaClick(e, '/advertising-disclosure', onNavigate)}
                    className={linkClass}
                  >
                    Advertising Disclosure
                  </a>
                  .
                </p>
              </section>
            </div>
          </>
        )}

        {page === 'editorial-policy' && (
          <>
            <p className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD]">
              Last updated: {UPDATED_DATE}
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
              Editorial Policy &amp; Methodology
            </h1>
            <div className="space-y-5 text-sm sm:text-base leading-[1.75] text-[#2A315A] dark:text-[#CBD5E1]">
              <p>
                Because paycheck and tax information directly affects personal finances, CalPaycheck
                follows strict sourcing, review, and labeling standards across every tool and blog
                guide published on <strong>calpaycheck.online</strong>.
              </p>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Primary government sources only
                </h2>
                <p>
                  Every tax bracket, deduction, SDI percentage, Social Security wage base, 401(k)
                  limit, and minimum wage cited on CalPaycheck is verified against official
                  publications from the IRS, Social Security Administration, Federal Register,
                  California FTB, California EDD, and California DIR—and linked directly inside
                  our guides so readers can verify every number themselves.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Clear tax-year labeling &amp; updates
                </h2>
                <p>
                  We label the exact tax year on every page, table, and calculator example (for
                  instance, distinguishing 2026 rates such as 1.3% SDI and $16.90 minimum wage from
                  2027 updates such as 1.4% SDI and $17.40 minimum wage). When agencies publish
                  mid-year notices or annual adjustments, we update the affected guides and revise
                  their “Updated” date.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Editorial independence
                </h2>
                <p>
                  Advertising never determines what we write or how our formulas work. We do not
                  accept payment to alter tax guides, promote payroll vendors, or publish sponsored
                  rankings.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Corrections &amp; reader feedback
                </h2>
                <p>
                  If you spot an outdated city wage floor, broken link, or calculation discrepancy,
                  please report it via{' '}
                  <a
                    href="/contact"
                    onClick={(e) => handleSpaClick(e, '/contact', onNavigate)}
                    className={linkClass}
                  >
                    our Contact page
                  </a>{' '}
                  or email{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
                    {CONTACT_EMAIL}
                  </a>
                  . Verified errors are corrected promptly.
                </p>
              </section>
            </div>
          </>
        )}

        {page === 'advertising-disclosure' && (
          <>
            <p className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD]">
              Last updated: {UPDATED_DATE}
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
              Advertising Disclosure
            </h1>
            <div className="space-y-5 text-sm sm:text-base leading-[1.75] text-[#2A315A] dark:text-[#CBD5E1]">
              <p>
                CalPaycheck is free for everyone to use. To cover hosting, research, and ongoing
                tax-table maintenance on <strong>calpaycheck.online</strong>, we may display
                third-party advertising served through Google AdSense.
              </p>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Clear separation between ads and content
                </h2>
                <p>
                  All advertisements are clearly labeled with an “Advertisement” heading and kept
                  visually distinct from calculator controls, buttons, and editorial text so
                  visitors never confuse an ad with navigation or a tax recommendation.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  No endorsement or editorial bias
                </h2>
                <p>
                  Display ads are selected automatically by Google’s ad systems—not by CalPaycheck
                  editors. The appearance of an ad does not constitute an endorsement, warranty, or
                  recommendation of any financial product, tax software, or service.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                  Your ad privacy controls
                </h2>
                <p>
                  Learn how advertising cookies work in our{' '}
                  <a
                    href="/cookie-policy"
                    onClick={(e) => handleSpaClick(e, '/cookie-policy', onNavigate)}
                    className={linkClass}
                  >
                    Cookie Policy
                  </a>{' '}
                  and{' '}
                  <a
                    href="/privacy"
                    onClick={(e) => handleSpaClick(e, '/privacy', onNavigate)}
                    className={linkClass}
                  >
                    Privacy Policy
                  </a>
                  , or update your consent choice anytime below.
                </p>
                {onOpenCookiePrefs && (
                  <button
                    type="button"
                    onClick={onOpenCookiePrefs}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-[#4338CA]/25 dark:border-[#8B5CF6]/35 text-[#4338CA] dark:text-[#C4B5FD] hover:bg-[#4338CA]/8 dark:hover:bg-[#8B5CF6]/10 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Manage Cookie Preferences
                  </button>
                )}
              </section>
            </div>
          </>
        )}

        {page === 'contact' && (
          <>
            <p className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD]">Get in touch</p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
              Contact CalPaycheck
            </h1>
            <p className="text-base text-[#3A426E] dark:text-[#CBD5E1] leading-relaxed">
              Spotted a local city minimum wage update, have a question about a guide, want to send
              a privacy request, or report a calculation discrepancy? Our editorial team responds
              within <strong>1–2 business days</strong>.
            </p>

            <div className="rounded-xl border border-[#4338CA]/15 dark:border-white/12 bg-white/40 dark:bg-white/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#4338CA]/10 dark:bg-[#8B5CF6]/15 text-[#4338CA] dark:text-[#C4B5FD] shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-[#5B6489] dark:text-[#A5B4D4]">Direct editorial email</p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-mono text-sm font-semibold text-[#0F1435] dark:text-[#F8FAFC] hover:underline break-all"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#4338CA]/20 dark:border-white/15 text-[#0F1435] dark:text-[#F8FAFC] hover:bg-[#4338CA]/8 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy email'}
              </button>
            </div>

            <div className="rounded-xl border border-[#A78BFA]/30 bg-[#A78BFA]/10 p-3.5 text-xs text-[#3A426E] dark:text-[#E2E8F8] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#6D28D9] dark:text-[#C4B5FD] shrink-0 mt-0.5" />
              <p>
                <strong>Privacy reminder:</strong> Please do not send Social Security numbers, bank
                account numbers, W-2 forms, or tax returns by email.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!message.trim()) return;
                setFormSubmitted(true);
                window.location.href = mailtoHref;
              }}
              className="space-y-4 pt-1"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-semibold mb-1.5">
                    Name (optional)
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 text-sm rounded-lg glass-input"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-xs font-semibold mb-1.5">
                    Reply email
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 text-sm rounded-lg glass-input"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="c-topic" className="block text-xs font-semibold mb-1.5">
                  Topic
                </label>
                <select
                  id="c-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg glass-input"
                >
                  <option>General Question</option>
                  <option>Tax Rate or Calculation Correction</option>
                  <option>Local Minimum Wage Update</option>
                  <option>Privacy or Cookie Request</option>
                  <option>Advertising / Partnership</option>
                </select>
              </div>
              <div>
                <label htmlFor="c-msg" className="block text-xs font-semibold mb-1.5">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our team help?"
                  className="w-full px-3 py-2 text-sm rounded-lg glass-input"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#4338CA] text-white hover:bg-[#3730A3] dark:bg-[#8B5CF6] dark:text-[#F8FAFC] cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  Open in Email App
                </button>
                <span className="text-xs text-[#5B6489] dark:text-[#A5B4D4]">
                  Pre-fills your message to {CONTACT_EMAIL}
                </span>
              </div>
              {formSubmitted && (
                <p
                  role="status"
                  className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD] bg-[#4338CA]/8 dark:bg-[#8B5CF6]/15 border border-[#4338CA]/20 dark:border-[#C4B5FD]/25 rounded-lg px-3.5 py-2.5"
                >
                  Your email app should open with this message addressed to {CONTACT_EMAIL}. If it
                  does not open automatically, please click “Copy email” above and send it from your
                  preferred mail client.
                </p>
              )}
            </form>
          </>
        )}

        {/* Quick cross-navigation across all trust & policy pages */}
        <nav
          aria-label="Trust and legal pages"
          className="pt-6 border-t border-[#4338CA]/15 dark:border-[#C4B5FD]/15"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6489] dark:text-[#A5B4D4] mb-3">
            Policies &amp; Transparency
          </p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(PAGE_LABELS) as InfoPageType[]).map((key) => {
              const href = `/${key}`;
              const isCurrent = page === key;
              return (
                <a
                  key={key}
                  href={href}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={(e) => handleSpaClick(e, href, onNavigate)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    isCurrent
                      ? 'bg-[#4338CA] text-[#F8FAFC] border-[#8B5CF6]/60'
                      : 'bg-[#4338CA]/5 dark:bg-white/5 border-[#4338CA]/15 dark:border-[#C4B5FD]/18 text-[#2A315A] dark:text-[#CBD5E1] hover:border-[#8B5CF6]'
                  }`}
                >
                  {PAGE_LABELS[key]}
                </a>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
