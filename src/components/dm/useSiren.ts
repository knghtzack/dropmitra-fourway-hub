import { useEffect, useRef } from "react";

/** Plays a loud repeating beep for up to 30s while `active` is true (browser needs one prior tap). */
export function useSiren(active: boolean, enabled: boolean) {
  const ctx = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!active || !enabled) return;
    ctx.current ??= new AudioContext();
    const ac = ctx.current;
    const beep = () => {
      const o = ac.createOscillator(); const g = ac.createGain();
      o.frequency.value = 880; o.type = "square"; g.gain.value = 0.2;
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.4);
    };
    beep();
    const iv = setInterval(beep, 1000);
    const stop = setTimeout(() => clearInterval(iv), 30000);
    return () => { clearInterval(iv); clearTimeout(stop); };
  }, [active, enabled]);
}
