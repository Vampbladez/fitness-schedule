# Расписание и запись на тренировки

Next.js (App Router), TypeScript, Tailwind CSS.

## Запуск

Нужен Node.js 20.9 или новее.

    npm install
    npm run dev

Откройте http://localhost:3000

## Тесты

    npm test

## Структура

- `lib/api.ts` — фейковый API из задания (без изменений)
- `lib/utils.ts` — даты и правила записи
- `components/Schedule.tsx` — загрузка данных, состояние, запись и отмена
- `components/ClassCard.tsx` — карточка тренировки
- `components/MembershipCard.tsx` — блок «Мой абонемент»

## Решения

- Фильтр по тренеру хранится в URL, поэтому переживает перезагрузку, и ссылкой можно поделиться.
- Состояние на `useState`: экран один, Zustand не нужен.
- После записи и отмены состояние обновляется из ответа API, без повторной загрузки всего расписания.
- Данные фейкового API хранятся в памяти, после перезагрузки страницы они сбрасываются.


Деплой сделала на GitHub Pages: https://vampbladez.github.io/fitness-schedule/
