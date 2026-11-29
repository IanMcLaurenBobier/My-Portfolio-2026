import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';

interface PixelEntranceProps {
  reducedMotion: boolean;
}

const COLS = 10;
const ROWS = 8;
const TOTAL_CELLS = COLS * ROWS;

export function PixelEntrance({ reducedMotion }: PixelEntranceProps) {
  const [visible, setVisible] = useState(!reducedMotion);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const cells = useMemo(() => {
    return Array.from({ length: TOTAL_CELLS }, (_, idx) => {
      const row = Math.floor(idx / COLS);
      const col = idx % COLS;
      const hash = ((row * 31 + col * 17 + idx * 7) % 13) / 12;

      let tone: 'bright' | 'mid' | 'muted' | 'dark' = 'dark';
      if (hash > 0.82) tone = 'bright';
      else if (hash > 0.56) tone = 'mid';
      else if (hash > 0.28) tone = 'muted';

      return { id: idx, tone };
    });
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      return;
    }

    const container = gridRef.current;
    if (!container) return;

    const safetyTimer = window.setTimeout(() => setVisible(false), 1400);

    const ctx = gsap.context(() => {
      const blocks = container.querySelectorAll<HTMLElement>('.pixel-tile');
      const flashes = container.querySelectorAll<HTMLElement>('.pixel-accent-fill');

      const tl = gsap.timeline({
        onComplete: () => {
          window.clearTimeout(safetyTimer);
          setVisible(false);
        },
      });

      tl.fromTo(
        flashes,
        { opacity: 0.25 },
        {
          opacity: 1,
          duration: 0.16,
          stagger: { amount: 0.16, from: 'random' },
          ease: 'steps(2)',
        }
      ).to(
        blocks,
        {
          opacity: 0,
          scale: 0.72,
          duration: 0.24,
          stagger: {
            amount: 0.48,
            from: 'center',
            grid: [ROWS, COLS],
          },
          ease: 'power2.inOut',
        },
        0.18
      );
    }, gridRef);

    return () => {
      window.clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [reducedMotion]);

  if (!visible || reducedMotion) return null;

  return (
    <div
      ref={gridRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] grid grid-cols-10 grid-rows-8 overflow-hidden"
    >
      {cells.map((cell) => {
        const accentOpacity =
          cell.tone === 'bright'
            ? 'opacity-85'
            : cell.tone === 'mid'
              ? 'opacity-45'
              : cell.tone === 'muted'
                ? 'opacity-20'
                : 'opacity-5';

        return (
          <div
            key={cell.id}
            className="pixel-tile relative h-full w-full bg-[#07080b] border-[0.5px] border-white/[0.03]"
          >
            <div
              className={`pixel-accent-fill absolute inset-[2px] rounded-[2px] ${accentOpacity}`}
              style={{
                backgroundColor:
                  cell.tone === 'bright' ? 'var(--accent-bright)' : 'var(--accent)',
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
