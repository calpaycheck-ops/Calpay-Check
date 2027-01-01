import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  formatter: (val: number) => string;
  duration?: number;
  className?: string;
  /** Increment to force a smooth count-up replay from 0 */
  replayKey?: number;
}

export function AnimatedNumber({
  value,
  formatter,
  duration = 520,
  className = '',
  replayKey = 0,
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value);
  const prevValueRef = useRef(value);
  const prevReplayRef = useRef(replayKey);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplay(value);
      prevValueRef.current = value;
      prevReplayRef.current = replayKey;
      return;
    }

    const isReplay = replayKey !== prevReplayRef.current;
    const from = isReplay ? 0 : prevValueRef.current;
    const to = value;

    prevValueRef.current = value;
    prevReplayRef.current = replayKey;

    if (!isReplay && Math.abs(to - from) < 0.01) {
      setDisplay(to);
      return;
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (to - from) * eased);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplay(to);
        rafRef.current = null;
      }
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [value, duration, replayKey]);

  return <span className={className}>{formatter(display)}</span>;
}
