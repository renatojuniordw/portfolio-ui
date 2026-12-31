"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  as?: "button" | "a" | "link";
  href?: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  className,
  as = "button",
  href,
  target,
  rel,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const enabledRef = useRef(false);

  const handleEnter = () => {
    if (!ref.current) return;
    enabledRef.current =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rectRef.current = enabledRef.current ? ref.current.getBoundingClientRect() : null;
  };

  const handleMouse = (e: React.MouseEvent) => {
    if (!ref.current || !enabledRef.current) return;
    const rect = rectRef.current ?? ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    ref.current.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
  };

  const handleLeave = () => {
    rectRef.current = null;
    if (!ref.current) return;
    ref.current.style.transform = "translate(0, 0)";
  };

  const inner = (() => {
    if (as === "a") {
      return (
        <a
          href={href}
          target={target}
          rel={rel}
          aria-label={ariaLabel}
          className={className}
        >
          {children}
        </a>
      );
    }
    if (as === "link") {
      return (
        <Link href={href ?? "/"} aria-label={ariaLabel} className={className}>
          {children}
        </Link>
      );
    }
    return (
      <button type="button" aria-label={ariaLabel} className={className}>
        {children}
      </button>
    );
  })();

  return (
    <div
      ref={ref}
      className="inline-block max-w-full transition-transform duration-200 ease-out motion-reduce:transition-none"
      onMouseEnter={handleEnter}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
    >
      <div className="max-w-full transition-transform duration-200 hover:scale-[1.04] active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100">
        {inner}
      </div>
    </div>
  );
}