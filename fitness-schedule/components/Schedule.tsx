"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { api, ApiError, type Booking, type GymClass, type Me } from "@/lib/api";
import { getWeekDays, hasActiveMembership, isSameDay } from "@/lib/utils";
import ClassCard from "./ClassCard";
import MembershipCard from "./MembershipCard";

function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Что-то пошло не так";
}

export default function Schedule() {
  const [me, setMe] = useState<Me | null>(null);
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [dayIndex, setDayIndex] = useState(0);

  // выбранный тренер хранится в URL: ?trainer=...
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const trainer = searchParams.get("trainer") ?? "";

  function setTrainer(name: string) {
    const query = name ? `?${new URLSearchParams({ trainer: name })}` : "";
    router.replace(pathname + query, { scroll: false });
  }

  // id тренировок, по которым сейчас идёт запрос
  const [pendingIds, setPendingIds] = useState<number[]>([]);
  // тексты ошибок по id тренировки
  const [errors, setErrors] = useState<Record<number, string>>({});

  const [now, setNow] = useState(() => Date.now());

  async function loadData() {
    try {
      const [meData, classesData, bookingsData] = await Promise.all([
        api.getMe(),
        api.getSchedule(),
        api.getMyBookings(),
      ]);
      setMe(meData);
      setClasses(classesData);
      setBookings(bookingsData);
      setNow(Date.now());
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  function retry() {
    setIsLoading(true);
    setLoadError("");
    loadData();
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();

    // раз в 30 секунд обновляем время, чтобы прошедшие занятия отключались
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  // общая логика для записи и отмены: загрузка и ошибка
  async function runAction(classId: number, action: () => Promise<void>) {
    setPendingIds((ids) => [...ids, classId]);
    setErrors((prev) => ({ ...prev, [classId]: "" }));

    try {
      await action();
    } catch (error) {
      setErrors((prev) => ({ ...prev, [classId]: getErrorMessage(error) }));
    } finally {
      setPendingIds((ids) => ids.filter((id) => id !== classId));
    }
  }

  function updateVisits(visitsLeft: number | null) {
    setMe((prev) =>
      prev?.membership
        ? { ...prev, membership: { ...prev.membership, visitsLeft } }
        : prev,
    );
  }

  function changeBooked(classId: number, diff: number) {
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId ? { ...c, booked: c.booked + diff } : c,
      ),
    );
  }

  function handleBook(classId: number) {
    runAction(classId, async () => {
      const { booking, visitsLeft } = await api.bookClass(classId);
      setBookings((prev) => [...prev, booking]);
      changeBooked(classId, 1);
      updateVisits(visitsLeft);
    });
  }

  function handleCancel(classId: number, bookingId: number) {
    runAction(classId, async () => {
      const { visitsLeft } = await api.cancelBooking(bookingId);
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
      changeBooked(classId, -1);
      updateVisits(visitsLeft);
    });
  }

  if (isLoading) {
    return <p className="text-gray-500">Загружаем расписание…</p>;
  }

  if (loadError || !me) {
    return (
      <div role="alert" className="rounded-xl bg-red-50 p-4">
        <p className="mb-3 text-red-700">{loadError}</p>
        <button
          type="button"
          onClick={retry}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
        >
          Повторить
        </button>
      </div>
    );
  }

  const days = getWeekDays(now);
  const trainers = Array.from(new Set(classes.map((c) => c.trainer)));

  const visibleClasses = classes
    .filter((c) => isSameDay(new Date(c.start), days[dayIndex]))
    .filter((c) => trainer === "" || c.trainer === trainer)
    .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <div className="flex flex-col gap-4">
      <MembershipCard membership={me.membership} />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {days.map((day, index) => (
          <button
            key={day.toDateString()}
            type="button"
            aria-pressed={index === dayIndex}
            onClick={() => setDayIndex(index)}
            className={`shrink-0 grow rounded-lg border px-3 py-2 text-sm ${
              index === dayIndex
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-gray-200 bg-white"
            }`}
          >
            {index === 0
              ? "Сегодня"
              : day.toLocaleDateString("ru-RU", {
                  weekday: "short",
                  day: "numeric",
                })}
          </button>
        ))}
      </div>

      <label className="flex flex-col gap-1 text-sm sm:max-w-xs">
        Тренер
        <select
          value={trainer}
          onChange={(e) => setTrainer(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white p-2"
        >
          <option value="">Все тренеры</option>
          {trainers.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      {visibleClasses.length === 0 ? (
        <p className="text-gray-500">В этот день тренировок нет</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visibleClasses.map((c) => (
            <ClassCard
              key={c.id}
              gymClass={c}
              booking={bookings.find((b) => b.classId === c.id)}
              now={now}
              hasMembership={hasActiveMembership(me.membership)}
              isLoading={pendingIds.includes(c.id)}
              error={errors[c.id]}
              onBook={() => handleBook(c.id)}
              onCancel={(bookingId) => handleCancel(c.id, bookingId)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
