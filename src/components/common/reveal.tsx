import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Delay in milliseconds before the reveal animation starts. */
  delay?: number;
  /** Direction the content travels from. Default: "up". */
  direction?: "up" | "down" | "left" | "right" | "none";
  /** Render as a specific element. Default: div. */
  as?: "div" | "section" | "article" | "li" | "span";
}

/**
 * Reveal component — animates children into view on scroll using
 * IntersectionObserver. Respects `prefers-reduced-motion`.
 *
 * No external animation library is used. Pure CSS transitions handle
 * the actual motion, keeping the bundle small.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  direction = "up",
  as: Tag = "div",
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // If the user prefers reduced motion, skip the observer and just show.
    if (prefersReducedMotion) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  const hiddenTransform = {
    up: "translate3d(0, 24px, 0)",
    down: "translate3d(0, -24px, 0)",
    left: "translate3d(-24px, 0, 0)",
    right: "translate3d(24px, 0, 0)",
    none: "none",
  }[direction];

  const Comp = Tag as unknown as React.ComponentType<
    React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }
  >;

  return (
    <Comp
      ref={ref as React.RefObject<HTMLElement>}
      className={cn("transition-all duration-700 ease-out will-change-transform", className)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : hiddenTransform,
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </Comp>
  );
}
