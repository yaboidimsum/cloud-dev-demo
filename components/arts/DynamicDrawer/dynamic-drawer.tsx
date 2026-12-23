"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import useMeasure from "react-use-measure";
import DynamicDrawerStyle from "./dynamic-drawer.module.css";

export default function DynamicDrawer() {
  const [showExtraContent, setShowExtraContent] = useState(false);
  // offsetSize: layout size, unaffected by the stage scaling the piece down on phones.
  const [ref, bounds] = useMeasure({ offsetSize: true });

  return (
    <div
      className="flex h-[240px] flex-col items-center justify-start gap-4 pt-3 text-zinc-800"
    >
      <button
        type="button"
        className={`${DynamicDrawerStyle.button} inline-grid place-items-center active:scale-85 ease w-fit scale-90 cursor-pointer bg-zinc-200/50 font-semibold duration-150`}
        onClick={() => setShowExtraContent((b) => !b)}
      >
        <span
          aria-hidden={!showExtraContent}
          className={`[grid-area:1/1] ${showExtraContent ? "opacity-100" : "invisible"}`}
        >
          Hide Extra
        </span>
        <span
          aria-hidden={showExtraContent}
          className={`[grid-area:1/1] ${showExtraContent ? "invisible" : "opacity-100"}`}
        >
          Show Extra
        </span>
      </button>
      <motion.div
        layoutId="text-card"
        className={`${DynamicDrawerStyle.element} shrink-0`}
        initial={false}
        animate={{ height: bounds.height > 0 ? bounds.height : "auto" }}
        transition={{ type: "spring", duration: 0.25, bounce: 0.2 }}
      >
        <div ref={ref} className={`${DynamicDrawerStyle.inner}`}>
          <h1>Blonde (Sunday 1994)</h1>
          <motion.p>
            You found someone new this summer and I&apos;ve got the luck of a
            suicide bomber
          </motion.p>
          {showExtraContent ? (
            <AnimatePresence mode="popLayout">
              <motion.p
                key="extra-text"
                layoutId="text-content"
                initial={{ opacity: 0, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 3 }}
                transition={{ duration: 0.25 }}
              >
                You knew me and all my friends but our love drowned in the River
                Thames
              </motion.p>
            </AnimatePresence>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}
