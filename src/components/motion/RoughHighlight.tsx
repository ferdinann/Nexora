import React, { useEffect, useRef } from 'react';
import { annotate } from 'rough-notation';

type AnnotationType =
  | 'underline'
  | 'box'
  | 'circle'
  | 'highlight'
  | 'strike-through'
  | 'crossed-off'
  | 'bracket';

interface RoughHighlightProps {
  children: React.ReactNode;
  type?: AnnotationType;
  color?: string;
  strokeWidth?: number;
  padding?: number | [number, number] | [number, number, number, number];
  iterations?: number;
  animationDuration?: number;
  delay?: number;
  multiline?: boolean;
  brackets?: 'left' | 'right' | 'top' | 'bottom' | Array<'left' | 'right' | 'top' | 'bottom'>;
  className?: string;
}

export const RoughHighlight: React.FC<RoughHighlightProps> = ({
  children,
  type = 'underline',
  color = '#1D4ED8',
  strokeWidth = 2,
  padding = 2,
  iterations = 2,
  animationDuration = 550,
  delay = 220,
  multiline = false,
  brackets = 'right',
  className = '',
}) => {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const targetRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrapperEl = wrapperRef.current;
    const targetEl = targetRef.current;
    if (!wrapperEl || !targetEl) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let showTimer: number | undefined;
    let isDisposed = false;
    let hasShown = false;

    const annotation = annotate(targetEl, {
      type,
      color,
      strokeWidth,
      padding,
      iterations,
      animationDuration,
      multiline,
      brackets,
      animate: !prefersReducedMotion,
    });

    // Lock the injected SVG behind the text inside the local relative wrapper
    // so decorative strokes can never cover words or drift when page sections resize.
    const svgEl = wrapperEl.querySelector('svg.rough-annotation') as SVGSVGElement | null;
    if (svgEl) {
      svgEl.style.zIndex = '0';
      svgEl.style.pointerEvents = 'none';
    }

    const showAnnotation = async () => {
      if (isDisposed || hasShown) return;
      hasShown = true;

      if (typeof document !== 'undefined' && 'fonts' in document) {
        try {
          await document.fonts.ready;
        } catch {
          // Ignore font readiness errors
        }
      }

      if (isDisposed) return;

      const waitMs = prefersReducedMotion ? 0 : delay;
      showTimer = window.setTimeout(() => {
        if (!isDisposed) {
          annotation.show();
        }
      }, waitMs);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            void showAnnotation();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(wrapperEl);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (!isDisposed && hasShown) {
              annotation.show();
            }
          })
        : null;

    resizeObserver?.observe(wrapperEl);

    return () => {
      isDisposed = true;
      if (showTimer !== undefined) {
        window.clearTimeout(showTimer);
      }
      observer.disconnect();
      resizeObserver?.disconnect();
      annotation.remove();
    };
  }, [type, color, strokeWidth, padding, iterations, animationDuration, delay, multiline, brackets]);

  return (
    <span
      ref={wrapperRef}
      className={`relative inline-block isolate align-baseline ${className}`}
    >
      <span ref={targetRef} className="relative z-10">
        {children}
      </span>
    </span>
  );
};
