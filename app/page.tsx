import { Suspense } from "react";
import Schedule from "@/components/Schedule";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Расписание тренировок</h1>
      {/* Suspense нужен из-за useSearchParams */}
      <Suspense fallback={<p className="text-gray-500">Загружаем расписание…</p>}>
        <Schedule />
      </Suspense>
    </main>
  );
}
