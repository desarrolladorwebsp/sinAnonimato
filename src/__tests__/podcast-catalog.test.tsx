import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { PodcastCatalog } from "@/components/podcast-catalog";
import type { Episode } from "@/lib/episode";

vi.mock("next/image", () => ({ default: () => null }));

const episodes: Episode[] = Array.from({ length: 9 }, (_, index) => ({
  id: `episode-${index + 1}`,
  title: `Capítulo ${index + 1}`,
  description: "",
  duration: "",
  publishedAt: "",
  embeddable: true,
}));

function showMobileCatalog() {
  const matchMedia = window.matchMedia.bind(window);
  vi.spyOn(window, "matchMedia").mockImplementation(query => ({
    ...matchMedia(query),
    matches: query === "(width < 40rem)",
  }));
  render(<PodcastCatalog episodes={episodes} />);
}

function visibleCards() {
  return within(screen.getByRole("list", { name: "Capítulos disponibles" })).getAllByRole("listitem");
}

afterEach(() => vi.restoreAllMocks());

test("móvil muestra cuatro capítulos por tanda y oculta el botón al llegar al final", () => {
  showMobileCatalog();
  const more = screen.getByRole("button", { name: "Ver más capítulos" });
  expect(visibleCards()).toHaveLength(4);
  expect(screen.getByText("4 de 9 capítulos disponibles")).toBeInTheDocument();

  fireEvent.click(more);
  expect(visibleCards()).toHaveLength(8);
  fireEvent.click(more);
  expect(visibleCards()).toHaveLength(9);
  expect(more).not.toBeInTheDocument();
});

test("en móvil se puede buscar un capítulo que todavía no está visible", () => {
  showMobileCatalog();
  const search = screen.getByRole("searchbox", { name: "Buscar por título" });

  fireEvent.change(search, { target: { value: "capitulo 9" } });
  expect(visibleCards()).toHaveLength(1);
  expect(screen.getByRole("link", { name: "Capítulo 9" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Ver más capítulos" })).not.toBeInTheDocument();

  fireEvent.change(search, { target: { value: "" } });
  expect(visibleCards()).toHaveLength(4);
});

test("escritorio muestra el catálogo completo", () => {
  render(<PodcastCatalog episodes={episodes} />);
  expect(visibleCards()).toHaveLength(9);
  expect(screen.queryByRole("button", { name: "Ver más capítulos" })).not.toBeInTheDocument();
});
