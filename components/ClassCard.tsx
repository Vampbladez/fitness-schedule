import type { Booking, GymClass } from "@/lib/api";
import { canCancel, formatSpots, formatTime, hasStarted } from "@/lib/utils";

type Props = {
  gymClass: GymClass;
  booking?: Booking;
  now: number;
  hasMembership: boolean;
  isLoading: boolean;
  error?: string;
  onBook: () => void;
  onCancel: (bookingId: number) => void;
};

export default function ClassCard({
  gymClass,
  booking,
  now,
  hasMembership,
  isLoading,
  error,
  onBook,
  onCancel,
}: Props) {
  const isPast = hasStarted(gymClass.start, now);
  const free = gymClass.capacity - gymClass.booked;

  // Причина, по которой кнопка неактивна
  let reason = "";
  if (booking) {
    if (!canCancel(gymClass.start, now)) {
      reason = "Отменить можно не позднее чем за 2 часа";
    }
  } else if (free <= 0) {
    reason = "Мест нет";
  } else if (!hasMembership) {
    reason = "Нет активного абонемента";
  }

  return (
    <li
      className={`flex flex-col gap-3 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between ${
        isPast ? "bg-gray-100 text-gray-400" : "bg-white"
      }`}
    >
      <div>
        <p className="text-sm">
          {formatTime(gymClass.start)} · {gymClass.durationMin} мин
        </p>
        <h3 className="text-lg font-semibold">{gymClass.title}</h3>
        <p className="text-sm">
          {gymClass.trainer} · {gymClass.room}
        </p>
        <p className="text-sm">{formatSpots(free)}</p>
        {booking && (
          <p className="text-sm font-medium text-green-700">Вы записаны</p>
        )}
      </div>

      <div className="flex flex-col gap-1 sm:max-w-60 sm:items-end sm:text-right">
        {isPast ? (
          <p className="text-sm font-medium">Тренировка прошла или уже идёт</p>
        ) : (
          <>
            <button
              type="button"
              disabled={isLoading || reason !== ""}
              onClick={() => (booking ? onCancel(booking.id) : onBook())}
              className={`w-full rounded-lg px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 sm:w-36 ${
                booking
                  ? "border border-gray-300 text-gray-800"
                  : "bg-blue-600 text-white"
              }`}
            >
              {isLoading ? "Загрузка…" : booking ? "Отменить" : "Записаться"}
            </button>
            {reason && <p className="text-xs text-gray-500">{reason}</p>}
            {error && (
              <p role="alert" className="text-xs text-red-600">
                {error}
              </p>
            )}
          </>
        )}
      </div>
    </li>
  );
}
