import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  Search,
  Calculator,
  DollarSign,
  Clock,
  BookOpen,
  FileText,
  Scale,
  ArrowRight,
  GitCompare,
} from 'lucide-react';
import { ScrollProgressButton } from './ScrollEffects';
import { BLOG_POSTS } from '../data/blogPosts';
import { REFERENCE_SALARIES, fmtMoney0 } from '../lib/taxEngine';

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

const CALCULATOR_ITEMS = [
  {
    label: 'Paycheck Calculator',
    desc: 'Full 2026 CA federal, state, FICA & SDI estimate',
    path: '/',
    icon: Calculator,
  },
  {
    label: 'Salary After Taxes',
    desc: 'Browse take-home pay from $30k to $500k',
    path: '/salaries',
    icon: DollarSign,
  },
  {
    label: 'Overtime Calculator',
    desc: 'Daily 1.5× & 2× California overtime rules',
    path: '/overtime',
    icon: Clock,
  },
];

const GUIDE_ITEMS = [
  {
    label: 'All Guides & Blog',
    desc: `${BLOG_POSTS.length} plain-language California payroll articles`,
    path: '/blog',
    icon: BookOpen,
  },
  {
    label: 'CA Paycheck Changes 2027',
    desc: '1.4% SDI, $17.40 wage floor & new limits',
    path: '/blog/california-paycheck-changes-2027',
    icon: FileText,
  },
  {
    label: 'Paycheck After a Raise',
    desc: 'See how much of a raise actually hits your bank',
    path: '/blog/california-paycheck-calculator-after-raise',
    icon: FileText,
  },
  {
    label: 'California Tax Brackets',
    desc: '2026 IRS & FTB marginal brackets explained',
    path: '/tax-brackets',
    icon: Scale,
  },
];

const QUICK_PAGES = [
  { label: 'Paycheck Calculator', category: 'Tool', path: '/' },
  { label: 'Salary After Taxes Directory', category: 'Tool', path: '/salaries' },
  { label: 'California Overtime Calculator', category: 'Tool', path: '/overtime' },
  { label: '2026 Tax Brackets (Federal & CA)', category: 'Tax Info', path: '/tax-brackets' },
  { label: 'All Guides & Blog Articles', category: 'Guides', path: '/blog' },
  { label: 'About Us', category: 'Company', path: '/about' },
  { label: 'Contact Us', category: 'Company', path: '/contact' },
  { label: 'Privacy Policy', category: 'Legal', path: '/privacy' },
  { label: 'Cookie Policy', category: 'Legal', path: '/cookie-policy' },
  { label: 'Terms & Conditions', category: 'Legal', path: '/terms' },
  { label: 'Tax Disclaimer', category: 'Legal', path: '/disclaimer' },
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
  const [openMenu, setOpenMenu] = useState<'calc' | 'guides' | null>(null);
  const [mobileGroup, setMobileGroup] = useState<'calc' | 'guides' | null>('calc');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrollPct, setScrollPct] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const navRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollPct(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      setScrolled(window.scrollY > 18);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setSearchOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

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
    setOpenMenu(null);
    setSearchOpen(false);
    onNavigate(path);
  };

  const handleGetStarted = () => {
    setMobileOpen(false);
    setOpenMenu(null);
    if (currentPath === '/' || currentPath === '/calculator') {
      document.getElementById('calculator-workbench')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate('/');
      setTimeout(() => {
        document.getElementById('calculator-workbench')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const numeric = q.replace(/[$,k\s]/g, '');
    const isSalaryQuery = q.length > 0 && /^\d+$/.test(numeric);

    const pages = QUICK_PAGES.filter(
      (p) => !q || p.label.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    ).slice(0, q ? 5 : 4);

    const salaries = REFERENCE_SALARIES.filter((s) => {
      if (!q) return [60000, 75000, 100000, 150000].includes(s);
      const formatted = fmtMoney0(s).toLowerCase();
      const shortK = `${s / 1000}k`;
      return (
        formatted.includes(q) ||
        shortK.includes(q) ||
        (isSalaryQuery && String(s).startsWith(numeric))
      );
    }).slice(0, 4);

    const posts = BLOG_POSTS.filter(
      (post) =>
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
    ).slice(0, q ? 6 : 4);

    return { pages, salaries, posts };
  }, [searchQuery]);

  const calcActive = isActive('/') || isActive('/salaries') || isActive('/overtime');
  const blogActive = isActive('/blog');

  return (
    <div className="relative min-h-screen flex flex-col text-[#0F1435] dark:text-[#F8FAFC] transition-colors duration-200">
      {/* Luxury Indigo Atmospheric Backdrop */}
      <div className="ambient-indigo" aria-hidden="true">
        <div
          className="orb-drift-1 absolute -top-36 -left-28 w-[600px] h-[600px] rounded-full opacity-50"
          style={{
            background: 'radial-gradient(circle, rgba(67, 56, 202, 0.44) 0%, transparent 70%)',
          }}
        />
        <div
          className="orb-drift-2 absolute -top-24 -right-28 w-[560px] h-[560px] rounded-full opacity-45"
          style={{
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.36) 0%, transparent 70%)',
          }}
        />
        <div
          className="orb-drift-1 absolute top-[52%] -right-32 w-[540px] h-[540px] rounded-full opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(196, 181, 253, 0.22) 0%, transparent 72%)',
          }}
        />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#8B5CF6] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg"
      >
        Skip to content
      </a>

      {/* Floating Glass Sticky Navigation */}
      <header className="sticky top-0 z-40 px-3 sm:px-5 pt-3 no-print">
        <div
          ref={navRef}
          className={`max-w-7xl mx-auto rounded-2xl glass-header overflow-visible ${
            scrolled ? 'shadow-[0_16px_44px_-12px_rgba(7,11,36,0.75)]' : ''
          }`}
        >
          <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
            >
              <span
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#4338CA] via-[#7C3AED] to-[#8B5CF6] shadow-[0_0_20px_-4px_rgba(139,92,246,0.65)] border border-[#C4B5FD]/35 group-hover:scale-105 transition-transform"
                aria-hidden="true"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 17V11M10 17V7M15 17V13M19 17V5"
                    stroke="#F8FAFC"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="font-display text-[19px] font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
                Cal<span className="text-[#4338CA] dark:text-[#C4B5FD]">Paycheck</span>
              </span>
            </a>

            {/* Desktop Nav */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1 text-sm font-medium"
            >
              {/* Calculators Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'calc'}
                  onClick={() => setOpenMenu((m) => (m === 'calc' ? null : 'calc'))}
                  className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                    calcActive || openMenu === 'calc'
                      ? 'text-[#4338CA] dark:text-[#F8FAFC] bg-[#4338CA]/10 dark:bg-white/10'
                      : 'text-[#47507A] dark:text-[#A5B4D4] hover:text-[#0F1435] dark:hover:text-[#F8FAFC] hover:bg-[#4338CA]/5 dark:hover:bg-white/5'
                  }`}
                >
                  Calculators
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      openMenu === 'calc' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openMenu === 'calc' && (
                  <div className="dropdown-enter absolute left-0 top-full mt-2.5 w-80 rounded-2xl glass-dropdown p-2 z-50">
                    {CALCULATOR_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <a
                          key={item.path}
                          href={item.path}
                          onClick={(e) => handleLink(e, item.path)}
                          className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#4338CA]/8 dark:hover:bg-white/8 transition-colors group"
                        >
                          <span className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#4338CA]/12 dark:bg-[#8B5CF6]/20 border border-[#4338CA]/15 dark:border-[#C4B5FD]/25 text-[#4338CA] dark:text-[#C4B5FD] shrink-0">
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-[#0F1435] dark:text-[#F8FAFC] group-hover:text-[#4338CA] dark:group-hover:text-[#C4B5FD]">
                              {item.label}
                            </span>
                            <span className="block text-xs text-[#5B6489] dark:text-[#A5B4D4] mt-0.5 leading-snug">
                              {item.desc}
                            </span>
                          </span>
                        </a>
                      );
                    })}
                    <div className="mt-1 pt-1 border-t border-[#4338CA]/10 dark:border-[#C4B5FD]/15">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          onCompareClick();
                        }}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-[#4338CA] dark:text-[#C4B5FD] hover:bg-[#4338CA]/8 dark:hover:bg-white/8 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <GitCompare className="w-3.5 h-3.5" />
                          Compare Saved Scenarios
                        </span>
                        <span className="font-mono">{savedCount}/3</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Guides Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'guides'}
                  onClick={() => setOpenMenu((m) => (m === 'guides' ? null : 'guides'))}
                  className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                    openMenu === 'guides'
                      ? 'text-[#4338CA] dark:text-[#F8FAFC] bg-[#4338CA]/10 dark:bg-white/10'
                      : 'text-[#47507A] dark:text-[#A5B4D4] hover:text-[#0F1435] dark:hover:text-[#F8FAFC] hover:bg-[#4338CA]/5 dark:hover:bg-white/5'
                  }`}
                >
                  Guides
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      openMenu === 'guides' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openMenu === 'guides' && (
                  <div className="dropdown-enter absolute left-0 top-full mt-2.5 w-80 rounded-2xl glass-dropdown p-2 z-50">
                    {GUIDE_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <a
                          key={item.path}
                          href={item.path}
                          onClick={(e) => handleLink(e, item.path)}
                          className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#4338CA]/8 dark:hover:bg-white/8 transition-colors group"
                        >
                          <span className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#4338CA]/12 dark:bg-[#8B5CF6]/20 border border-[#4338CA]/15 dark:border-[#C4B5FD]/25 text-[#4338CA] dark:text-[#C4B5FD] shrink-0">
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-[#0F1435] dark:text-[#F8FAFC] group-hover:text-[#4338CA] dark:group-hover:text-[#C4B5FD]">
                              {item.label}
                            </span>
                            <span className="block text-xs text-[#5B6489] dark:text-[#A5B4D4] mt-0.5 leading-snug">
                              {item.desc}
                            </span>
                          </span>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>

              <a
                href="/blog"
                onClick={(e) => handleLink(e, '/blog')}
                aria-current={blogActive ? 'page' : undefined}
                className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap ${
                  blogActive
                    ? 'text-[#4338CA] dark:text-[#F8FAFC] bg-[#4338CA]/10 dark:bg-white/10'
                    : 'text-[#47507A] dark:text-[#A5B4D4] hover:text-[#0F1435] dark:hover:text-[#F8FAFC] hover:bg-[#4338CA]/5 dark:hover:bg-white/5'
                }`}
              >
                Blog
              </a>

              <a
                href="/tax-brackets"
                onClick={(e) => handleLink(e, '/tax-brackets')}
                aria-current={isActive('/tax-brackets') ? 'page' : undefined}
                className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap ${
                  isActive('/tax-brackets')
                    ? 'text-[#4338CA] dark:text-[#F8FAFC] bg-[#4338CA]/10 dark:bg-white/10'
                    : 'text-[#47507A] dark:text-[#A5B4D4] hover:text-[#0F1435] dark:hover:text-[#F8FAFC] hover:bg-[#4338CA]/5 dark:hover:bg-white/5'
                }`}
              >
                Tax Information
              </a>

              <a
                href="/about"
                onClick={(e) => handleLink(e, '/about')}
                aria-current={isActive('/about') ? 'page' : undefined}
                className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap ${
                  isActive('/about')
                    ? 'text-[#4338CA] dark:text-[#F8FAFC] bg-[#4338CA]/10 dark:bg-white/10'
                    : 'text-[#47507A] dark:text-[#A5B4D4] hover:text-[#0F1435] dark:hover:text-[#F8FAFC] hover:bg-[#4338CA]/5 dark:hover:bg-white/5'
                }`}
              >
                About Us
              </a>
            </nav>

            {/* Right Controls: Search + Get Started + Mobile Menu */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Search calculators, salaries, and guides"
                title="Search (⌘K)"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#4338CA]/15 dark:border-[#C4B5FD]/20 bg-[#4338CA]/5 dark:bg-white/5 text-[#47507A] dark:text-[#C4B5FD] hover:border-[#8B5CF6]/55 hover:text-[#0F1435] dark:hover:text-white transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>

              {savedCount > 0 && (
                <button
                  type="button"
                  onClick={onCompareClick}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-[#4338CA]/20 dark:border-[#C4B5FD]/25 bg-[#4338CA]/8 dark:bg-white/8 text-[#4338CA] dark:text-[#C4B5FD] hover:border-[#8B5CF6] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  Compare ({savedCount})
                </button>
              )}

              <button
                type="button"
                onClick={handleGetStarted}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-xl indigo-cta cursor-pointer whitespace-nowrap shrink-0"
              >
                Get Started
              </button>

              <button
                type="button"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#4338CA]/20 dark:border-[#C4B5FD]/20 text-[#0F1435] dark:text-[#F8FAFC] cursor-pointer"
              >
                {mobileOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Subtle Indigo → Purple Scroll Progress Hairline */}
          <div className="h-[2px] w-full bg-transparent pointer-events-none overflow-hidden rounded-b-2xl">
            <div
              className="h-full w-full origin-left transition-transform duration-100 will-change-transform"
              style={{
                transform: `scaleX(${scrollPct / 100})`,
                background: 'linear-gradient(90deg, #4338CA 0%, #8B5CF6 55%, #C4B5FD 100%)',
              }}
            />
          </div>

          {/* Responsive Mobile Drawer */}
          {mobileOpen && (
            <nav
              aria-label="Mobile navigation"
              className="lg:hidden border-t border-[#4338CA]/15 dark:border-[#C4B5FD]/15 px-4 py-4 space-y-2 dropdown-enter"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setMobileGroup((g) => (g === 'calc' ? null : 'calc'))}
                  className="w-full flex items-center justify-between py-2 px-3 text-sm font-semibold rounded-xl text-[#0F1435] dark:text-[#F8FAFC] hover:bg-white/5 cursor-pointer"
                >
                  <span>Calculators</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileGroup === 'calc' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileGroup === 'calc' && (
                  <div className="mt-1 ml-2 pl-3 border-l border-[#4338CA]/20 dark:border-[#C4B5FD]/20 space-y-1">
                    {CALCULATOR_ITEMS.map((item) => (
                      <a
                        key={item.path}
                        href={item.path}
                        onClick={(e) => handleLink(e, item.path)}
                        className="block py-2 px-2 text-sm text-[#47507A] dark:text-[#A5B4D4] hover:text-[#0F1435] dark:hover:text-[#F8FAFC] rounded-lg"
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setMobileGroup((g) => (g === 'guides' ? null : 'guides'))}
                  className="w-full flex items-center justify-between py-2 px-3 text-sm font-semibold rounded-xl text-[#0F1435] dark:text-[#F8FAFC] hover:bg-white/5 cursor-pointer"
                >
                  <span>Guides</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileGroup === 'guides' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileGroup === 'guides' && (
                  <div className="mt-1 ml-2 pl-3 border-l border-[#4338CA]/20 dark:border-[#C4B5FD]/20 space-y-1">
                    {GUIDE_ITEMS.map((item) => (
                      <a
                        key={item.path}
                        href={item.path}
                        onClick={(e) => handleLink(e, item.path)}
                        className="block py-2 px-2 text-sm text-[#47507A] dark:text-[#A5B4D4] hover:text-[#0F1435] dark:hover:text-[#F8FAFC] rounded-lg"
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <a
                href="/blog"
                onClick={(e) => handleLink(e, '/blog')}
                aria-current={blogActive ? 'page' : undefined}
                className={`block py-2.5 px-3 text-sm font-semibold rounded-xl transition-colors ${
                  blogActive
                    ? 'text-[#4338CA] dark:text-[#F8FAFC] bg-[#4338CA]/10 dark:bg-white/10'
                    : 'text-[#0F1435] dark:text-[#F8FAFC] hover:bg-white/5'
                }`}
              >
                Blog
              </a>
              <a
                href="/tax-brackets"
                onClick={(e) => handleLink(e, '/tax-brackets')}
                className="block py-2.5 px-3 text-sm font-semibold text-[#0F1435] dark:text-[#F8FAFC] rounded-xl hover:bg-white/5"
              >
                Tax Information
              </a>
              <a
                href="/about"
                onClick={(e) => handleLink(e, '/about')}
                className="block py-2.5 px-3 text-sm font-semibold text-[#0F1435] dark:text-[#F8FAFC] rounded-xl hover:bg-white/5"
              >
                About Us
              </a>

              <div className="pt-3 border-t border-[#4338CA]/12 dark:border-[#C4B5FD]/15 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onCompareClick();
                  }}
                  className="py-2.5 px-3 text-xs font-semibold rounded-xl border border-[#4338CA]/25 dark:border-[#C4B5FD]/25 text-[#4338CA] dark:text-[#C4B5FD] cursor-pointer"
                >
                  {savedCount > 0 ? `Compare (${savedCount})` : 'Compare'}
                </button>
                <button
                  type="button"
                  onClick={handleGetStarted}
                  className="py-2.5 px-3 text-xs font-semibold rounded-xl indigo-cta cursor-pointer"
                >
                  Get Started
                </button>
              </div>
            </nav>
          )}
        </div>
      </header>

      {/* Glass Quick Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 px-4 bg-[#04071A]/75 backdrop-blur-md no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Search CalPaycheck"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl glass-dropdown overflow-hidden dropdown-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#4338CA]/15 dark:border-[#C4B5FD]/15">
              <Search className="w-4.5 h-4.5 text-[#4338CA] dark:text-[#C4B5FD] shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search salaries ($75k), tax brackets, SDI, overtime..."
                className="w-full bg-transparent text-sm text-[#0F1435] dark:text-[#F8FAFC] placeholder:text-[#6B7499] dark:placeholder:text-[#A5B4D4]/60 focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#5B6489] dark:text-[#A5B4D4] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
              {searchResults.pages.length > 0 && (
                <div>
                  <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7499] dark:text-[#A5B4D4]/75">
                    Tools &amp; Pages
                  </p>
                  <div className="space-y-0.5">
                    {searchResults.pages.map((p) => (
                      <a
                        key={p.path}
                        href={p.path}
                        onClick={(e) => handleLink(e, p.path)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-sm text-[#0F1435] dark:text-[#F8FAFC] hover:bg-[#4338CA]/10 dark:hover:bg-[#8B5CF6]/20 transition-colors"
                      >
                        <span className="font-medium">{p.label}</span>
                        <span className="text-[11px] text-[#5B6489] dark:text-[#A5B4D4]">
                          {p.category}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.salaries.length > 0 && (
                <div>
                  <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7499] dark:text-[#A5B4D4]/75">
                    Salary Breakdowns
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {searchResults.salaries.map((sal) => (
                      <a
                        key={sal}
                        href={`/salary/${sal}`}
                        onClick={(e) => handleLink(e, `/salary/${sal}`)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono font-medium bg-[#4338CA]/6 dark:bg-white/5 border border-[#4338CA]/12 dark:border-[#C4B5FD]/15 text-[#0F1435] dark:text-[#F8FAFC] hover:border-[#8B5CF6]/55 transition-colors"
                      >
                        <span>{fmtMoney0(sal)}/yr</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#4338CA] dark:text-[#C4B5FD]" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.posts.length > 0 && (
                <div>
                  <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7499] dark:text-[#A5B4D4]/75">
                    Guides &amp; Articles
                  </p>
                  <div className="space-y-0.5">
                    {searchResults.posts.map((post) => (
                      <a
                        key={post.slug}
                        href={`/blog/${post.slug}`}
                        onClick={(e) => handleLink(e, `/blog/${post.slug}`)}
                        className="block px-3 py-2 rounded-xl hover:bg-[#4338CA]/10 dark:hover:bg-[#8B5CF6]/20 transition-colors"
                      >
                        <span className="block text-sm font-medium text-[#0F1435] dark:text-[#F8FAFC] leading-snug">
                          {post.title}
                        </span>
                        <span className="block text-[11px] text-[#5B6489] dark:text-[#A5B4D4] mt-0.5">
                          {post.category} · {post.readTime}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.pages.length === 0 &&
                searchResults.salaries.length === 0 &&
                searchResults.posts.length === 0 && (
                  <p className="py-8 text-center text-sm text-[#5B6489] dark:text-[#A5B4D4]">
                    No matches for “{searchQuery}”. Try “100k”, “SDI”, or “overtime”.
                  </p>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" className="relative z-10 flex-1 w-full">
        {children}
      </main>

      {/* Luxury Indigo Glass Footer */}
      <footer className="relative z-10 mt-20 border-t border-[#4338CA]/15 dark:border-[#C4B5FD]/15 bg-white/60 dark:bg-[#06091F]/80 backdrop-blur-xl no-print">
        <div className="max-w-7xl mx-auto px-5 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#4338CA]/12 dark:border-[#C4B5FD]/12">
            <div className="md:col-span-5">
              <a
                href="/"
                onClick={(e) => handleLink(e, '/')}
                className="inline-flex items-center gap-2.5"
              >
                <span
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-[#4338CA] to-[#8B5CF6] border border-[#C4B5FD]/35"
                  aria-hidden="true"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 17V11M10 17V7M15 17V13M19 17V5"
                      stroke="#F8FAFC"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="font-display text-lg font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
                  Cal<span className="text-[#4338CA] dark:text-[#C4B5FD]">Paycheck</span>
                </span>
              </a>
              <p className="mt-3.5 text-sm text-[#47507A] dark:text-[#A5B4D4] leading-relaxed max-w-sm">
                Independent California paycheck calculator and payroll education platform published at{' '}
                <span className="font-medium text-[#0F1435] dark:text-[#F8FAFC]">
                  calpaycheck.online
                </span>
                . Every calculation runs strictly inside your browser for complete privacy.
              </p>

              {/* Surface Theme Switcher */}
              <div className="mt-5 inline-flex items-center p-1 rounded-xl glass-pill-control">
                <button
                  type="button"
                  onClick={() => !dark && onToggleTheme()}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    dark
                      ? 'bg-[#4338CA] text-[#F8FAFC] shadow-[0_0_16px_-4px_rgba(139,92,246,0.6)]'
                      : 'text-[#47507A] hover:text-[#0F1435]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Indigo Dark
                </button>
                <button
                  type="button"
                  onClick={() => dark && onToggleTheme()}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    !dark
                      ? 'bg-white text-[#0F1435] shadow-xs'
                      : 'text-[#A5B4D4] hover:text-[#F8FAFC]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Pearl Light
                </button>
              </div>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F1435] dark:text-[#C4B5FD] mb-3.5">
                Calculators
              </h3>
              <ul className="space-y-2.5 text-sm text-[#47507A] dark:text-[#A5B4D4]">
                <li>
                  <a href="/" onClick={(e) => handleLink(e, '/')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Paycheck Calculator
                  </a>
                </li>
                <li>
                  <a href="/salaries" onClick={(e) => handleLink(e, '/salaries')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Salary Examples
                  </a>
                </li>
                <li>
                  <a href="/tax-brackets" onClick={(e) => handleLink(e, '/tax-brackets')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Tax Brackets
                  </a>
                </li>
                <li>
                  <a href="/overtime" onClick={(e) => handleLink(e, '/overtime')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Overtime Calculator
                  </a>
                </li>
                <li>
                  <a href="/blog" onClick={(e) => handleLink(e, '/blog')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Guides &amp; Blog
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F1435] dark:text-[#C4B5FD] mb-3.5">
                Popular Guides
              </h3>
              <ul className="space-y-2.5 text-sm text-[#47507A] dark:text-[#A5B4D4]">
                <li>
                  <a
                    href="/blog/california-paycheck-taxes-explained-2026"
                    onClick={(e) => handleLink(e, '/blog/california-paycheck-taxes-explained-2026')}
                    className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors"
                  >
                    CA Paycheck Taxes Guide
                  </a>
                </li>
                <li>
                  <a
                    href="/blog/california-sdi-tax-2026-rate-and-2027-increase"
                    onClick={(e) => handleLink(e, '/blog/california-sdi-tax-2026-rate-and-2027-increase')}
                    className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors"
                  >
                    2026 SDI Rate (1.3%)
                  </a>
                </li>
                <li>
                  <a
                    href="/salary/100000"
                    onClick={(e) => handleLink(e, '/salary/100000')}
                    className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors"
                  >
                    $100k After Taxes in CA
                  </a>
                </li>
                <li>
                  <a
                    href="/blog/california-paycheck-calculator-after-raise"
                    onClick={(e) => handleLink(e, '/blog/california-paycheck-calculator-after-raise')}
                    className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors"
                  >
                    Paycheck After a Raise
                  </a>
                </li>
                <li>
                  <a
                    href="/blog/california-paycheck-changes-2027"
                    onClick={(e) => handleLink(e, '/blog/california-paycheck-changes-2027')}
                    className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors"
                  >
                    2027 Paycheck Changes
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F1435] dark:text-[#C4B5FD] mb-3.5">
                Trust &amp; Legal
              </h3>
              <ul className="space-y-2.5 text-sm text-[#47507A] dark:text-[#A5B4D4]">
                <li>
                  <a href="/about" onClick={(e) => handleLink(e, '/about')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="/contact" onClick={(e) => handleLink(e, '/contact')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Contact Us
                  </a>
                </li>
                <li>
                  <a href="/privacy" onClick={(e) => handleLink(e, '/privacy')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="/cookie-policy" onClick={(e) => handleLink(e, '/cookie-policy')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Cookie Policy
                  </a>
                </li>
                <li>
                  <a href="/terms" onClick={(e) => handleLink(e, '/terms')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Terms &amp; Conditions
                  </a>
                </li>
                <li>
                  <a href="/disclaimer" onClick={(e) => handleLink(e, '/disclaimer')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Tax Disclaimer
                  </a>
                </li>
                <li>
                  <a href="/editorial-policy" onClick={(e) => handleLink(e, '/editorial-policy')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Editorial Policy
                  </a>
                </li>
                <li>
                  <a href="/advertising-disclosure" onClick={(e) => handleLink(e, '/advertising-disclosure')} className="hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors">
                    Advertising Disclosure
                  </a>
                </li>
                {onOpenCookiePrefs && (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenCookiePrefs}
                      className="text-left hover:text-[#4338CA] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      Your Privacy &amp; Cookie Choices
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#5B6489] dark:text-[#8E9DC0] leading-relaxed">
            <p className="max-w-3xl">
              Estimates are for informational purposes only and do not constitute tax, legal, or
              payroll advice. Your actual withholding depends on your employer’s payroll system and
              your W-4 and DE 4 elections.
            </p>
            <p className="whitespace-nowrap shrink-0">© 2026 CalPaycheck</p>
          </div>
        </div>
      </footer>

      <ScrollProgressButton />
    </div>
  );
}
