import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Schedule from "@/components/Schedule";
import { api, ApiError } from "@/lib/api";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
  // убираем случайные ошибки фейкового API
  vi.spyOn(Math, "random").mockReturnValue(0.5);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("запись списывает занятие с абонемента", async () => {
  render(<Schedule />);
  await screen.findByText("Мой абонемент");
  expect(screen.getByText("3")).toBeDefined();

  // послезавтра есть ровно одна тренировка, на которую можно записаться
  const dayButtons = screen
    .getAllByRole("button")
    .filter((button) => button.hasAttribute("aria-pressed"));
  fireEvent.click(dayButtons[2]);
  fireEvent.click(screen.getByRole("button", { name: "Записаться" }));

  expect(await screen.findByText("2")).toBeDefined();
  expect(screen.getAllByText("Вы записаны")).toHaveLength(2);
});

test("при ошибке загрузки можно повторить запрос", async () => {
  vi.spyOn(api, "getSchedule").mockRejectedValueOnce(
    new ApiError(500, "Сервер недоступен"),
  );
  render(<Schedule />);

  expect(await screen.findByText("Сервер недоступен")).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Повторить" }));
  expect(await screen.findByText("Мой абонемент")).toBeDefined();
});
