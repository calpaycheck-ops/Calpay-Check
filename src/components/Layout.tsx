import React, { useEffect, useState } from 'react';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { ScrollProgressButton } from './ScrollEffects';

export interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onCompareClick: () => void;
  dark: boolean;
  onToggleTheme: () => void;
  onOpenCookiePrefs?: () => void;
  savedCount: number;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { label: 'Calculator', path: '/' },
  { label: 'Salaries', path: '/salaries' },
  { label: 'Tax Brackets', path: '/tax-brackets' },
  { label: 'Overtime', path: '/overtime' },
  { label: 'Blog', path: '/blog' },
];

export function Layout({
  currentPath,
  onNavigate,
  onCompareClick,
  dark,
  onToggleTheme,
  onOpenCookiePrefs,
  savedCount,
  children,
}: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollPct(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/' || currentPath === '/calculator';
    if (path === '/salaries') return currentPath === '/salaries' || currentPath.startsWith('/salary/');
    if (path === '/blog') return currentPath === '/blog' || currentPath.startsWith('/blog/');
    return currentPath === path;
  };

  const handleLink = (e: React.MouseEvent, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <div className="relative min-h-screen flex flex-col text-[#0c222b] dark:text-[#eef6f7] transition-colors duration-200">
      {/* Layered Aurora Sapphire, Emerald & Sunset Gold Glass Backdrop */}
      <div className="pacific-ambient" aria-hidden="true">
        <div
          className="orb-drift-1 absolute -top-28 -left-24 w-[540px] h-[540px] rounded-full opacity-55"
          style={{
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.42) 0%, transparent 70%)',
          }}
        />
        <div
          className="orb-drift-2 absolute -top-20 -right-24 w-[520px] h-[520px] rounded-full opacity-50"
          style={{
            background: 'radial-gradient(circle, rgba(14, 165, 233, 0.45) 0%, transparent 70%)',
          }}
        />
        <div
          className="orb-drift-1 absolute top-[48%] -right-28 w-[560px] h-[560px] rounded-full opacity-40"
          style={{
            background: 'radial-gradient(circle, rgba(249, 115, 22, 0.34) 0%, transparent 70%)',
          }}
        />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#2dd4bf] focus:text-[#041217] focus:px-4 focus:py-2 focus:rounded-md"
      >
        Skip to content
      </a>

      {/* Strict 3-Zone Single-Row Frosted Glass Header */}
      <header className="sticky top-0 z-40 glass-header no-print">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="font-serif text-[22px] font-semibold tracking-tight text-[#0c222b] dark:text-[#f2fafb] whitespace-nowrap shrink-0"
          >
            CalPaycheck
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.path);
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleLink(e, link.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                    active
                      ? 'border-[#0f4c5c] dark:border-[#2dd4bf] text-[#0f4c5c] dark:text-[#5eead4]'
                      : 'border-transparent text-[#38545e] dark:text-[#9cb6bf] hover:text-[#0c222b] dark:hover:text-[#f2fafb]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action button (+ mobile menu button on small screens) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCompareClick}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0f4c5c] hover:bg-[#0a3642] dark:bg-[#2dd4bf] dark:text-[#041419] dark:hover:bg-[#5eead4] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {savedCount > 0 ? `Compare (${savedCount})` : 'Compare'}
            </button>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#0f4c5c]/20 dark:border-white/15 text-[#0c222b] dark:text-[#eef6f7] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Continuous Luminous Aurora Scroll Progress Hairline (compositor-only transform) */}
        <div className="h-[3px] w-full bg-transparent pointer-events-none overflow-hidden">
          <div
            className="h-full w-full origin-left transition-transform duration-100 will-change-transform"
            style={{
              transform: `scaleX(${scrollPct / 100})`,
              background: 'linear-gradient(90deg, #10b981 0%, #38bdf8 50%, #f97316 100%)',
            }}
          />
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#0f4c5c]/15 dark:border-white/10 glass-panel px-5 py-3 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.path);
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleLink(e, link.path)}
                  className={`py-2.5 text-sm font-medium rounded-md px-3 ${
                    active
                      ? 'bg-[#0f4c5c]/12 dark:bg-[#2dd4bf]/15 text-[#0f4c5c] dark:text-[#5eead4]'
                      : 'text-[#2b4650] dark:text-[#c7dce0]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onCompareClick();
              }}
              className="mt-2 w-full py-2.5 text-sm font-semibold text-white bg-[#0f4c5c] dark:bg-[#2dd4bf] dark:text-[#041419] rounded-md cursor-pointer"
            >
              {savedCount > 0 ? `Compare Scenarios (${savedCount})` : 'Compare Scenarios'}
            </button>
          </nav>
        )}
      </header>

      {/* Main Viewport above Ambient Layer */}
      <main id="main-content" className="relative z-10 flex-1 w-full">
        {children}
      </main>

      {/* Frosted Glass Footer with Trust & AdSense Policy Links */}
      <footer className="relative z-10 mt-20 border-t border-[#0f4c5c]/15 dark:border-white/10 bg-white/40 dark:bg-[#041016]/70 backdrop-blur-xl no-print">
        <div className="max-w-6xl mx-auto px-5 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#0f4c5c]/12 dark:border-white/10">
            <div className="md:col-span-5">
              <a
                href="/"
                onClick={(e) => handleLink(e, '/')}
                className="font-serif text-xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f2fafb]"
              >
                CalPaycheck
              </a>
              <p className="mt-3 text-sm text-[#38545e] dark:text-[#9cb6bf] leading-relaxed max-w-sm">
                Independent 2026 California paycheck calculator and payroll reference published at{' '}
                <span className="font-medium text-[#0c222b] dark:text-[#e1f1f3]">
                  calpaycheck.online
                </span>
                . Calculations run entirely in your browser for privacy.
              </p>

              {/* Glass Surface Theme Switcher */}
              <div className="mt-5 inline-flex items-center p-1 rounded-md glass-pill-control">
                <button
                  type="button"
                  onClick={() => !dark && onToggleTheme()}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                    dark
                      ? 'bg-[#2dd4bf] text-[#041419]'
                      : 'text-[#38545e] hover:text-[#0c222b]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Pacific Dark
                </button>
                <button
                  type="button"
                  onClick={() => dark && onToggleTheme()}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                    !dark
                      ? 'bg-white text-[#0c222b] shadow-xs'
                      : 'text-[#9cb6bf] hover:text-[#eef6f7]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Frost Light
                </button>
              </div>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold text-[#0c222b] dark:text-[#eef6f7] mb-3">
                Tools
              </h3>
              <ul className="space-y-2 text-sm text-[#38545e] dark:text-[#9cb6bf]">
                <li>
                  <a href="/" onClick={(e) => handleLink(e, '/')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Paycheck Calculator
                  </a>
                </li>
                <li>
                  <a href="/salaries" onClick={(e) => handleLink(e, '/salaries')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Salary Examples
                  </a>
                </li>
                <li>
                  <a href="/tax-brackets" onClick={(e) => handleLink(e, '/tax-brackets')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Tax Brackets
                  </a>
                </li>
                <li>
                  <a href="/overtime" onClick={(e) => handleLink(e, '/overtime')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Overtime Calculator
                  </a>
                </li>
                <li>
                  <a href="/blog" onClick={(e) => handleLink(e, '/blog')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Blog
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold text-[#0c222b] dark:text-[#eef6f7] mb-3">
                Popular Guides
              </h3>
              <ul className="space-y-2 text-sm text-[#38545e] dark:text-[#9cb6bf]">
                <li>
                  <a
                    href="/blog/california-paycheck-taxes-explained-2026"
                    onClick={(e) => handleLink(e, '/blog/california-paycheck-taxes-explained-2026')}
                    className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]"
                  >
                    CA Paycheck Taxes Guide
                  </a>
                </li>
                <li>
                  <a
                    href="/blog/california-sdi-tax-2026-rate-and-2027-increase"
                    onClick={(e) => handleLink(e, '/blog/california-sdi-tax-2026-rate-and-2027-increase')}
                    className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]"
                  >
                    2026 SDI Rate (1.3%)
                  </a>
                </li>
                <li>
                  <a
                    href="/salary/100000"
                    onClick={(e) => handleLink(e, '/salary/100000')}
                    className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]"
                  >
                    $100k After Taxes in CA
                  </a>
                </li>
                <li>
                  <a
                    href="/blog/w4-vs-california-de4-how-to-fill-out"
                    onClick={(e) => handleLink(e, '/blog/w4-vs-california-de4-how-to-fill-out')}
                    className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]"
                  >
                    W-4 vs. CA DE 4
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold text-[#0c222b] dark:text-[#eef6f7] mb-3">
                Information
              </h3>
              <ul className="space-y-2 text-sm text-[#38545e] dark:text-[#9cb6bf]">
                <li>
                  <a href="/about" onClick={(e) => handleLink(e, '/about')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="/contact" onClick={(e) => handleLink(e, '/contact')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Contact Us
                  </a>
                </li>
                <li>
                  <a href="/privacy" onClick={(e) => handleLink(e, '/privacy')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="/cookie-policy" onClick={(e) => handleLink(e, '/cookie-policy')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Cookie Policy
                  </a>
                </li>
                <li>
                  <a href="/terms" onClick={(e) => handleLink(e, '/terms')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Terms &amp; Conditions
                  </a>
                </li>
                <li>
                  <a href="/disclaimer" onClick={(e) => handleLink(e, '/disclaimer')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Tax Disclaimer
                  </a>
                </li>
                <li>
                  <a href="/editorial-policy" onClick={(e) => handleLink(e, '/editorial-policy')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Editorial Policy
                  </a>
                </li>
                <li>
                  <a href="/advertising-disclosure" onClick={(e) => handleLink(e, '/advertising-disclosure')} className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4]">
                    Advertising Disclosure
                  </a>
                </li>
                {onOpenCookiePrefs && (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenCookiePrefs}
                      className="text-left hover:text-[#0f4c5c] dark:hover:text-[#5eead4] cursor-pointer"
                    >
                      Cookie Preferences
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#4a656e] dark:text-[#7f9aa3] leading-relaxed">
            <p className="max-w-3xl">
              Estimates are for informational purposes only and do not constitute tax, legal, or
              payroll advice. Your actual withholding depends on your employer’s payroll system and
              your W-4 and DE 4 elections.
            </p>
            <p className="whitespace-nowrap shrink-0">© 2026 CalPaycheck</p>
          </div>
        </div>
      </footer>

      {/* Floating Frosted Glass Scroll Progress Button */}
      <ScrollProgressButton />
    </div>
  );
}
