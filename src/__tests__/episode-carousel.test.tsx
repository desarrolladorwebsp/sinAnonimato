import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { EpisodeCarousel } from "@/components/episode-carousel";
import { episodeCover } from "@/content/episode-covers";
import type { Episode } from "@/lib/episode";

const motionPreferences = vi.hoisted(() => ({ inView: true, reduced: false }));

vi.mock("next/image", () => ({ default: () => null }));
vi.mock("motion/react", async (importOriginal) => ({
  ...await importOriginal<typeof import("motion/react")>(),
  useInView: () => motionPreferences.inView,
  useReducedMotion: () => motionPreferences.reduced,
}));

const episodes: Episode[] = [
  ["oVyPl1vSgjs", "Gloria Ortiz"],
  ["sdNCaWNhua0", "Liderazgo ciudadano"],
  ["-q6uhzBdQJc", "Camila Almonacid"],
  ["xNfdDPhmEMU", "Artistas callejeros"],
].map(([id, title]) => ({ id, title, description: "", duration: "", publishedAt: "", embeddable: true }));

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  motionPreferences.inView = true;
  motionPreferences.reduced = false;
});

function visibleTitles() {
  return within(screen.getByRole("list", { name: "Capítulos disponibles" }))
    .getAllByRole("link")
    .map(link => link.textContent);
}

test("avanza un capítulo, vuelve al inicio y conserva la posición al cambiar de ancho", () => {
  vi.stubGlobal("innerWidth", 1440);
  render(<EpisodeCarousel episodes={episodes} />);

  const previous = screen.getByRole("button", { name: "Capítulo anterior" });
  const next = screen.getByRole("button", { name: "Capítulo siguiente" });
  expect(visibleTitles()).toEqual(["Gloria Ortiz", "Liderazgo ciudadano", "Camila Almonacid"]);

  fireEvent.click(next);
  expect(visibleTitles()).toEqual(["Liderazgo ciudadano", "Camila Almonacid", "Artistas callejeros"]);
  fireEvent.click(next);
  expect(visibleTitles()).toEqual(["Camila Almonacid", "Artistas callejeros", "Gloria Ortiz"]);
  fireEvent.click(next);
  expect(visibleTitles()).toEqual(["Artistas callejeros", "Gloria Ortiz", "Liderazgo ciudadano"]);
  fireEvent.click(next);
  expect(visibleTitles()).toEqual(["Gloria Ortiz", "Liderazgo ciudadano", "Camila Almonacid"]);

  fireEvent.click(previous);
  vi.stubGlobal("innerWidth", 768);
  fireEvent(window, new Event("resize"));
  expect(visibleTitles()).toEqual(["Artistas callejeros", "Gloria Ortiz"]);

  vi.stubGlobal("innerWidth", 390);
  fireEvent(window, new Event("resize"));
  expect(visibleTitles()).toEqual(["Artistas callejeros"]);
});

test("avanza cada dos segundos y se detiene mientras una tarjeta tiene el foco", () => {
  vi.stubGlobal("innerWidth", 390);
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.useFakeTimers();
  render(<EpisodeCarousel episodes={episodes} autoAdvance />);

  act(() => vi.advanceTimersByTime(1999));
  expect(visibleTitles()).toEqual(["Gloria Ortiz"]);
  act(() => vi.advanceTimersByTime(1));
  expect(visibleTitles()).toEqual(["Liderazgo ciudadano"]);

  const currentChapter = screen.getByRole("link", { name: "Liderazgo ciudadano" });
  fireEvent.focus(currentChapter);
  act(() => vi.advanceTimersByTime(4000));
  expect(visibleTitles()).toEqual(["Liderazgo ciudadano"]);

  fireEvent.blur(currentChapter);
  act(() => vi.advanceTimersByTime(2000));
  expect(visibleTitles()).toEqual(["Camila Almonacid"]);
});

test("con movimiento reducido, las flechas funcionan y el avance automático queda desactivado", () => {
  vi.stubGlobal("innerWidth", 390);
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.useFakeTimers();
  motionPreferences.reduced = true;
  render(<EpisodeCarousel episodes={episodes} autoAdvance />);

  act(() => vi.advanceTimersByTime(4000));
  expect(visibleTitles()).toEqual(["Gloria Ortiz"]);
  fireEvent.click(screen.getByRole("button", { name: "Capítulo siguiente" }));
  expect(visibleTitles()).toEqual(["Liderazgo ciudadano"]);
});

test("desliza en ambos sentidos sin activar el enlace ni capturar el desplazamiento vertical", () => {
  vi.stubGlobal("innerWidth", 390);
  render(<EpisodeCarousel episodes={episodes} />);

  expect(screen.getByText("Desliza para ver más")).toBeVisible();
  const list = screen.getByRole("list", { name: "Capítulos disponibles" });
  const swipe = (clientX: number, clientY: number) => {
    const chapter = within(list).getByRole("link");
    fireEvent.touchStart(chapter, { touches: [{ clientX: 160, clientY: 140 }] });
    return fireEvent.touchEnd(chapter, { changedTouches: [{ clientX, clientY }] });
  };

  expect(swipe(60, 146)).toBe(false);
  expect(visibleTitles()).toEqual(["Liderazgo ciudadano"]);
  expect(swipe(260, 146)).toBe(false);
  expect(visibleTitles()).toEqual(["Gloria Ortiz"]);
  expect(swipe(260, 146)).toBe(false);
  expect(visibleTitles()).toEqual(["Artistas callejeros"]);

  expect(swipe(158, 142)).toBe(true);
  expect(swipe(146, 260)).toBe(true);
  expect(visibleTitles()).toEqual(["Artistas callejeros"]);
});

test("prioriza el fotograma validado y usa la miniatura oficial para capítulos nuevos", () => {
  expect(episodes.map(episode => episodeCover({ ...episode, thumbnailSize: "hqdefault" })))
    .toEqual(episodes.map(({ id }) => `/images/capitulos/${id}.webp`));
  expect(episodeCover({ id: "abc123def45", thumbnailSize: "mqdefault" }))
    .toBe("https://i.ytimg.com/vi/abc123def45/mqdefault.jpg");
});
