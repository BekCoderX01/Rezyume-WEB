import { useEffect } from 'react';

/**
 * Adds `is-visible` to every `.reveal-3d` element as it scrolls into view,
 * which triggers the CSS 3D entrance transition.
 */
export function useReveal3D() {
  useEffect(() => {
    const root = document.documentElement;
    const items = Array.from(
      document.querySelectorAll<HTMLElement>('.section-block .card-3d'),
    );
    items.forEach((el, index) => {
      el.classList.add('reveal-3d');
      el.style.setProperty('--reveal-delay', `${(index % 4) * 45}ms`);
    });

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    root.classList.add('reveal-ready');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01 },
    );
    items.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      root.classList.remove('reveal-ready');
    };
  }, []);
}
