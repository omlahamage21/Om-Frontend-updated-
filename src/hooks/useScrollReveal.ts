import { useEffect, useRef } from 'react';

export function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    const selectors = [
      '.reveal', '.reveal-left', '.reveal-right',
      '.reveal-scale', '.reveal-rotate', '.reveal-blur',
      '.reveal-flip', '.reveal-zoom', '.reveal-slide-up',
      '.stagger-children',
    ];
    const children = el.querySelectorAll(selectors.join(', '));
    children.forEach((child) => observer.observe(child));

    // Parallax scroll effect
    const parallaxEls = el.querySelectorAll<HTMLElement>('[data-parallax]');
    const handleScroll = () => {
      const scrollY = window.scrollY;
      parallaxEls.forEach((pel) => {
        const speed = parseFloat(pel.dataset.parallax || '0.1');
        const rect = pel.getBoundingClientRect();
        const centerY = rect.top + rect.height / 2;
        const offset = (centerY - window.innerHeight / 2) * speed;
        pel.style.transform = `translateY(${offset}px)`;
      });
    };

    // Counter animation for elements with data-count
    const counterEls = el.querySelectorAll<HTMLElement>('[data-count]');
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            const endValue = target.dataset.count || '0';
            animateCounter(target, endValue);
            counterObserver.unobserve(target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counterEls.forEach((c) => counterObserver.observe(c));

    if (parallaxEls.length > 0) {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      observer.disconnect();
      counterObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return ref;
}

function animateCounter(el: HTMLElement, endStr: string) {
  const suffix = endStr.replace(/[\d.]/g, '');
  const endNum = parseFloat(endStr);
  if (isNaN(endNum)) {
    el.textContent = endStr;
    return;
  }
  const duration = 2000;
  const startTime = performance.now();

  function tick(now: number) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.floor(eased * endNum);
    el.textContent = current.toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
