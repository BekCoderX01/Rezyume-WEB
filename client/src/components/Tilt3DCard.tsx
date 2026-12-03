import { useCallback, useRef } from 'react';
import type { CSSProperties, PointerEvent, ReactNode } from 'react';

interface Tilt3DCardProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly as?: 'div' | 'article' | 'section';
  readonly style?: CSSProperties;
  readonly interactive?: boolean;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Card that tilts in 3D toward the pointer, with a moving glare highlight.
 * Large cards tilt less so long text stays readable.
 */
export function Tilt3DCard({
  children,
  className,
  as: Component = 'div',
  style,
  interactive = true,
}: Tilt3DCardProps) {
  const ref = useRef<HTMLElement | null>(null);
  const frame = useRef(0);
  const mergedClassName = ['card-3d', className].filter(Boolean).join(' ');

  const setRef = useCallback((node: HTMLElement | null) => {
    ref.current = node;
  }, []);

  const handleMove = (event: PointerEvent<HTMLElement>) => {
    if (!interactive || event.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const py = clamp((event.clientY - rect.top) / rect.height, 0, 1);
    const maxTilt = clamp(5200 / (rect.width + rect.height), 1.5, 10);

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty('--ry', `${((px - 0.5) * 2 * maxTilt).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - py) * 2 * maxTilt).toFixed(2)}deg`);
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      el.classList.add('is-tilting');
    });
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.classList.remove('is-tilting');
    el.style.removeProperty('--rx');
    el.style.removeProperty('--ry');
  };

  return (
    <Component
      ref={setRef}
      className={mergedClassName}
      data-3d-card="true"
      style={style}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
      <span className="card-3d-glare" aria-hidden="true" />
    </Component>
  );
}
