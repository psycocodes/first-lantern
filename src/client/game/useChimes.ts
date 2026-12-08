import { useEffect, useRef, useState } from 'react';

// Each recorded wave strikes a quiet glass note. Two additional partials ring
// on the crossing. The sound source exists only after a player's button press.
export function useChimes(step: number | null, crossing: boolean, suspended: boolean) {
  const ctx = useRef<AudioContext | null>(null);
  const [enabled, setEnabled] = useState(false);
  const lastStep = useRef<number | null>(null);
  const available = typeof window.AudioContext === 'function';

  function toggle() {
    if (ctx.current) {
      const old = ctx.current;
      ctx.current = null;
      void old.close().catch(() => {});
      setEnabled(false);
      return;
    }
    try {
      const next = new AudioContext();
      ctx.current = next;
      void next
        .resume()
        .then(() => {
          if (ctx.current === next) setEnabled(true);
        })
        .catch(() => {
          if (ctx.current === next) {
            ctx.current = null;
            setEnabled(false);
          }
          void next.close().catch(() => {});
        });
    } catch {
      setEnabled(false);
    }
  }
  useEffect(
    () => () => {
      const active = ctx.current;
      ctx.current = null;
      if (active) void active.close().catch(() => {});
    },
    []
  );
  useEffect(() => {
    if (step === null) {
      lastStep.current = null;
      return;
    }
    const active = ctx.current;
    if (!enabled || !active || suspended || lastStep.current === step) return;
    lastStep.current = step;
    const now = active.currentTime;
    const partials = crossing ? [1, 1.5, 2.01] : [1, 2.02];
    const notes = partials.map((multiple, i) => {
      const tone = active.createOscillator(),
        envelope = active.createGain();
      const duration = (crossing ? 0.85 : 0.38) / (1 + i * 0.25);
      tone.frequency.value = (crossing ? 392 : 261.6 + step * 13) * multiple;
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(0.035 / (1 + i * 2), now + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      tone.connect(envelope);
      envelope.connect(active.destination);
      tone.onended = () => {
        tone.disconnect();
        envelope.disconnect();
      };
      tone.start(now);
      tone.stop(now + duration + 0.02);
      return envelope;
    });
    return () => {
      for (const note of notes) note.disconnect();
    };
  }, [step, crossing, enabled, suspended]);
  return { available, enabled, toggle };
}
