import { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import { handleSpaClick } from './Breadcrumbs';

export const COOKIE_CONSENT_KEY = 'calpaycheck_cookie_consent_v1';

export interface CookiePreferences {
  version: 1;
  essential: true;
  advertising: boolean;
  updatedAt: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    adsbygoogle?: unknown[];
  }
}

export function loadCookieConsent(): CookiePreferences | null {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.advertising !== 'boolean') return null;
    return {
      version: 1,
      essential: true,
      advertising: parsed.advertising,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function applyGoogleConsent(advertisingGranted: boolean) {
  if (typeof window === 'undefined') return;
  const state = advertisingGranted ? 'granted' : 'denied';
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: state,
        ad_user_data: state,
        ad_personalization: state,
        analytics_storage: state,
      });
    }
  } catch {
    // ignore consent update errors
  }
}

interface CookieConsentBannerProps {
  forceOpen: boolean;
  onCloseForceOpen: () => void;
  onNavigate: (path: string) => void;
}

export function CookieConsentBanner({
  forceOpen,
  onCloseForceOpen,
  onNavigate,
}: CookieConsentBannerProps) {
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const existing = loadCookieConsent();
    if (existing) {
      setAdvertising(existing.advertising);
      applyGoogleConsent(existing.advertising);
      setVisible(false);
    } else {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    if (forceOpen) {
      const existing = loadCookieConsent();
      setAdvertising(existing ? existing.advertising : false);
      setShowPrefs(true);
      setSavedNotice(false);
      setVisible(true);
    }
  }, [forceOpen]);

  const saveConsent = (allowAdvertising: boolean) => {
    const prefs: CookiePreferences = {
      version: 1,
      essential: true,
      advertising: allowAdvertising,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
    setAdvertising(allowAdvertising);
    applyGoogleConsent(allowAdvertising);
    setSavedNotice(false);
    setShowPrefs(false);
    setVisible(false);
    onCloseForceOpen();
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie consent and privacy preferences"
      className="fixed bottom-4 left-4 right-4 z-50 flex justify-center pointer-events-none no-print"
    >
      <div className="pointer-events-auto w-full max-w-3xl glass-panel rounded-2xl p-5 sm:p-6 shadow-2xl border border-[#0f4c5c]/25 dark:border-[#a5f3fc]/25 bg-white/92 dark:bg-[#061426]/95 backdrop-blur-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0f4c5c]/10 dark:bg-[#2dd4bf]/15 text-[#0f4c5c] dark:text-[#5eead4] shrink-0"
            >
              <Cookie className="w-4 h-4" />
            </span>
            <div className="space-y-1.5">
              <h2 className="font-serif text-lg font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                Your privacy &amp; cookie choices
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-[#2c4a54] dark:text-[#cbe0e4]">
                All paycheck calculations run strictly inside your browser. We use essential local
                storage for theme and saved scenarios, and—when advertising is active—Google AdSense
                may use cookies only with your consent. Read our{' '}
                <a
                  href="/cookie-policy"
                  onClick={(e) => {
                    handleSpaClick(e, '/cookie-policy', onNavigate);
                    if (forceOpen) onCloseForceOpen();
                  }}
                  className="font-semibold text-[#0f4c5c] dark:text-[#5eead4] underline underline-offset-2"
                >
                  Cookie Policy
                </a>{' '}
                and{' '}
                <a
                  href="/privacy"
                  onClick={(e) => {
                    handleSpaClick(e, '/privacy', onNavigate);
                    if (forceOpen) onCloseForceOpen();
                  }}
                  className="font-semibold text-[#0f4c5c] dark:text-[#5eead4] underline underline-offset-2"
                >
                  Privacy Policy
                </a>
                .
              </p>
            </div>
          </div>

          {forceOpen && (
            <button
              type="button"
              aria-label="Close cookie preferences"
              onClick={() => {
                setVisible(false);
                setShowPrefs(false);
                onCloseForceOpen();
              }}
              className="p-1.5 rounded-lg text-[#4a656e] dark:text-[#9cb6bf] hover:text-[#0c222b] dark:hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {showPrefs && (
          <div className="mt-4 pt-4 border-t border-[#0f4c5c]/15 dark:border-white/10 space-y-3">
            <div className="flex items-start justify-between gap-4 rounded-xl border border-[#0f4c5c]/12 dark:border-white/10 bg-[#0f4c5c]/5 dark:bg-white/5 p-3.5">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#0c222b] dark:text-[#f4fbfc] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#0f4c5c] dark:text-[#5eead4]" />
                  Essential browser storage
                </p>
                <p className="text-xs text-[#38545e] dark:text-[#9cb6bf] mt-0.5 leading-relaxed">
                  Remembers your dark/light theme, saved comparison snapshots, and cookie choice.
                  Always active.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-[#0f4c5c] dark:text-[#5eead4] whitespace-nowrap shrink-0 mt-0.5">
                Always on
              </span>
            </div>

            <label className="flex items-start justify-between gap-4 rounded-xl border border-[#0f4c5c]/12 dark:border-white/10 bg-white/40 dark:bg-white/5 p-3.5 cursor-pointer">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                  Advertising &amp; measurement cookies (Google AdSense)
                </p>
                <p className="text-xs text-[#38545e] dark:text-[#9cb6bf] mt-0.5 leading-relaxed">
                  Allows Google and partners to serve relevant ads and measure ad performance. When
                  off, only non-personalized or no ad cookies are set.
                </p>
              </div>
              <input
                type="checkbox"
                checked={advertising}
                onChange={(e) => setAdvertising(e.target.checked)}
                className="mt-1 h-4 w-4 rounded accent-[#0f4c5c] dark:accent-[#2dd4bf] shrink-0 cursor-pointer"
              />
            </label>

            {savedNotice && (
              <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4]">
                Preferences saved.
              </p>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-end gap-2.5">
          {showPrefs ? (
            <>
              <button
                type="button"
                onClick={() => saveConsent(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#0f4c5c]/25 dark:border-white/20 text-[#0c222b] dark:text-[#eef6f7] hover:bg-[#0f4c5c]/8 dark:hover:bg-white/10 cursor-pointer"
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                onClick={() => saveConsent(advertising)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0f4c5c] text-white hover:bg-[#0a3642] dark:bg-[#2dd4bf] dark:text-[#041419] dark:hover:bg-[#5eead4] cursor-pointer"
              >
                Save Preferences
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShowPrefs(true)}
                className="px-4 py-2 text-xs font-semibold rounded-lg text-[#0f4c5c] dark:text-[#5eead4] hover:underline cursor-pointer"
              >
                Manage Preferences
              </button>
              <button
                type="button"
                onClick={() => saveConsent(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#0f4c5c]/25 dark:border-white/20 text-[#0c222b] dark:text-[#eef6f7] hover:bg-[#0f4c5c]/8 dark:hover:bg-white/10 cursor-pointer"
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                onClick={() => saveConsent(true)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0f4c5c] text-white hover:bg-[#0a3642] dark:bg-[#2dd4bf] dark:text-[#041419] dark:hover:bg-[#5eead4] cursor-pointer"
              >
                Accept All
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
