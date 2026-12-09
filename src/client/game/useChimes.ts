import { useEffect, useRef } from 'react';
import { finale, landing, silenceNotes, wave, useSound } from './harborAudio';
export function useChimes(
  step: number | null,
  ending: boolean | null,
  personal: boolean,
  paused: boolean,
  material: string
) {
  const enabled = useSound(),
    seen = useRef<string | null>(null);
  useEffect(() => {
    const key = ending === null ? (step === null ? null : 'wave' + step) : 'final';
    if (!key) {
      seen.current = null;
      return;
    }
    if (paused || document.hidden || seen.current === key) return;
    seen.current = key;
    if (!enabled) return;
    if (ending !== null) {
      finale(ending);
      landing(ending);
    }
    else if (step !== null) wave(step, personal, material);
  }, [step, ending, personal, paused, material, enabled]);
  useEffect(() => {
    if (paused) silenceNotes(true);
  }, [paused]);
  useEffect(() => () => silenceNotes(true), []);
}
