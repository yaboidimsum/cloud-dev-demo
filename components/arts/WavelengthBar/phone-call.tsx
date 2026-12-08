"use client";

import { motion } from "framer-motion";
import { useState, useEffect, useMemo } from "react";

const PhoneSVG = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 122.88 122.27"
    className={className}
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M33.84,50.25c4.13,7.45,8.89,14.6,15.07,21.12c6.2,6.56,13.91,12.53,23.89,17.63c0.74,0.36,1.44,0.36,2.07,0.11 c0.95-0.36,1.92-1.15,2.87-2.1c0.74-0.74,1.66-1.92,2.62-3.21c3.84-5.05,8.59-11.32,15.3-8.18c0.15,0.07,0.26,0.15,0.41,0.21 l22.38,12.87c0.07,0.04,0.15,0.11,0.21,0.15c2.95,2.03,4.17,5.16,4.2,8.71c0,3.61-1.33,7.67-3.28,11.1 c-2.58,4.53-6.38,7.53-10.76,9.51c-4.17,1.92-8.81,2.95-13.27,3.61 c-7,1.03-13.56,0.37-20.27-1.69 c-6.56-2.03-13.17-5.38-20.39-9.84l-0.53-0.34c-3.31-2.07-6.89-4.28-10.4-6.89 C31.12,93.32,18.03,79.31,9.5,63.89 C2.35,50.95-1.55,36.98,0.58,23.67c1.18-7.3,4.31-13.94,9.77-18.32 c4.76-3.84,11.17-5.94,19.47-5.2 c0.95,0.07,1.8,0.62,2.25,1.44 l14.35,24.26c2.1,2.72,2.36,5.42,1.21,8.12 c-0.95,2.21-2.87,4.25-5.49,6.15 c-0.77,0.66-1.69,1.33-2.66,2.03 c-3.21,2.33-6.86,5.02-5.61,8.18L33.84,50.25z" />
  </svg>
);

const Wavelength = () => {
  const bars = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        delay: (i % 6) * 0.08,
        isLeft: i < 6,
      })),
    []
  );

  return (
    <div className="flex h-6 items-center justify-center gap-[2px]" aria-hidden="true">
      {bars.map((bar, i) => (
        <motion.div
          key={i}
          className={`h-5 w-[2px] origin-center rounded-full ${
            bar.isLeft ? "bg-green-400" : "bg-orange-500"
          }`}
          animate={{ scaleY: [0.3, 1, 0.4] }}
          transition={{
            duration: 0.6,
            delay: bar.delay,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default function DynamicIslandCall() {
  const [view] = useState<"incoming" | "active">("incoming");
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (view !== "active") return;
    let timer: ReturnType<typeof setInterval> | null = null;

    const start = () => {
      if (timer || document.hidden) return;
      timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    };
    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
  }, [view]);

  const formattedTime = `0:${seconds.toString().padStart(2, "0")}`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex w-[min(24rem,calc(100vw-5rem))] items-center justify-between gap-4 px-3 py-4 text-white shadow-lg"
    >
      {view === "incoming" ? (
        <>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://preview.redd.it/youre-tyler-joseph-for-one-day-what-are-you-doing-v0-bewa3dhxtdme1.jpeg?auto=webp&s=398bb0feab08fa1cd293e216f14b0e1c6f1f4b9c"
              alt="Caller"
              width={48}
              height={48}
              loading="lazy"
              className="h-12 w-12 rounded-full object-cover"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-xs font-light text-white/60">mobile</span>
              <span className="text-sm font-medium">Tyler Joseph</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Decline call"
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-red-500 transition-transform duration-150 ease-out active:scale-[0.96]"
            >
              <PhoneSVG className="h-5 w-5 rotate-[135deg]" />
            </button>
            <button
              type="button"
              aria-label="Answer call"
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-green-500 transition-transform duration-150 ease-out active:scale-[0.96]"
            >
              <motion.div
                animate={{
                  rotate: [0, 20, -15, 12.5, -10, 10, -7.5, 7.5, -5, 5, 0],
                }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <PhoneSVG className="h-5 w-5" />
              </motion.div>
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <PhoneSVG className="h-4 w-4 text-green-500" />
            <span className="text-[13px] font-medium tabular-nums text-green-500">
              {formattedTime}
            </span>
          </div>
          <Wavelength />
        </>
      )}
    </motion.div>
  );
}
