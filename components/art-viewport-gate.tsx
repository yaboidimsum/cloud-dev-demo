"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface ArtViewportGateProps {
  children: ReactNode;
  eager?: boolean;
}

export default function ArtViewportGate({
  children,
  eager = false,
}: ArtViewportGateProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(eager);
  const [isVisible, setIsVisible] = useState(eager);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const intersecting = entry.isIntersecting;
        setIsVisible(intersecting);
        if (intersecting) setHasEntered(true);
      },
      { rootMargin: "150px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="flex h-full w-full items-center justify-center"
      style={
        !isVisible
          ? ({ contentVisibility: "auto" } as React.CSSProperties)
          : undefined
      }
    >
      {hasEntered ? children : null}
    </div>
  );
}
