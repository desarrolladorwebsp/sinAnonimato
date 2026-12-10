import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import Page from "../app/page";
import EpisodesPage from "../app/capitulos/page";
import ContactPage from "../app/contacto/page";
import SponsorsPage from "../app/auspiciadores/page";
import { StoryForm } from "@/components/story-form";
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/lib/podcast", () => {
  const episodes = [{ id: "xNfdDPhmEMU", title: "Capítulo 1: Artistas callejeros", description: "El primer capítulo.", duration: "", publishedAt: "", embeddable: true }];
  return {
    getEpisodes: async () => episodes,
    getPodcastMedia: async () => ({ episodes, shorts: [{ id: "demo-video2", title: "Short programado" }] }),
  };
});
vi.mock("@/lib/social-feeds", () => ({
  getLatestInstagramReels: async () => [{ url: "https://www.instagram.com/reel/DfkWVoGAQo0/", title: "Reel destacado" }],
}));
vi.mock("@/components/review-carousel", () => ({ ReviewsSection: () => null }));

afterEach(() => {
  vi.unstubAllGlobals();
});

function fillCase() {
  fireEvent.change(screen.getByLabelText("Nombre completo"), {
    target: { value: "Ana Ruiz" },
  });
  fireEvent.change(screen.getByLabelText("Correo electrónico"), {
    target: { value: "ana@correo.com" },
  });
  fireEvent.change(screen.getByLabelText("Teléfono (opcional)"), {
    target: { value: "+56911111111" },
  });
  fireEvent.change(screen.getByLabelText("Cuéntanos brevemente tu caso."), {
    target: { value: "Quiero contar mi historia." },
  });
}

vi.mock("next/image", () => ({
  default: () => null,
}));

test("la portada muestra los videos breves y enlaza al catálogo y a Contacto", async () => {
  render(await Page());

  expect(screen.getByRole("heading", { level: 1, name: "Sin Anonimato" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Cuéntanos tu historia" })).toHaveAttribute("href", "/contacto");
  expect(screen.getByRole("link", { name: "Ver capítulos" })).toHaveAttribute("href", "/capitulos");
  expect(screen.queryByRole("heading", { name: "Capítulo 1: Artistas callejeros" })).not.toBeInTheDocument();

  expect(
    screen.getByRole("link", { name: "Capítulo 1: Artistas callejeros" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Ver último capítulo" })).toHaveAttribute("href", "/capitulos/xNfdDPhmEMU");
  for (const name of ["Principal", "Pie"]) {
    const menu = within(screen.getByRole("navigation", { name }));
    expect(menu.getByRole("link", { name: "Contacto" })).toHaveAttribute("href", "/contacto");
    expect(menu.getByRole("link", { name: "Auspiciadores" })).toHaveAttribute("href", "/auspiciadores");
    expect(menu.queryByRole("link", { name: /^(Shorts|Reels)$/ })).not.toBeInTheDocument();
  }
  expect(screen.queryByLabelText("Nombre completo")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Historias en pocos minutos." })).toBeInTheDocument();
  expect(screen.getByTitle("Short programado")).toHaveAttribute("src", expect.stringContaining("/embed/demo-video2"));
  expect(screen.getByRole("link", { name: "Ver en Instagram: Reel destacado" })).toHaveAttribute("href", "https://www.instagram.com/reel/DfkWVoGAQo0/");
  expect(screen.getByRole("region", { name: "Espacio publicitario" })).toBeInTheDocument();
  const brands = within(screen.getByRole("region", { name: "Marcas que nos acompañan" }));
  fireEvent.click(brands.getByRole("button", { name: "Pausar movimiento de los logos" }));
  expect(brands.getByRole("button", { name: "Reanudar movimiento de los logos" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Solicitar propuesta comercial" })).not.toBeInTheDocument();
  expect(screen.getByText(/todos los derechos reservados/i)).toBeInTheDocument();
});

test("Auspiciadores reúne el formulario, los anuncios y los enlaces a las marcas", () => {
  render(<SponsorsPage />);

  expect(screen.getByRole("heading", { level: 1, name: "Conectamos marcas con historias reales." })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Solicitar propuesta comercial" })).toBeInTheDocument();
  const production = within(screen.getByRole("region", { name: "Un podcast creado por SmartPro y SmartStudio." }));
  expect(production.getByRole("link", { name: "smartstudio.cl" })).toHaveAttribute("href", "https://smartstudio.cl/");
  expect(production.getByRole("link", { name: "Contáctanos" })).toHaveAttribute("href", "/contacto");
  const ads = within(screen.getByRole("region", { name: "Espacio publicitario" }));
  expect(ads.getByRole("link", { name: "Conocer más sobre Isapres Premium" })).toHaveAttribute("href", "https://www.isaprespremium.cl/");
  expect(ads.queryByRole("link", { name: "Contáctanos" })).not.toBeInTheDocument();
  const brands = within(screen.getByRole("region", { name: "Marcas que nos acompañan" }));
  expect(brands.getAllByRole("link").map(link => link.getAttribute("href"))).toEqual([
    "https://www.isaprespremium.cl/",
    "https://www.cotizaloantes.cl/",
    "https://tupromesa.cl/",
    "https://smartpro.cl/",
  ]);
  expect(brands.queryByRole("button", { name: "Pausar movimiento de los logos" })).not.toBeInTheDocument();
});

test("Capítulos reúne episodios completos, Shorts y Reels en secciones enlazables", async () => {
  render(await EpisodesPage());

  const formats = within(screen.getByRole("navigation", { name: "Formatos de video" }));
  expect(formats.getByRole("link", { name: "Episodios completos" })).toHaveAttribute("href", "#episodios");
  expect(formats.getByRole("link", { name: "Shorts" })).toHaveAttribute("href", "#shorts");
  expect(formats.getByRole("link", { name: "Reels" })).toHaveAttribute("href", "#reels");
  expect(screen.getByRole("link", { name: "Capítulo 1: Artistas callejeros" })).toHaveAttribute("href", "/capitulos/xNfdDPhmEMU");
  expect(screen.getByRole("heading", { name: "Historias en pocos minutos." })).toBeInTheDocument();
  expect(screen.getByTitle("Short programado")).toHaveAttribute("src", expect.stringContaining("/embed/demo-video2"));
  expect(screen.getByRole("link", { name: "Ver en Instagram: Reel destacado" })).toHaveAttribute("href", "https://www.instagram.com/reel/DfkWVoGAQo0/");
});

test("Contacto muestra el formulario y permite ubicar las dos oficinas en Google Maps", () => {
  render(<ContactPage />);

  expect(screen.getByRole("heading", { level: 1, name: "Envíanos tu caso" })).toBeInTheDocument();
  expect(screen.getByLabelText("Nombre completo")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Ver ubicación de nuestras oficinas" })).toHaveAttribute("href", "#oficinas");
  const office = within(screen.getByRole("region", { name: "Visítanos en nuestras oficinas" }));
  expect(office.getByText("Santa Elena 941 B")).toBeInTheDocument();
  expect(office.getByText("Vicuña Mackenna 920, of. 726")).toBeInTheDocument();
  const santiago = office.getByRole("button", { name: "Santiago" });
  const nunoa = office.getByRole("button", { name: "Ñuñoa" });
  const mapsLink = office.getByRole("link", { name: /Abrir en Google Maps/ });
  expect(santiago).toHaveAttribute("aria-pressed", "true");
  expect(mapsLink).toHaveAttribute("target", "_blank");
  expect(new URL(mapsLink.getAttribute("href")!).searchParams.get("query")).toBe("Santa Elena 941 B, Santiago, Chile");

  fireEvent.click(nunoa);
  expect(nunoa).toHaveAttribute("aria-pressed", "true");
  expect(santiago).toHaveAttribute("aria-pressed", "false");
  expect(office.getByTitle("Google Maps: oficina de Ñuñoa")).toHaveAttribute("src", expect.stringContaining("Mackenna%20920"));
  expect(new URL(mapsLink.getAttribute("href")!).searchParams.get("query")).toBe("Av. Vicuña Mackenna 920, Ñuñoa, Chile");
  expect(office.getByText("Toda atención es previa cita")).toBeInTheDocument();
  for (const platform of ["Instagram", "Facebook", "YouTube", "TikTok"]) {
    expect(office.getByRole("link", { name: platform })).toHaveAttribute("target", "_blank");
  }
  expect(office.getByRole("link", { name: "contacto@sinanonimato.cl" })).toHaveAttribute("href", "mailto:contacto@sinanonimato.cl");
});

test("el formulario pide los datos obligatorios", () => {
  render(<StoryForm />);

  fireEvent.click(screen.getByRole("button", { name: /enviar mi caso/i }));

  expect(screen.getByText("Escribe tu nombre.")).toBeInTheDocument();
  expect(screen.getByText("Escribe un correo válido.")).toBeInTheDocument();
  expect(screen.getByText("Cuéntanos tu caso.")).toBeInTheDocument();
});

test("envía el caso y confirma que llegará un correo", async () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ ok: true, confirmationSent: true }),
  });
  vi.stubGlobal("fetch", fetchMock);
  render(<StoryForm />);
  fillCase();

  fireEvent.click(screen.getByRole("button", { name: /enviar mi caso/i }));

  expect(
    await screen.findByText(/recibimos tu historia y te responderemos pronto/i),
  ).toBeInTheDocument();
  expect(
    screen.getByText("Te enviamos una confirmación a ana@correo.com."),
  ).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/contacto",
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({
        name: "Ana Ruiz",
        email: "ana@correo.com",
        phone: "+56911111111",
        story: "Quiero contar mi historia.",
      }),
    }),
  );
});

test("avisa si el envío falla y conserva los datos", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ ok: false }),
    }),
  );
  render(<StoryForm />);
  fillCase();

  fireEvent.click(screen.getByRole("button", { name: /enviar mi caso/i }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    /no pudimos enviar tu caso/i,
  );
  expect(screen.getByLabelText("Nombre completo")).toHaveValue("Ana Ruiz");
});
