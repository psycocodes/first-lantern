import type { Goal } from '../../../shared/types';

const events = [
  ['lantern', 'clear'],
  ['barn', 'storm'],
  ['bell', 'mist'],
  ['market', 'clear'],
  ['fleet', 'mist'],
  ['clock', 'night'],
  ['orchard', 'autumn'],
  ['banner', 'clear'],
  ['table', 'autumn'],
  ['wheel', 'mist'],
  ['ferry', 'night'],
  ['observatory', 'night'],
  ['garland', 'snow'],
  ['kite', 'clear'],
] as const;
export type Landmark = (typeof events)[number][0];
export type Weather = (typeof events)[number][1];
export function eventFor(goal?: Pick<Goal, 'day' | 'title'>) {
  const title = goal?.title.toLowerCase() ?? '';
  const tags = [
    'lantern',
    'barn',
    'bell',
    'market',
    'paper',
    'clock',
    'orchard',
    'banner',
    'table',
    'wheel',
    'ferry',
    'observatory',
    'garland',
    'kite',
  ];
  const match = tags.findIndex((tag) => title.includes(tag));
  const day = goal?.day ?? Math.floor((Date.now() - Date.UTC(2026, 11, 1)) / 86400000) + 1;
  return events[match >= 0 ? match : (((day - 1) % 14) + 14) % 14]!;
}
