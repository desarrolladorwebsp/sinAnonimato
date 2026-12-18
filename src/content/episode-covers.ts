import type { Episode } from "@/lib/episode";

// Fotogramas seleccionados del video original. Fuente: i.ytimg.com/vi/<id>/maxres2.jpg.
const episodeCovers: Readonly<Partial<Record<string, string>>> = {
  xNfdDPhmEMU: "/images/capitulos/xNfdDPhmEMU.webp",
  "-q6uhzBdQJc": "/images/capitulos/-q6uhzBdQJc.webp",
  sdNCaWNhua0: "/images/capitulos/sdNCaWNhua0.webp",
  oVyPl1vSgjs: "/images/capitulos/oVyPl1vSgjs.webp",
  // Capítulo 5: fotograma de Isidora Gallo, i.ytimg.com/vi/uVcXDhwD4To/maxres3.jpg.
  uVcXDhwD4To: "/images/capitulos/uVcXDhwD4To.webp",
  // Capítulo 6: fotograma de ambos invitados tomado del episodio alrededor de 12:24.
  E6JdrPO1wCM: "/images/capitulos/E6JdrPO1wCM.webp",
};

export function episodeCover({ id, thumbnailSize }: Pick<Episode, "id" | "thumbnailSize">) {
  return episodeCovers[id] ?? (thumbnailSize ? `https://i.ytimg.com/vi/${id}/${thumbnailSize}.jpg` : undefined);
}
