import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_INPUT,
  FilingStatus,
  PaycheckInput,
  PayFrequency,
  STATUS_LABELS,
  fmtMoney0,
} from './lib/taxEngine';
import { applySeo } from './lib/seo';
import { BLOG_POSTS } from './data/blogPosts';
import { Layout } from './components/Layout';
import { CalculatorView, SavedScenario } from './components/CalculatorView';
import { ComparisonDrawer } from './components/ComparisonDrawer';
import { SalariesView } from './components/SalariesView';
import { TaxBracketsView } from './components/TaxBracketsView';
import { OvertimeView } from './components/OvertimeView';
import { BlogView } from './components/BlogView';
import { InfoPages } from './components/InfoPages';

const SCENARIOS_KEY = 'calpaycheck_scenarios_v1';
const THEME_KEY = 'calpaycheck_theme_v1';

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

function normalizePath(raw: string): string {
  if (!raw || raw === '/') return '/';
  const cleaned = raw.split('?')[0].split('#')[0].replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export default function App() {
  const [path, setPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [input, setInput] = useState<PaycheckInput>(DEFAULT_INPUT);
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() => loadScenarios());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dark, setDark] = useState<boolean>(() => loadTheme());

  // Sync Tailwind v4 class-based dark mode & optional Coastal Pearl light mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.classList.toggle('light', !dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  // Persist comparison snapshots
  useEffect(() => {
    try {
      localStorage.setItem(SCENARIOS_KEY, JSON.stringify(scenarios));
    } catch {
      // ignore storage errors
    }
  }, [scenarios]);

  // Listen to browser back/forward navigation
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

  // Update SEO metadata and route-level JSON-LD dynamically
  useEffect(() => {
    if (path === '/' || path === '/calculator') {
      applySeo({
        title: 'California Paycheck Calculator (2026) | CalPaycheck',
        description:
          'Free 2026 California paycheck calculator. Estimate take-home pay after federal tax, CA income tax, SDI, Social Security, and Medicare. Salary, hourly & overtime.',
        path: '/',
      });
    } else if (path === '/salaries') {
      applySeo({
        title: 'California Salary After Taxes (2026 Table) | CalPaycheck',
        description:
          'Compare 2026 California take-home pay from $30,000 to $250,000 across single, head of household, and married filing jointly statuses.',
        path: '/salaries',
      });
    } else if (path.startsWith('/salary/')) {
      const amount = Number(path.replace('/salary/', ''));
      const formatted = Number.isFinite(amount) && amount > 0 ? fmtMoney0(amount) : 'Salary';
      applySeo({
        title: `${formatted} After Taxes in California (2026) | CalPaycheck`,
        description: `Exact 2026 take-home pay breakdown for a ${formatted} salary in California after federal tax, CA state income tax, SDI (1.3%), Social Security, and Medicare.`,
        path,
      });
    } else if (path === '/tax-brackets') {
      applySeo({
        title: '2026 California & Federal Tax Brackets | CalPaycheck',
        description:
          'Interactive 2026 California FTB Schedules X/Y/Z and IRS federal income tax brackets, standard deductions, exemption credits, and SDI rates.',
        path: '/tax-brackets',
      });
    } else if (path === '/overtime') {
      applySeo({
        title: 'California Overtime Calculator (1.5x & 2x Daily) | CalPaycheck',
        description:
          'Calculate daily and weekly overtime pay under California Labor Code § 510, including 1.5x after 8 hours, 2x after 12 hours, and 7th-day rules.',
        path: '/overtime',
      });
    } else if (path === '/blog') {
      applySeo({
        title: 'California Paycheck Blog (2026 Articles) | CalPaycheck',
        description:
          'Browse 14 California paycheck calculator blog articles covering 2026 tax brackets, hourly pay, bonus withholding, SDI rates, overtime, and W-4 vs DE 4 forms.',
        path: '/blog',
      });
    } else if (path.startsWith('/blog/')) {
      const slug = path.replace('/blog/', '');
      const post = BLOG_POSTS.find((p) => p.slug === slug);
      if (post) {
        applySeo({
          title: post.seoTitle,
          description: post.excerpt,
          path,
          type: 'article',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title,
            description: post.excerpt,
            datePublished: post.published,
            dateModified: post.updated,
            author: {
              '@type': 'Person',
              name: post.author,
            },
            publisher: {
              '@type': 'Organization',
              name: 'CalPaycheck',
              url: 'https://calpaycheck.online/',
            },
            mainEntityOfPage: `https://calpaycheck.online${path}`,
          },
        });
      }
    } else if (path === '/about') {
      applySeo({
        title: 'About CalPaycheck | California Paycheck Research',
        description:
          'Learn how CalPaycheck calculates 2026 California paycheck estimates from official IRS, SSA, FTB, and EDD publications.',
        path: '/about',
      });
    } else if (path === '/privacy') {
      applySeo({
        title: 'Privacy Policy | CalPaycheck',
        description:
          'Privacy policy for calpaycheck.online, covering client-side calculation privacy, localStorage preferences, and Google AdSense cookies.',
        path: '/privacy',
      });
    } else if (path === '/terms') {
      applySeo({
        title: 'Terms of Use & Disclaimer | CalPaycheck',
        description:
          'Terms of use and tax estimation disclaimer for CalPaycheck (calpaycheck.online).',
        path: '/terms',
      });
    } else if (path === '/disclaimer') {
      applySeo({
        title: 'Tax & Editorial Disclaimer | CalPaycheck',
        description:
          'Important tax, payroll, and advertising disclaimer for CalPaycheck California Paycheck Calculator (calpaycheck.online).',
        path: '/disclaimer',
      });
    } else if (path === '/cookie-policy') {
      applySeo({
        title: 'Cookie Policy & AdSense Privacy | CalPaycheck',
        description:
          'Learn how calpaycheck.online uses local browser storage and Google AdSense cookies, plus California CCPA opt-out choices.',
        path: '/cookie-policy',
      });
    } else if (path === '/contact') {
      applySeo({
        title: 'Contact | CalPaycheck',
        description: 'Contact the CalPaycheck editorial team for updates or questions.',
        path: '/contact',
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
      return (
        <SalariesView
          selectedAmount={Number.isFinite(parsed) && parsed > 0 ? parsed : null}
          onNavigate={navigate}
          onLoadSalary={handleLoadSalary}
        />
      );
    }
    if (path === '/tax-brackets') {
      return <TaxBracketsView />;
    }
    if (path === '/overtime') {
      return <OvertimeView />;
    }
    if (path === '/blog') {
      return <BlogView slug={null} onNavigate={navigate} />;
    }
    if (path.startsWith('/blog/')) {
      return <BlogView slug={path.replace('/blog/', '')} onNavigate={navigate} />;
    }
    if (
      path === '/about' ||
      path === '/privacy' ||
      path === '/terms' ||
      path === '/disclaimer' ||
      path === '/cookie-policy' ||
      path === '/contact'
    ) {
      return (
        <InfoPages
          page={
            path.slice(1) as
              | 'about'
              | 'privacy'
              | 'terms'
              | 'disclaimer'
              | 'cookie-policy'
              | 'contact'
          }
          onNavigate={navigate}
        />
      );
    }
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 text-center">
        <div className="glass-panel rounded-2xl p-10 space-y-4">
          <p className="font-mono text-sm text-[#0f4c5c] dark:text-[#34d399]">404</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
            Page not found
          </h1>
          <p className="text-sm text-[#38545e] dark:text-[#9cb6bf]">
            That URL doesn’t exist on calpaycheck.online. Head back to the California Paycheck
            Calculator or browse the Blog.
          </p>
          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#0f4c5c] text-white dark:bg-[#2dd4bf] dark:text-[#041419] cursor-pointer"
            >
              Open Calculator
            </button>
            <button
              type="button"
              onClick={() => navigate('/blog')}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg glass-pill-control cursor-pointer"
            >
              Browse Blog
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout
      currentPath={path}
      onNavigate={navigate}
      onCompareClick={() => setDrawerOpen(true)}
      dark={dark}
      onToggleTheme={() => setDark((prev) => !prev)}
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
    </Layout>
  );
}
