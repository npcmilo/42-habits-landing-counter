import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { getWaitlistCount } from "../lib/convexClient";

// If you have generated API types, replace string with api.waitlist.getCount
export default function Counter({ queryName = "waitlist:getCount", refreshMs = 2000 }: { queryName?: string; refreshMs?: number }) {
  const [displayCount, setDisplayCount] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    async function tick() {
      const value = await getWaitlistCount(queryName);
      if (!cancelled) setDisplayCount(value);
    }
    tick();
    const id = setInterval(tick, refreshMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [queryName, refreshMs]);

  const digits = useMemo(() => displayCount.toString().split("").map(Number), [displayCount]);

  return (
    <div className="min-h-screen grid place-items-center">
      <div className="relative w-full max-w-md">
        <div className="rounded-3xl border border-glass-border bg-glass-card backdrop-blur-xl shadow-2xl p-10 text-center">
          <div className="text-sm uppercase tracking-widest text-slate-300/80">Waitlist sign-ups</div>

          <AnimatePresence mode="popLayout">
            <motion.div
              key={displayCount}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              className="mt-4"
            >
              <DigitRoller value={displayCount} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function DigitRoller({ value }: { value: number }) {
  const digits = value.toLocaleString().split("");
  return (
    <div className="flex justify-center gap-1 text-6xl md:text-7xl font-semibold tabular-nums">
      {digits.map((ch, idx) => (
        <div key={`${ch}-${idx}`} className="relative w-[0.75em] h-[1.1em] overflow-hidden">
          <motion.div
            initial={false}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 22 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            {ch === "," ? <span className="text-slate-400">,</span> : <span>{ch}</span>}
          </motion.div>
        </div>
      ))}
    </div>
  );
}
