import type { Membership } from "./api";

const HOUR = 60 * 60 * 1000;

// Сегодня и ещё 6 дней
export function getWeekDays(now: number): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now);
    day.setDate(day.getDate() + i);
    return day;
  });
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatSpots(free: number): string {
  if (free <= 0) return "Мест нет";

  const last = free % 10;
  const lastTwo = free % 100;

  if (last === 1 && lastTwo !== 11) return `Осталось ${free} место`;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return `Осталось ${free} места`;
  }
  return `Осталось ${free} мест`;
}

export function hasStarted(start: string, now: number): boolean {
  return new Date(start).getTime() <= now;
}

export function canCancel(start: string, now: number): boolean {
  return new Date(start).getTime() - now >= 2 * HOUR;
}

export function hasActiveMembership(membership: Membership | null): boolean {
  if (!membership || membership.visitsLeft === 0) return false;

  // дата считается так же, как в api.ts
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return membership.endDate >= today.toISOString().slice(0, 10);
}
