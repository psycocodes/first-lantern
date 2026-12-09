import { useEffect, useRef, useState } from 'react';
import { chooseLight, useLight, usePreference, type Preference } from './townTime';
import { ambience, hush, mute, soundAvailable, toggleSound, useSound } from './harborAudio';

// Pixel icons on a 12x12 grid: '#' is a lit pixel.
const ICONS = {
  soundOn: ['', '', '    #     #', '   ##  #  #', '#####   # #', '#####  # # #', '#####  # # #', '#####   # #', '   ##  #  #', '    #     #'],
  soundOff: ['', '', '    #', '   ##', '#####  #   #', '#####   # #', '#####    #', '#####   # #', '   ##  #   #', '    #'],
  day: ['     ##', ' #   ##   #', '  #      #', '    ####', '   ######', '## ###### ##', '## ###### ##', '   ######', '    ####', '  #      #', ' #   ##   #', '     ##'],
  sunset: ['', '', '     ##', ' #   ##   #', '  #      #', '    ####', '   ######', '  ########', '############', '', ' ########## ', '   ######'],
  night: ['', '    ####', '   ###', '  ###', '  ###', '  ###', '  ###', '  ####', '   #####', '    ######', '', ''],
  auto: ['', '   ######', '  #  #   #', ' #   #    #', ' #   #    #', ' #   ####  #', ' #         #', ' #        #', '  #      #', '   ######', '', ''],
} as const;
export function PixelIcon({ name, size = 24 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" fill="currentColor">
      {ICONS[name].flatMap((row, y) =>
        [...row].map((c, x) => (c === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null))
      )}
    </svg>
  );
}

const SKIES: { value: Preference; label: string }[] = [
  { value: 'auto', label: 'Local sky' },
  { value: 'day', label: 'Day' },
  { value: 'sunset', label: 'Sunset' },
  { value: 'night', label: 'Night' },
];
const iconFor = (p: Preference) => (p === 'auto' ? 'auto' : p);

function SkyMenu() {
  const preference = usePreference();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const current = SKIES.find((s) => s.value === preference) ?? SKIES[0]!;
  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  function show() {
    setActive(Math.max(0, SKIES.indexOf(current)));
    setOpen(true);
  }
  function pick(i: number) {
    chooseLight(SKIES[i]!.value);
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <div className="sky-menu" ref={root}>
      <button
        ref={trigger}
        type="button"
        className="town-icon"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Harbor lighting: ${current.label}`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            show();
          }
        }}
      >
        <PixelIcon name={iconFor(current.value)} />
      </button>
      {open && (
        <ul
          ref={list}
          role="listbox"
          tabIndex={-1}
          aria-label="Harbor lighting"
          aria-activedescendant={`sky-${SKIES[active]!.value}`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setActive((a) => (a + 1) % SKIES.length);
            else if (e.key === 'ArrowUp') setActive((a) => (a + SKIES.length - 1) % SKIES.length);
            else if (e.key === 'Home') setActive(0);
            else if (e.key === 'End') setActive(SKIES.length - 1);
            else if (e.key === 'Enter' || e.key === ' ') pick(active);
            else if (e.key === 'Escape' || e.key === 'Tab') {
              setOpen(false);
              if (e.key === 'Escape') trigger.current?.focus();
              return;
            } else return;
            e.preventDefault();
          }}
        >
          {SKIES.map((s, i) => (
            <li
              key={s.value}
              id={`sky-${s.value}`}
              role="option"
              aria-selected={s.value === preference}
              data-active={i === active}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
            >
              <PixelIcon name={iconFor(s.value)} size={20} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TownControls() {
  const time = useLight(),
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
      <SkyMenu />
      {soundAvailable() && (
        <button
          type="button"
          className="town-icon"
          aria-pressed={sound}
          aria-label={sound ? 'Sound on' : 'Sound off'}
          onClick={() => void toggleSound()}
        >
          <PixelIcon name={sound ? 'soundOn' : 'soundOff'} />
        </button>
      )}
    </div>
  );
}
