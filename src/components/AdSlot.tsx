interface AdSlotProps {
  variant: 'leaderboard' | 'in-article' | 'sidebar' | 'rectangle';
  slotId?: string;
}

/**
 * Policy-compliant reserved Google AdSense placement unit styled in frosted glass.
 */
export function AdSlot({ variant, slotId = 'adsense-unit' }: AdSlotProps) {
  const styles: Record<AdSlotProps['variant'], { height: string; sizeLabel: string }> = {
    leaderboard: {
      height: 'h-[96px] sm:h-[104px]',
      sizeLabel: '728 × 90 Responsive Display Unit',
    },
    'in-article': {
      height: 'h-[130px] sm:h-[144px]',
      sizeLabel: 'Fluid In-Article Ad Unit',
    },
    sidebar: {
      height: 'h-[250px]',
      sizeLabel: '300 × 250 Medium Rectangle',
    },
    rectangle: {
      height: 'h-[250px] sm:h-[280px]',
      sizeLabel: '336 × 280 Large Rectangle',
    },
  };

  const config = styles[variant];

  return (
    <aside
      data-ad-slot={slotId}
      aria-label="Advertisement placement"
      className="w-full my-6 no-print [contain:layout_style]"
    >
      <div className="text-[11px] tracking-wide text-[#4a656e] dark:text-[#7f9aa3] mb-1.5 text-center">
        Advertisement
      </div>
      <div
        className={`${config.height} w-full border border-dashed border-[#0f4c5c]/25 dark:border-[#9ad4dc]/20 rounded-xl bg-white/30 dark:bg-[#091d26]/45 backdrop-blur-md ad-hatch flex flex-col items-center justify-center px-4 py-3 text-center overflow-hidden`}
      >
        <span className="text-xs font-medium text-[#38545e] dark:text-[#9cb6bf]">
          Google AdSense Slot
        </span>
        <span className="text-[11px] font-mono text-[#52707a] dark:text-[#6f8d97] mt-0.5">
          {config.sizeLabel}
        </span>
      </div>
    </aside>
  );
}
