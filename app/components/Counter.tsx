import { useQuery } from "convex/react";
import { animate, motion } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../convex/_generated/api";

// If you have generated API types, replace string with api.waitlist.getCount
export default function Counter({
  queryName = "waitlist:getCount",
  refreshMs = 2000,
  simulate = false,
  simulateIntervalMs = 5000,
}: {
  queryName?: string;
  refreshMs?: number;
  simulate?: boolean;
  simulateIntervalMs?: number;
}) {
  const [displayCount, setDisplayCount] = useState<number>(0);
  const [animatedCount, setAnimatedCount] = useState<number>(0);
  const prevCountRef = useRef<number>(0);
  const isBrowser = typeof document !== "undefined";

  // Animate number changes and play sound on increment
  useEffect(() => {
    const previous = prevCountRef.current;
    if (displayCount === previous) return;

    const delta = Math.abs(displayCount - previous);
    const duration = Math.min(Math.max(delta / 60, 0.35), 1.2);

    const controls = animate(previous, displayCount, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => setAnimatedCount(Math.round(v)),
    });

    if (displayCount > previous) {
      playBeep();
    }

    prevCountRef.current = displayCount;
    return () => controls.stop();
  }, [displayCount]);

  const digits = useMemo(() => displayCount.toString().split("").map(Number), [displayCount]);

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="w-full max-w-2xl">
        <header className="mb-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 0.7, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-lg md:text-xl font-medium tracking-wider text-emerald-400/90 terminal-glow"
          >
            distribution is key
            <span className="ml-1 inline-block w-3 h-5 bg-emerald-400/90 animate-blink align-[-2px]"></span>
          </motion.h1>
        </header>

        <div className="text-center">
          <motion.div
            key="counter"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.div
              key={`pulse-${displayCount}`}
              initial={false}
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 0.3 }}
            >
              <DigitRoller value={animatedCount} />
            </motion.div>
          </motion.div>
          {isBrowser && (
            simulate ? (
              <SimulatedSource intervalMs={simulateIntervalMs} onValue={setDisplayCount} />
            ) : (
              <LiveSourceBoundary>
                <LiveSource queryName={queryName} onValue={setDisplayCount} />
              </LiveSourceBoundary>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function DigitRoller({ value }: { value: number }) {
  const digits = value.toLocaleString().split("");
  return (
    <div className="flex justify-center gap-1 text-6xl md:text-7xl font-semibold tabular-nums text-emerald-400 terminal-glow">
      {digits.map((ch, idx) => (
        <div key={`${ch}-${idx}`} className="relative w-[0.75em] h-[1.1em] overflow-hidden">
          <motion.div
            initial={false}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 22 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            {ch === "," ? <span className="text-emerald-300/70">,</span> : <span>{ch}</span>}
          </motion.div>
        </div>
      ))}
    </div>
  );
}

// Simple beep using Web Audio API
let audioCtx: AudioContext | null = null;
function playBeep() {
  try {
    if (typeof window === "undefined") return;
    if (!audioCtx) audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const ctx = audioCtx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880; // A5
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    osc.start(now);
    // Attack and decay envelope
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.stop(now + 0.14);
  } catch (e) {
    // ignore audio errors (e.g., autoplay restrictions)
  }
}

function LiveSource({
  queryName,
  onValue,
}: {
  queryName: string;
  onValue: React.Dispatch<React.SetStateAction<number>>;
}) {
  const count = useQuery(api.waitlist.getCount, {});
  
  useEffect(() => {
    if (count !== undefined) {
      onValue(count);
    }
  }, [count, onValue]);
  
  return null;
}

function SimulatedSource({ intervalMs, onValue }: { intervalMs: number; onValue: React.Dispatch<React.SetStateAction<number>> }) {
  useEffect(() => {
    let cancelled = false;
    const id = setInterval(() => {
      if (cancelled) return;
      onValue((c) => c + 1);
    }, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [intervalMs, onValue]);
  return null;
}

class LiveSourceBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // swallow errors to avoid crashing the whole app; console already shows details
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
