"use client";

import type React from "react";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const Circle = forwardRef<
  HTMLDivElement,
  { className?: string; children?: React.ReactNode }
>(({ className, children }, ref) => (
  <div
    ref={ref}
    className={cn(
      "z-10 flex size-12 items-center justify-center rounded-full border-2 bg-white p-3 shadow-[0_0_20px_-12px_rgba(0,0,0,0.8)]",
      className
    )}
  >
    {children}
  </div>
));
Circle.displayName = "Circle";

interface BeamSpec {
  curvature: number;
  endYOffset: number;
  reverse?: boolean;
  duration: number;
  delay: number;
}

const BEAM_SPECS: BeamSpec[] = [
  { curvature: -75, endYOffset: -10, duration: 4.4, delay: 0 },
  { curvature: 0, endYOffset: 0, duration: 5.1, delay: 0.4 },
  { curvature: 75, endYOffset: 10, duration: 4.8, delay: 0.8 },
  { curvature: -75, endYOffset: -10, reverse: true, duration: 4.6, delay: 0.2 },
  { curvature: 0, endYOffset: 0, reverse: true, duration: 5.3, delay: 0.6 },
  { curvature: 75, endYOffset: 10, reverse: true, duration: 4.9, delay: 1.0 },
];

export default function AnimatedBeamDemo() {
  const gradId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = [
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
  ];

  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });
  const [paths, setPaths] = useState<string[]>([]);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const computePaths = () => {
      const target = centerRef.current;
      if (!target) return;

      const cRect = container.getBoundingClientRect();
      const bRect = target.getBoundingClientRect();
      const endX = bRect.left - cRect.left + bRect.width / 2;
      const endYBase = bRect.top - cRect.top + bRect.height / 2;

      const nextPaths = BEAM_SPECS.map((spec, idx) => {
        const fromEl = nodeRefs[idx].current;
        if (!fromEl) return "";
        const aRect = fromEl.getBoundingClientRect();
        const startX = aRect.left - cRect.left + aRect.width / 2;
        const startY = aRect.top - cRect.top + aRect.height / 2;
        const endY = endYBase + spec.endYOffset;
        const controlY = startY - spec.curvature;
        return `M ${startX},${startY} Q ${(startX + endX) / 2},${controlY} ${endX},${endY}`;
      });

      setSvgSize({ width: cRect.width, height: cRect.height });
      setPaths(nextPaths);
    };

    const resizeObserver = new ResizeObserver(computePaths);
    resizeObserver.observe(container);
    computePaths();

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    return () => {
      resizeObserver.disconnect();
      io.disconnect();
    };
    // Refs are stable for the lifetime of this component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden rounded-lg border bg-background p-10 shadow-[var(--elevation-raised)]",
        !isVisible && "beam-paused"
      )}
      ref={containerRef}
    >
      <div className="flex size-full max-w-lg flex-col items-stretch justify-between gap-10">
        <div className="flex flex-row items-center justify-between">
          <Circle ref={nodeRefs[0]}>
            <Icons.nextjs />
          </Circle>
          <Circle ref={nodeRefs[3]}>
            <Icons.github />
          </Circle>
        </div>
        <div className="flex flex-row items-center justify-between">
          <Circle ref={nodeRefs[1]}>
            <Icons.tailwindcss />
          </Circle>
          <Circle ref={centerRef} className="size-16">
            <Icons.kumo />
          </Circle>
          <Circle ref={nodeRefs[4]}>
            <Icons.figma />
          </Circle>
        </div>
        <div className="flex flex-row items-center justify-between">
          <Circle ref={nodeRefs[2]}>
            <Icons.typescript />
          </Circle>
          <Circle ref={nodeRefs[5]}>
            <Icons.shadcn />
          </Circle>
        </div>
      </div>

      {svgSize.width > 0 && svgSize.height > 0 && (
        <svg
          aria-hidden="true"
          fill="none"
          width={svgSize.width}
          height={svgSize.height}
          viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
          className="pointer-events-none absolute inset-0 stroke-2"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffaa40" />
              <stop offset="100%" stopColor="#9c40ff" />
            </linearGradient>
          </defs>
          {paths.map((d, idx) => {
            if (!d) return null;
            const spec = BEAM_SPECS[idx];
            return (
              <g key={idx}>
                <path
                  d={d}
                  stroke="gray"
                  strokeWidth={2}
                  strokeOpacity={0.2}
                  strokeLinecap="round"
                />
                <path
                  d={d}
                  pathLength={100}
                  stroke={`url(#${gradId})`}
                  strokeWidth={2}
                  strokeLinecap="round"
                  className={spec.reverse ? "beam-pulse-reverse" : "beam-pulse"}
                  style={
                    {
                      "--beam-dur": `${spec.duration}s`,
                      "--beam-delay": `${spec.delay}s`,
                    } as React.CSSProperties
                  }
                />
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

const Icons = {
  figma: () => (
    <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#e64a19" d="M26,17h-8c-3.866,0-7-3.134-7-7v0c0-3.866,3.134-7,7-7h8V17z" />
      <path fill="#7c4dff" d="M25,31h-7c-3.866,0-7-3.134-7-7v0c0-3.866,3.134-7,7-7h7V31z" />
      <path fill="#66bb6a" d="M18,45L18,45c-3.866,0-7-3.134-7-7v0c0-3.866,3.134-7,7-7h7v7C25,41.866,21.866,45,18,45z" />
      <path fill="#ff7043" d="M32,17h-7V3h7c3.866,0,7,3.134,7,7v0C39,13.866,35.866,17,32,17z" />
      <circle cx="32" cy="24" r="7" fill="#29b6f6" />
    </svg>
  ),
  github: () => (
    <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill="#24292f" />
      <path
        fill="#fff"
        d="M36.744,23.334c0-2.31-0.782-4.226-2.117-5.728c0.145-0.325,0.296-0.761,0.371-1.309c0.172-1.25-0.031-2-0.203-2.734s-0.375-1.25-0.375-1.25s-0.922-0.094-1.703,0.172s-1.453,0.469-2.422,1.047c-0.453,0.27-0.909,0.566-1.27,0.806C27.482,13.91,25.785,13.69,24,13.69c-1.801,0-3.513,0.221-5.067,0.652c-0.362-0.241-0.821-0.539-1.277-0.811c-0.969-0.578-1.641-0.781-2.422-1.047s-1.703-0.172-1.703-0.172s-0.203,0.516-0.375,1.25s-0.375,1.484-0.203,2.734c0.077,0.562,0.233,1.006,0.382,1.333c-1.31,1.493-2.078,3.397-2.078,5.704c0,5.983,3.232,8.714,9.121,9.435c-0.687,0.726-1.148,1.656-1.303,2.691c-0.387,0.17-0.833,0.33-1.262,0.394c-1.104,0.167-2.271,0-2.833-0.333s-1.229-1.083-1.729-1.813c-0.422-0.616-1.031-1.331-1.583-1.583c-0.729-0.333-1.438-0.458-1.833-0.396c-0.396,0.063-0.583,0.354-0.5,0.563c0.083,0.208,0.479,0.521,0.896,0.75c0.417,0.229,1.063,0.854,1.438,1.458c0.418,0.674,0.5,1.063,0.854,1.833c0.249,0.542,1.101,1.219,1.708,1.583c0.521,0.313,1.562,0.491,2.688,0.542c0.389,0.018,1.308-0.096,2.083-0.206v3.75c0,0.639-0.585,1.125-1.191,1.013C19.756,43.668,21.833,44,24,44c2.166,0,4.243-0.332,6.19-0.984C29.585,43.127,29,42.641,29,42.002v-5.804c0-1.329-0.527-2.53-1.373-3.425C33.473,32.071,36.744,29.405,36.744,23.334z"
      />
    </svg>
  ),
  nextjs: () => (
    <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#212121"
        d="M18.974,31.5c0,0.828-0.671,1.5-1.5,1.5s-1.5-0.672-1.5-1.5v-14c0-0.653,0.423-1.231,1.045-1.43 c0.625-0.198,1.302,0.03,1.679,0.563l16.777,23.704C40.617,36.709,44,30.735,44,24c0-11-9-20-20-20S4,13,4,24s9,20,20,20 c3.192,0,6.206-0.777,8.89-2.122L18.974,22.216V31.5z M28.974,16.5c0-0.828,0.671-1.5,1.5-1.5s1.5,0.672,1.5,1.5v13.84l-3-4.227 V16.5z"
      />
    </svg>
  ),
  tailwindcss: () => (
    <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#00acc1"
        d="M24,9.604c-6.4,0-10.4,3.199-12,9.597c2.4-3.199,5.2-4.398,8.4-3.599 c1.826,0.456,3.131,1.781,4.576,3.247C27.328,21.236,30.051,24,36,24c6.4,0,10.4-3.199,12-9.598c-2.4,3.199-5.2,4.399-8.4,3.6 c-1.825-0.456-3.13-1.781-4.575-3.247C32.672,12.367,29.948,9.604,24,9.604L24,9.604z M12,24c-6.4,0-10.4,3.199-12,9.598 c2.4-3.199,5.2-4.399,8.4-3.599c1.825,0.457,3.13,1.781,4.575,3.246c2.353,2.388,5.077,5.152,11.025,5.152 c6.4,0,10.4-3.199,12-9.598c-2.4,3.199-5.2,4.399-8.4,3.599c-1.826-0.456-3.131-1.781-4.576-3.246C20.672,26.764,17.949,24,12,24 L12,24z"
      />
    </svg>
  ),
  typescript: () => (
    <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true">
      <rect width="36" height="36" x="6" y="6" fill="#1976d2" />
      <polygon fill="#fff" points="27.49,22 14.227,22 14.227,25.264 18.984,25.264 18.984,40 22.753,40 22.753,25.264 27.49,25.264" />
      <path
        fill="#fff"
        d="M39.194,26.084c0,0-1.787-1.192-3.807-1.192s-2.747,0.96-2.747,1.986 c0,2.648,7.381,2.383,7.381,7.712c0,8.209-11.254,4.568-11.254,4.568V35.22c0,0,2.152,1.622,4.733,1.622s2.483-1.688,2.483-1.92 c0-2.449-7.315-2.449-7.315-7.878c0-7.381,10.658-4.469,10.658-4.469L39.194,26.084z"
      />
    </svg>
  ),
  shadcn: () => (
    <svg width="24" height="24" viewBox="0 0 256 256" aria-hidden="true">
      <path fill="none" stroke="#000" strokeWidth="25" strokeLinecap="round" d="M208 128l-80 80M192 40L40 192" />
    </svg>
  ),
  kumo: () => (
    <svg width="40" height="40" viewBox="0 0 800 800" fill="none" aria-hidden="true">
      <rect y="0" width="800" height="800" rx="400" fill="#00B4D8" />
      <path
        d="M150.575 171.912C151.054 167.106 156.556 164.62 160.479 167.438L275.225 249.863C279.148 252.681 278.549 258.689 274.147 260.677L145.393 318.837C140.991 320.826 136.087 317.303 136.566 312.497L150.575 171.912Z"
        fill="#FCFBFB"
      />
      <path
        d="M568.011 121.285C571.354 117.799 577.218 119.24 578.565 123.879L617.964 259.555C619.311 264.193 615.132 268.55 610.441 267.398L473.243 233.681C468.552 232.528 466.868 226.73 470.212 223.244L568.011 121.285Z"
        fill="#FCFBFB"
      />
      <ellipse cx="411.326" cy="412.918" rx="338.084" ry="202.115" transform="rotate(-5.41619 411.326 412.918)" fill="white" />
      <path d="M276.077 363.922L344.328 378.981C353.3 380.961 354.41 393.305 345.935 396.853L282.232 423.53" stroke="black" strokeWidth="6.27451" />
      <path d="M357.646 487.844L386.754 516.952C397.455 527.653 415.619 523.882 421.175 509.805V509.805C426.732 495.727 444.895 491.956 455.597 502.658L456.838 503.899C467.932 514.992 486.721 511.374 492.901 496.954L503.528 472.158" stroke="black" strokeWidth="6.27451" />
      <ellipse cx="508.859" cy="370.849" rx="18.8235" ry="29.8039" transform="rotate(-7.57337 508.859 370.849)" fill="black" />
    </svg>
  ),
};
