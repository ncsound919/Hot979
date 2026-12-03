import { SCHEDULE } from '@shared/content/schedule';
import type { ScheduleItem } from '@shared/types';

function toMinutes(time: string): number {
  const match = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return 0;
  let hours = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hours += 12;
  return hours * 60 + Number(match[2]);
}

export interface ScheduleSnapshot {
  items: ScheduleItem[];
  currentIndex: number;
  current: ScheduleItem;
  currentEndsAt: string;
  upcoming: ScheduleItem[];
}

/**
 * Works out which show is on air right now. Before the first show of the day
 * we fall back to the last show, because it runs past midnight.
 */
export function getScheduleSnapshot(now: Date = new Date()): ScheduleSnapshot {
  const items = [...SCHEDULE].sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
  const minutesNow = now.getHours() * 60 + now.getMinutes();

  let currentIndex = -1;
  items.forEach((item, index) => {
    if (toMinutes(item.time) <= minutesNow) currentIndex = index;
  });
  if (currentIndex === -1) currentIndex = items.length - 1;

  const current = items[currentIndex];
  const next = items[(currentIndex + 1) % items.length];
  const upcoming = Array.from({ length: Math.min(3, items.length) }, (_, offset) => {
    return items[(currentIndex + 1 + offset) % items.length];
  });

  return {
    items,
    currentIndex,
    current,
    currentEndsAt: next.time,
    upcoming,
  };
}
