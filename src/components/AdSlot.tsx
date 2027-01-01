import { useEffect } from 'react';

interface AdSlotProps {
  variant: 'leaderboard' | 'in-article' | 'sidebar' | 'rectangle';
  slotId?: string;
}

const ADSENSE_CLIENT = (import.meta.env?.VITE_ADSENSE_CLIENT || '').trim();

/**
 * Policy-compliant Google AdSense unit.
 * Returns null before AdSense approval (when VITE_ADSENSE_CLIENT is unset) so reviewers
 * never see empty dashed placeholder boxes. Once VITE_ADSENSE_CLIENT is configured, renders
 * a live responsive <ins class="adsbygoogle"> placement with fixed min-height to prevent CLS.
 */
export function AdSlot({ variant, slotId }: AdSlotProps) {
  const isConfigured = ADSENSE_CLIENT.startsWith('ca-pub-') && /^\d+$/.test(slotId || '');

  useEffect(() => {
    if (!isConfigured || typeof window === 'undefined') return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // ignore if adsbygoogle script is blocked or not yet loaded
    }
  }, [isConfigured, slotId]);

  if (!isConfigured) {
    return null;
  }

  const minHeights: Record<AdSlotProps['variant'], string> = {
    leaderboard: 'min-h-[90px] sm:min-h-[100px]',
    'in-article': 'min-h-[120px] sm:min-h-[140px]',
    sidebar: 'min-h-[250px]',
    rectangle: 'min-h-[250px] sm:min-h-[280px]',
  };

  return (
    <aside
      data-ad-slot={slotId}
      aria-label="Advertisement"
      className="w-full my-6 no-print [contain:layout_style]"
    >
      <div className="text-[11px] tracking-wide text-[#5B6489] dark:text-[#8E9DC0] mb-1.5 text-center">
        Advertisement
      </div>
      <div className={`${minHeights[variant]} w-full overflow-hidden rounded-xl`}>
        <ins
          className="adsbygoogle block w-full"
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slotId}
          data-ad-format={variant === 'in-article' ? 'fluid' : 'auto'}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
