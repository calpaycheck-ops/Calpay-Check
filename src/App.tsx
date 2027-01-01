import React, { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_INPUT,
  FilingStatus,
  PaycheckInput,
  PayFrequency,
  REFERENCE_SALARIES,
  STATUS_LABELS,
  calculatePaycheck,
  fmtMoney0,
} from './lib/taxEngine';
import { applySeo } from './lib/seo';
import { BLOG_POSTS } from './data/blogPosts';
import { getAuthorProfile } from './data/authors';
import { Layout } from './components/Layout';
import { CalculatorView, SavedScenario } from './components/CalculatorView';
import { ComparisonDrawer } from './components/ComparisonDrawer';
import { SalariesView } from './components/SalariesView';
import { TaxBracketsView } from './components/TaxBracketsView';
import { OvertimeView } from './components/OvertimeView';
import { BlogView } from './components/BlogView';
import { InfoPages, InfoPageType } from './components/InfoPages';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { handleSpaClick } from './components/Breadcrumbs';

const SCENARIOS_KEY = 'calpaycheck_scenarios_v1';
const THEME_KEY = 'calpaycheck_theme_v1';
const SITE_ORIGIN = 'https://calpaycheck.online';

function loadScenarios(): SavedScenario[] {
  try {
    const raw = localStorage.getItem(SCENARIOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch {
    return [];
  }
}

function loadTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light') return false;
    if (saved === 'dark') return true;
  } catch {
    // ignore storage errors
  }
  return true;
}

const PATH_ALIASES: Record<string, string> = {
  '/privacy-policy': '/privacy',
  '/terms-and-conditions': '/terms',
  '/terms-of-service': '/terms',
  '/tos': '/terms',
  '/about-us': '/about',
  '/contact-us': '/contact',
  '/cookies': '/cookie-policy',
  '/cookie': '/cookie-policy',
  '/tax-disclaimer': '/disclaimer',
  '/editorial': '/editorial-policy',
  '/disclosure': '/advertising-disclosure',
};

function normalizePath(raw: string): string {
  if (!raw || raw === '/') return '/';
  const cleaned = raw.split('?')[0].split('#')[0].replace(/\/+$/, '');
  if (cleaned === '') return '/';
  return PATH_ALIASES[cleaned.toLowerCase()] || cleaned;
}

function makeBreadcrumb(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_ORIGIN}${item.path}`,
    })),
  };
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-5">
          <div className="glass-panel rounded-2xl p-8 max-w-md text-center space-y-4">
            <h1 className="font-serif text-2xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#47507A] dark:text-[#A5B4D4]">
              Please refresh the page to reload the California Paycheck Calculator.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#4338CA] text-white dark:bg-[#8B5CF6] dark:text-[#F8FAFC] cursor-pointer"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [path, setPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [input, setInput] = useState<PaycheckInput>(DEFAULT_INPUT);
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() => loadScenarios());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cookiePrefsOpen, setCookiePrefsOpen] = useState(false);
  const [dark, setDark] = useState<boolean>(() => loadTheme());

  // Clean up pre-rendered SSR inline styles once React mounts cleanly
  useEffect(() => {
    document.getElementById('ssr-critical-css')?.remove();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.classList.toggle('light', !dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem(SCENARIOS_KEY, JSON.stringify(scenarios));
    } catch {
      // ignore storage errors
    }
  }, [scenarios]);

  useEffect(() => {
    const onPopState = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    const target = normalizePath(nextPath);
    if (typeof window !== 'undefined' && normalizePath(window.location.pathname) !== target) {
      window.history.pushState({}, '', target);
    }
    setPath(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (path === '/' || path === '/calculator') {
      applySeo({
        title: 'California Paycheck Calculator (2026) | CalPaycheck',
        description:
          'Free 2026 California Paycheck Calculator. Estimate take-home pay after federal tax, CA income tax, 1.3% SDI, Social Security, and Medicare.',
        path: '/',
      });
    } else if (path === '/salaries') {
      applySeo({
        title: 'California Salary After Taxes (2026) | CalPaycheck',
        description:
          'Compare 2026 California take-home pay from $30,000 to $250,000 across single, head of household, and married filing jointly statuses.',
        path: '/salaries',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Salaries', path: '/salaries' },
        ]),
      });
    } else if (path.startsWith('/salary/')) {
      const amount = Number(path.replace('/salary/', ''));
      const isValid = Number.isFinite(amount) && amount >= 1000 && amount <= 5000000;
      if (!isValid) {
        applySeo({
          title: 'Page Not Found | CalPaycheck',
          description: 'That salary page does not exist on calpaycheck.online.',
          path: '/404',
        });
        return;
      }
      const formatted = fmtMoney0(amount);
      const calc = calculatePaycheck({
        ...DEFAULT_INPUT,
        payType: 'salary',
        salary: amount,
        status: 'single',
        frequency: 'biweekly',
      });
      const monthly = calc.annual.net / 12;
      applySeo({
        title: `${formatted} After Taxes in California (2026)`,
        description: `Exact 2026 take-home pay for a ${formatted} salary in California after federal tax, CA income tax, 1.3% SDI, Social Security, and Medicare.`,
        path,
        jsonLd: [
          makeBreadcrumb([
            { name: 'California Paycheck Calculator', path: '/' },
            { name: 'Salaries', path: '/salaries' },
            { name: `${formatted}/year`, path },
          ]),
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: `How much is ${formatted} a year after taxes in California?`,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: `In 2026, a single filer earning ${formatted} with no pre-tax deductions keeps roughly ${fmtMoney0(calc.annual.net)} per year (${fmtMoney0(monthly)} per month) after federal tax, CA income tax, 1.3% SDI, Social Security, and Medicare.`,
                },
              },
              {
                '@type': 'Question',
                name: `What is ${formatted} a year per hour before and after taxes?`,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: `At 2,080 hours per year, ${formatted} equals $${(amount / 2080).toFixed(2)}/hr gross, or about $${(calc.annual.net / 2080).toFixed(2)}/hr net take-home.`,
                },
              },
            ],
          },
        ],
      });
    } else if (path === '/tax-brackets') {
      applySeo({
        title: '2026 California & Federal Tax Brackets | CalPaycheck',
        description:
          'Interactive 2026 California FTB Schedules X/Y/Z and IRS federal income tax brackets, standard deductions, exemption credits, and SDI rates.',
        path: '/tax-brackets',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Tax Brackets', path: '/tax-brackets' },
        ]),
      });
    } else if (path === '/overtime') {
      applySeo({
        title: 'California Overtime Calculator (1.5x & 2x Daily)',
        description:
          'Calculate daily and weekly overtime pay under California Labor Code § 510, including 1.5x after 8 hours, 2x after 12 hours, and 7th-day rules.',
        path: '/overtime',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Overtime Calculator', path: '/overtime' },
        ]),
      });
    } else if (path === '/blog') {
      applySeo({
        title: 'California Paycheck Blog (2026) | CalPaycheck',
        description:
          'Browse 17 California paycheck guides covering 2026 tax brackets, 2027 changes, raises, hourly pay, bonus withholding, SDI rates, overtime, and W-4 vs DE 4 forms.',
        path: '/blog',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Blog', path: '/blog' },
        ]),
      });
    } else if (path.startsWith('/blog/')) {
      const slug = path.replace('/blog/', '');
      const post = BLOG_POSTS.find((p) => p.slug === slug);
      if (post) {
        const author = getAuthorProfile(post.author);
        applySeo({
          title: post.seoTitle,
          description: post.excerpt,
          path,
          type: 'article',
          jsonLd: [
            makeBreadcrumb([
              { name: 'California Paycheck Calculator', path: '/' },
              { name: 'Blog', path: '/blog' },
              { name: post.title, path },
            ]),
            {
              '@type': 'Article',
              headline: post.title,
              description: post.excerpt,
              datePublished: post.published,
              dateModified: post.updated,
              author: {
                '@type': 'Person',
                name: author.name,
                jobTitle: author.role,
                description: author.bio,
                url: `${SITE_ORIGIN}/about`,
                worksFor: {
                  '@type': 'Organization',
                  name: 'CalPaycheck',
                  url: `${SITE_ORIGIN}/`,
                },
              },
              publisher: {
                '@type': 'Organization',
                name: 'CalPaycheck',
                url: `${SITE_ORIGIN}/`,
              },
              mainEntityOfPage: `${SITE_ORIGIN}${path}`,
            },
          ],
        });
      } else {
        applySeo({
          title: 'Article Not Found | CalPaycheck',
          description: 'That blog article does not exist on calpaycheck.online.',
          path: '/404',
        });
      }
    } else if (path === '/about') {
      applySeo({
        title: 'About CalPaycheck | California Paycheck Research',
        description:
          'Learn how CalPaycheck calculates 2026 California paycheck estimates from official IRS, SSA, FTB, and EDD publications.',
        path: '/about',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'About', path: '/about' },
        ]),
      });
    } else if (path === '/privacy') {
      applySeo({
        title: 'Privacy Policy | CalPaycheck',
        description:
          'Privacy policy for calpaycheck.online covering client-side calculation privacy, localStorage preferences, and Google AdSense cookies.',
        path: '/privacy',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
        ]),
      });
    } else if (path === '/terms') {
      applySeo({
        title: 'Terms & Conditions | CalPaycheck',
        description:
          'Terms and conditions and tax estimation disclaimer for CalPaycheck (calpaycheck.online).',
        path: '/terms',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Terms & Conditions', path: '/terms' },
        ]),
      });
    } else if (path === '/disclaimer') {
      applySeo({
        title: 'Tax & Editorial Disclaimer | CalPaycheck',
        description:
          'Important tax, payroll, and advertising disclaimer for CalPaycheck California Paycheck Calculator (calpaycheck.online).',
        path: '/disclaimer',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Tax Disclaimer', path: '/disclaimer' },
        ]),
      });
    } else if (path === '/cookie-policy') {
      applySeo({
        title: 'Cookie Policy & AdSense Privacy | CalPaycheck',
        description:
          'Learn how calpaycheck.online uses local browser storage and Google AdSense cookies, plus California CCPA opt-out choices.',
        path: '/cookie-policy',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Cookie Policy', path: '/cookie-policy' },
        ]),
      });
    } else if (path === '/editorial-policy') {
      applySeo({
        title: 'Editorial Policy & Methodology | CalPaycheck',
        description:
          'How CalPaycheck verifies California paycheck formulas, cites IRS, SSA, FTB, EDD, and DIR sources, and handles corrections.',
        path: '/editorial-policy',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Editorial Policy', path: '/editorial-policy' },
        ]),
      });
    } else if (path === '/advertising-disclosure') {
      applySeo({
        title: 'Advertising Disclosure | CalPaycheck',
        description:
          'How CalPaycheck stays free through Google AdSense advertising while keeping editorial guides and calculators independent.',
        path: '/advertising-disclosure',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Advertising Disclosure', path: '/advertising-disclosure' },
        ]),
      });
    } else if (path === '/contact') {
      applySeo({
        title: 'Contact Us | CalPaycheck',
        description:
          'Contact the CalPaycheck editorial team for updates, questions, privacy requests, or payroll table feedback.',
        path: '/contact',
        jsonLd: makeBreadcrumb([
          { name: 'California Paycheck Calculator', path: '/' },
          { name: 'Contact Us', path: '/contact' },
        ]),
      });
    } else {
      applySeo({
        title: 'Page Not Found | CalPaycheck',
        description: 'That page does not exist on calpaycheck.online.',
        path: '/404',
      });
    }
  }, [path]);

  const handleSaveScenario = useCallback(
    (label?: string) => {
      const computedLabel =
        label ||
        (input.payType === 'salary'
          ? `${fmtMoney0(input.salary)} · ${STATUS_LABELS[input.status].split(' ')[0]}`
          : `$${input.rate}/hr · ${input.hours + input.otHours + input.dtHours}h/wk`);
      const next: SavedScenario = {
        id: `${Date.now()}`,
        label: computedLabel,
        input: { ...input },
        savedAt: 'just now',
      };
      setScenarios((prev) => [next, ...prev].slice(0, 3));
    },
    [input]
  );

  const handleRemoveScenario = useCallback((id: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const handleLoadSalary = useCallback(
    (amount: number, status: FilingStatus, frequency: PayFrequency) => {
      setInput({
        ...DEFAULT_INPUT,
        payType: 'salary',
        salary: amount,
        status,
        frequency,
      });
      navigate('/');
    },
    [navigate]
  );

  const renderNotFound = () => (
    <div className="max-w-2xl mx-auto px-5 py-20 text-center">
      <div className="glass-panel rounded-2xl p-10 space-y-5">
        <p className="font-mono text-sm text-[#4338CA] dark:text-[#8B5CF6]">404</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
          Page not found
        </h1>
        <p className="text-sm text-[#47507A] dark:text-[#A5B4D4]">
          That URL doesn’t exist on calpaycheck.online. Jump back to the California Paycheck
          Calculator, browse our Blog, or pick a popular salary breakdown below.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <a
            href="/"
            onClick={(e) => handleSpaClick(e, '/', navigate)}
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#4338CA] text-white dark:bg-[#8B5CF6] dark:text-[#F8FAFC]"
          >
            Open Calculator
          </a>
          <a
            href="/blog"
            onClick={(e) => handleSpaClick(e, '/blog', navigate)}
            className="px-5 py-2.5 text-sm font-semibold rounded-lg glass-pill-control"
          >
            Browse Blog
          </a>
        </div>
        <div className="pt-4 border-t border-[#4338CA]/15 dark:border-white/10 flex flex-wrap justify-center gap-2 text-xs">
          {REFERENCE_SALARIES.slice(0, 6).map((amt) => (
            <a
              key={amt}
              href={`/salary/${amt}`}
              onClick={(e) => handleSpaClick(e, `/salary/${amt}`, navigate)}
              className="font-mono px-2.5 py-1 rounded-md border border-[#4338CA]/15 dark:border-white/12 hover:border-[#8B5CF6]"
            >
              {fmtMoney0(amt)}
            </a>
          ))}
        </div>
      </div>
    </div>
  );

  const renderRoute = () => {
    if (path === '/' || path === '/calculator') {
      return (
        <CalculatorView
          input={input}
          onChange={setInput}
          onNavigate={navigate}
          onSaveScenario={handleSaveScenario}
          savedCount={scenarios.length}
        />
      );
    }
    if (path === '/salaries') {
      return (
        <SalariesView
          selectedAmount={null}
          onNavigate={navigate}
          onLoadSalary={handleLoadSalary}
        />
      );
    }
    if (path.startsWith('/salary/')) {
      const parsed = Number(path.replace('/salary/', ''));
      if (!Number.isFinite(parsed) || parsed < 1000 || parsed > 5000000) {
        return renderNotFound();
      }
      return (
        <SalariesView
          selectedAmount={parsed}
          onNavigate={navigate}
          onLoadSalary={handleLoadSalary}
        />
      );
    }
    if (path === '/tax-brackets') {
      return <TaxBracketsView onNavigate={navigate} />;
    }
    if (path === '/overtime') {
      return <OvertimeView onNavigate={navigate} />;
    }
    if (path === '/blog') {
      return <BlogView slug={null} onNavigate={navigate} />;
    }
    if (path.startsWith('/blog/')) {
      const slug = path.replace('/blog/', '');
      const exists = BLOG_POSTS.some((p) => p.slug === slug);
      if (!exists) {
        return renderNotFound();
      }
      return <BlogView slug={slug} onNavigate={navigate} />;
    }
    if (
      path === '/about' ||
      path === '/privacy' ||
      path === '/terms' ||
      path === '/disclaimer' ||
      path === '/cookie-policy' ||
      path === '/editorial-policy' ||
      path === '/advertising-disclosure' ||
      path === '/contact'
    ) {
      return (
        <InfoPages
          page={path.slice(1) as InfoPageType}
          onNavigate={navigate}
          onOpenCookiePrefs={() => setCookiePrefsOpen(true)}
        />
      );
    }
    return renderNotFound();
  };

  return (
    <ErrorBoundary>
      <Layout
        currentPath={path}
        onNavigate={navigate}
        onCompareClick={() => setDrawerOpen(true)}
        dark={dark}
        onToggleTheme={() => setDark((prev) => !prev)}
        onOpenCookiePrefs={() => setCookiePrefsOpen(true)}
        savedCount={scenarios.length}
      >
        {renderRoute()}
        <ComparisonDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          scenarios={scenarios}
          currentInput={input}
          onSaveCurrent={() => handleSaveScenario()}
          onRemove={handleRemoveScenario}
          onLoad={(next) => {
            setInput(next);
            navigate('/');
          }}
        />
        <CookieConsentBanner
          forceOpen={cookiePrefsOpen}
          onCloseForceOpen={() => setCookiePrefsOpen(false)}
          onNavigate={navigate}
        />
      </Layout>
    </ErrorBoundary>
  );
}
