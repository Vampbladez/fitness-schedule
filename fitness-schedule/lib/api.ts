// api.ts — фейковый API. Менять его не нужно.
 
export type Membership = { planTitle: string; endDate: string; visitsLeft: number | null };
export type Me = { id: number; name: string; membership: Membership | null };
export type GymClass = {
  id: number;
  title: string;
  trainer: string;
  room: string;
  start: string; // ISO-дата и время
  durationMin: number;
  capacity: number;
  booked: number;
};
export type Booking = { id: number; classId: number };
 
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
 
const FAIL_RATE = 0.1; // в тестах можно поставить 0
 
const at = (dayOffset: number, hour: number, min = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, min, 0, 0);
  return d.toISOString();
};
const inHours = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString();
const isoDate = (dayOffset: number) => at(dayOffset, 12).slice(0, 10);
 
const me: Me = {
  id: 1,
  name: "Анна Смирнова",
  membership: { planTitle: "8 занятий", endDate: isoDate(20), visitsLeft: 3 },
};
 
const classes: GymClass[] = [
  { id: 1, title: "Йога", trainer: "Ольга Ким", room: "Зал 1", start: at(0, 7), durationMin: 60, capacity: 12, booked: 9 },
  { id: 2, title: "Функциональный тренинг", trainer: "Дмитрий Орлов", room: "Зал 2", start: inHours(1), durationMin: 60, capacity: 12, booked: 8 },
  { id: 3, title: "Пилатес", trainer: "Ольга Ким", room: "Зал 1", start: inHours(5), durationMin: 55, capacity: 10, booked: 10 },
  { id: 4, title: "Сайкл", trainer: "Артём Белов", room: "Сайкл-студия", start: at(1, 9), durationMin: 45, capacity: 15, booked: 6 },
  { id: 5, title: "Йога", trainer: "Ольга Ким", room: "Зал 1", start: at(1, 19), durationMin: 60, capacity: 12, booked: 12 },
  { id: 6, title: "Бокс", trainer: "Артём Белов", room: "Зал 2", start: at(2, 18), durationMin: 60, capacity: 10, booked: 4 },
  { id: 7, title: "Стретчинг", trainer: "Мария Лис", room: "Зал 1", start: at(2, 20), durationMin: 50, capacity: 14, booked: 3 },
  { id: 8, title: "Функциональный тренинг", trainer: "Дмитрий Орлов", room: "Зал 2", start: at(3, 8), durationMin: 60, capacity: 12, booked: 11 },
  { id: 9, title: "Пилатес", trainer: "Ольга Ким", room: "Зал 1", start: at(4, 10), durationMin: 55, capacity: 10, booked: 2 },
  { id: 10, title: "Сайкл", trainer: "Артём Белов", room: "Сайкл-студия", start: at(5, 11), durationMin: 45, capacity: 15, booked: 15 },
  { id: 11, title: "Йога", trainer: "Мария Лис", room: "Зал 1", start: at(6, 9), durationMin: 60, capacity: 12, booked: 5 },
  { id: 12, title: "Бокс", trainer: "Артём Белов", room: "Зал 2", start: at(6, 18), durationMin: 60, capacity: 10, booked: 0 },
];
 
const bookings: Booking[] = [
  { id: 1, classId: 2 },
  { id: 2, classId: 6 },
];
 
let nextId = 100;
 
async function call<T>(fn: () => T): Promise<T> {
  await new Promise((r) => setTimeout(r, 300 + Math.random() * 500));
  if (Math.random() < FAIL_RATE) throw new ApiError(500, "Сервер недоступен, попробуйте ещё раз");
  return structuredClone(fn());
}
 
export const api = {
  getMe: () => call(() => me),
  getSchedule: () => call(() => classes),
  getMyBookings: () => call(() => bookings),
 
  bookClass: (classId: number) =>
    call(() => {
      const c = classes.find((x) => x.id === classId);
      if (!c) throw new ApiError(404, "Занятие не найдено");
      if (new Date(c.start).getTime() <= Date.now()) throw new ApiError(400, "Занятие уже началось");
      if (bookings.some((b) => b.classId === classId)) throw new ApiError(409, "Вы уже записаны");
      if (c.booked >= c.capacity) throw new ApiError(409, "Мест нет");
      const m = me.membership;
      if (!m || m.endDate < isoDate(0) || m.visitsLeft === 0) {
        throw new ApiError(400, "Нет активного абонемента");
      }
      c.booked += 1;
      if (m.visitsLeft !== null) m.visitsLeft -= 1;
      const booking: Booking = { id: nextId++, classId };
      bookings.push(booking);
      return { booking, visitsLeft: m.visitsLeft };
    }),
 
  cancelBooking: (bookingId: number) =>
    call(() => {
      const b = bookings.find((x) => x.id === bookingId);
      if (!b) throw new ApiError(404, "Запись не найдена");
      const c = classes.find((x) => x.id === b.classId)!;
      if (new Date(c.start).getTime() - Date.now() < 2 * 3_600_000) {
        throw new ApiError(400, "Отменить запись можно не позднее чем за 2 часа");
      }
      c.booked -= 1;
      bookings.splice(bookings.indexOf(b), 1);
      const m = me.membership;
      if (m && m.visitsLeft !== null) m.visitsLeft += 1;
      return { visitsLeft: m ? m.visitsLeft : null };
    }),
};
