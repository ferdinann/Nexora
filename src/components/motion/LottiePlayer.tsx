import React, { useEffect, useRef, useState } from 'react';
import type { AnimationItem } from 'lottie-web';

interface LottiePlayerProps {
  animationData: Record<string, unknown>;
  loop?: boolean;
  autoplay?: boolean;
  className?: string;
  ariaLabel?: string;
  fallback?: React.ReactNode;
}

export const LottiePlayer: React.FC<LottiePlayerProps> = ({
  animationData,
  loop = true,
  autoplay = true,
  className = '',
  ariaLabel,
  fallback,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const isVisibleRef = useRef(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisibleRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            setShouldLoad(true);
            if (animRef.current && autoplay) {
              const reduced =
                typeof window !== 'undefined' &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              if (!reduced) {
                animRef.current.play();
              }
            }
          } else if (animRef.current) {
            animRef.current.pause();
          }
        });
      },
      { rootMargin: '160px', threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [autoplay]);

  useEffect(() => {
    if (!shouldLoad || !containerRef.current) return;

    let cancelled = false;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    import('lottie-web')
      .then((lottieModule) => {
        if (cancelled || !containerRef.current) return;
        const lottie = lottieModule.default;

        const instance = lottie.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop: prefersReducedMotion ? false : loop,
          autoplay: prefersReducedMotion ? false : autoplay && isVisibleRef.current,
          animationData,
          rendererSettings: {
            progressiveLoad: false,
            preserveAspectRatio: 'xMidYMid meet',
          },
        });

        animRef.current = instance;
        setIsLoaded(true);

        if (prefersReducedMotion) {
          const endFrame = Math.max(0, Math.floor(instance.totalFrames - 1));
          instance.goToAndStop(endFrame, true);
        }
      })
      .catch(() => {
        // Keep fallback visible if dynamic load fails
      });

    return () => {
      cancelled = true;
      if (animRef.current) {
        animRef.current.destroy();
        animRef.current = null;
      }
      setIsLoaded(false);
    };
  }, [shouldLoad, animationData, loop, autoplay]);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {!isLoaded && fallback && (
        <div className="absolute inset-0 flex items-center justify-center">
          {fallback}
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};
