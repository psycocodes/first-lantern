import { useEffect } from 'react';
import { chooseLight, useLight, usePreference, type Preference } from './townTime';
import { ambience, hush, mute, toggleSound, useSound } from './harborAudio';
export function TownControls() {
  const time = useLight(),
    preference = usePreference(),
    sound = useSound();
  useEffect(() => {
    const update = () => {
      hush();
      if (!document.hidden && sound) ambience(time);
    };
    update();
    document.addEventListener('visibilitychange', update);
    return () => {
      hush();
      document.removeEventListener('visibilitychange', update);
    };
  }, [sound, time]);
  useEffect(() => () => mute(), []);
  return (
    <div className="town-tools">
      <label className="town-light">
        <span aria-hidden="true" className={'sky-icon ' + time} />
        <select
          aria-label="Harbor lighting"
          value={preference}
          onChange={(e) => chooseLight(e.target.value as Preference)}
        >
          <option value="auto">Local sky</option>
          <option value="day">Daytime</option>
          <option value="sunset">Sunset</option>
          <option value="night">Nighttime</option>
        </select>
      </label>
      {typeof AudioContext === 'function' && (
        <button type="button" aria-pressed={sound} onClick={() => void toggleSound()}>
          Sound {sound ? 'on' : 'off'}
        </button>
      )}
    </div>
  );
}
