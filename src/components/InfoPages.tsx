import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AUTHORS } from '../data/authors';
import { Breadcrumbs, handleSpaClick } from './Breadcrumbs';

interface InfoPageProps {
  page: 'about' | 'privacy' | 'terms' | 'contact' | 'disclaimer' | 'cookie-policy';
  onNavigate: (path: string) => void;
}

const PAGE_LABELS: Record<InfoPageProps['page'], string> = {
  about: 'About',
  privacy: 'Privacy Policy',
  terms: 'Terms of Use',
  disclaimer: 'Tax Disclaimer',
  'cookie-policy': 'Cookie Policy',
  contact: 'Contact',
};

export function InfoPages({ page, onNavigate }: InfoPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-5 pt-8">
      <Breadcrumbs
        items={[{ label: 'Calculator', href: '/' }, { label: PAGE_LABELS[page] }]}
        onNavigate={onNavigate}
      />
      <div className="glass-panel rounded-2xl p-7 sm:p-10 space-y-6">
        {page === 'about' && (
          <>
            <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4]">
              About calpaycheck.online
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
              Independent California Paycheck Research
            </h1>
            <div className="space-y-4 text-base leading-[1.75] text-[#223c45] dark:text-[#cbe0e4]">
              <p>
                CalPaycheck was built to give California workers, job seekers, and small-business
                hiring managers a fast, accurate, and privacy-respecting way to estimate net
                take-home pay without creating an account or handing over personal income data.
              </p>
              <p>
                Every formula in our 2026 calculation engine is maintained directly from published
                primary sources: IRS Revenue Procedure 2025-32 federal brackets and standard
                deductions, the Social Security Administration 2026 wage base ($184,500), the
                California Franchise Tax Board 2026 rate schedules (X, Y, and Z), and the California
                EDD 2026 SDI rate (1.3% uncapped).
              </p>
              <p>
                All calculations run locally in your browser. We never log or transmit the salaries,
                hourly rates, or dependent details you type into the calculator.
              </p>
              <section className="pt-4 border-t border-[#0f4c5c]/15 dark:border-white/10 space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                  Editorial Team &amp; Contributors
                </h2>
                <div className="space-y-4">
                  {Object.values(AUTHORS).map((author) => (
                    <div
                      key={author.slug}
                      className="rounded-xl border border-[#0f4c5c]/15 dark:border-white/12 bg-white/30 dark:bg-white/5 p-4 flex gap-4 items-start"
                    >
                      <div
                        aria-hidden="true"
                        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${author.accentClass} text-white font-serif font-bold text-base flex items-center justify-center shrink-0`}
                      >
                        {author.initials}
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="font-semibold text-[#0c222b] dark:text-[#f4fbfc] text-base">
                          {author.name}
                        </h3>
                        <p className="text-xs text-[#0f4c5c] dark:text-[#5eead4]">{author.role}</p>
                        <p className="text-sm text-[#2c4a54] dark:text-[#cbe0e4] leading-relaxed">
                          {author.bio}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <p className="pt-2">
                Ready to run an estimate?{' '}
                <a
                  href="/"
                  onClick={(e) => handleSpaClick(e, '/', onNavigate)}
                  className="text-[#0f4c5c] dark:text-[#5eead4] font-semibold hover:underline"
                >
                  Return to the California Paycheck Calculator →
                </a>
              </p>
            </div>
          </>
        )}

        {page === 'privacy' && (
          <>
            <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4]">
              Last updated: December 21, 2026
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
              Privacy Policy
            </h1>
            <div className="space-y-5 text-sm sm:text-base leading-[1.75] text-[#223c45] dark:text-[#cbe0e4]">
              <p>
                At CalPaycheck (<strong>calpaycheck.online</strong>), your financial privacy
                matters. All paycheck, overtime, and tax-bracket calculations execute strictly on
                your device inside your web browser. We do not send or store your salary inputs on
                our servers.
              </p>
              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                  Local storage
                </h2>
                <p>
                  If you save comparison scenarios or select a theme preference, those settings are
                  saved solely in your browser’s localStorage so they remain available on your next
                  visit. You may clear them anytime via your browser settings.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                  Google AdSense &amp; advertising cookies
                </h2>
                <p>
                  Third-party vendors, including Google, may use cookies to serve ads based on a
                  user’s prior visits to this website or other websites. Google’s use of advertising
                  cookies enables it and its partners to serve ads to users based on their visit to{' '}
                  <strong>calpaycheck.online</strong> and/or other sites on the Internet. Users may
                  opt out of personalized advertising by visiting Google Ads Settings.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                  Contact regarding privacy
                </h2>
                <p>
                  Questions about this policy can be sent to{' '}
                  <span className="font-mono text-sm">hello@calpaycheck.online</span>.
                </p>
              </section>
            </div>
          </>
        )}

        {page === 'terms' && (
          <>
            <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4]">
              Last updated: December 21, 2026
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
              Terms of Use &amp; Disclaimer
            </h1>
            <div className="space-y-4 text-sm sm:text-base leading-[1.75] text-[#223c45] dark:text-[#cbe0e4]">
              <p>
                CalPaycheck provides informational paycheck, tax-bracket, and overtime estimates
                only. Nothing published on <strong>calpaycheck.online</strong> constitutes legal,
                accounting, payroll, or tax advice.
              </p>
              <p>
                While we update our tax tables promptly whenever the IRS, Social Security
                Administration, California Franchise Tax Board, or EDD issue new rates, actual
                withholding on your paycheck depends on your employer’s payroll system, W-4 and DE 4
                elections, bonus methods, and individual tax circumstances. Consult a licensed CPA
                or qualified tax professional before making financial or filing decisions.
              </p>
            </div>
          </>
        )}

        {page === 'disclaimer' && (
          <>
            <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4]">
              Last updated: December 21, 2026
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
              Tax &amp; Editorial Disclaimer
            </h1>
            <div className="space-y-4 text-sm sm:text-base leading-[1.75] text-[#223c45] dark:text-[#cbe0e4]">
              <p>
                All tools, tables, salary breakdowns, and blog articles on{' '}
                <strong>calpaycheck.online</strong> are provided strictly for general educational
                and informational purposes. CalPaycheck is not a CPA firm, law firm, financial
                advisor, or payroll processor, and is not affiliated with the IRS, Social Security
                Administration, California Franchise Tax Board (FTB), or Employment Development
                Department (EDD).
              </p>
              <p>
                While our 2026 California Paycheck Calculator models published federal and state
                rate schedules closely, individual results vary based on W-4/DE 4 elections,
                mid-year hires, bonus supplemental withholding, garnishments, and employer-specific
                benefit coding. Always verify final paystub and tax-return figures with your HR
                department or a licensed tax advisor.
              </p>
              <p>
                This site may display third-party advertising (such as Google AdSense) to keep all
                calculator tools free. Advertisements do not constitute editorial endorsements.
              </p>
            </div>
          </>
        )}

        {page === 'cookie-policy' && (
          <>
            <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4]">
              Last updated: December 21, 2026
            </p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
              Cookie Policy
            </h1>
            <div className="space-y-4 text-sm sm:text-base leading-[1.75] text-[#223c45] dark:text-[#cbe0e4]">
              <p>
                This Cookie Policy explains how <strong>calpaycheck.online</strong> uses cookies
                and browser storage technologies to deliver our free California Paycheck Calculator
                and keep it supported by advertising.
              </p>
              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                  Essential browser storage
                </h2>
                <p>
                  We use local browser storage (localStorage) solely to remember your display theme
                  (Pacific Dark or Frost Light) and any paycheck comparison snapshots you choose to
                  save. Salary values never leave your device.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                  Third-party advertising cookies (Google AdSense)
                </h2>
                <p>
                  When Google AdSense serves ads on CalPaycheck, Google and its partners may place
                  or read cookies (including the DoubleClick/advertising cookie) or use web beacons
                  to serve ads based on your prior visits to this site and other websites.
                </p>
                <p>
                  California residents (under CCPA/CPRA) and global visitors may manage or opt out
                  of personalized advertising anytime via{' '}
                  <span className="font-mono text-sm">adssettings.google.com</span> or your
                  browser’s cookie settings.
                </p>
              </section>
            </div>
          </>
        )}

        {page === 'contact' && (
          <>
            <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4]">Get in touch</p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
              Contact CalPaycheck
            </h1>
            <p className="text-base text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed">
              Spotted a local city minimum wage update, have a question about a guide, or want to
              report a calculation discrepancy? Reach us at{' '}
              <span className="font-mono text-sm font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                hello@calpaycheck.online
              </span>{' '}
              or leave a note below.
            </p>

            {submitted ? (
              <div className="bg-[#2dd4bf]/12 border border-[#2dd4bf]/30 rounded-xl p-6 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0f4c5c] dark:text-[#2dd4bf] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-[#0c222b] dark:text-[#f4fbfc]">
                    Thank you—your draft message is ready.
                  </p>
                  <p className="text-xs text-[#2c4a54] dark:text-[#cbe0e4] mt-1">
                    Because this calculator runs purely in your browser without a backend mail
                    server, please email <span className="font-mono">hello@calpaycheck.online</span>{' '}
                    directly so our editorial team receives it.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="mt-3 text-xs font-semibold text-[#0f4c5c] dark:text-[#5eead4] underline cursor-pointer"
                  >
                    Send another note
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContact} className="space-y-4">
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
                      className="w-full px-3 py-2 text-sm rounded-lg glass-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="block text-xs font-semibold mb-1.5">
                      Email address
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg glass-input"
                    />
                  </div>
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
                    className="w-full px-3 py-2 text-sm rounded-lg glass-input"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#0f4c5c] text-white hover:bg-[#0a3642] dark:bg-[#2dd4bf] dark:text-[#041419] cursor-pointer"
                >
                  Submit Inquiry
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
