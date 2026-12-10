export const instagramProfile = "https://www.instagram.com/sinanonimato.cl/";

export type InstagramPost = {
  url: string;
  title: string;
  dateLabel?: string;
};

// Publicaciones del perfil oficial, de la más reciente a la más antigua.
export const featuredInstagramPosts: readonly InstagramPost[] = [
  { url: "https://www.instagram.com/reel/DgxKGK3gtyU/", title: "¿Hay diferencias entre hombres y mujeres en el deporte?", dateLabel: "10 de diciembre" },
  { url: "https://www.instagram.com/reel/DgsgCNfR8lJ/", title: "Thomas Briceño invita a conocer su historia", dateLabel: "8 de diciembre" },
  { url: "https://www.instagram.com/reel/Dgq0VGwR2mD/", title: "Thomas Briceño en el capítulo 5", dateLabel: "7 de diciembre" },
];

export function getInstagramPostUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !["instagram.com", "www.instagram.com"].includes(url.host) || url.username || url.password) return null;
    const match = /^\/(?:[\w.]+\/)?(p|reels?)\/([\w-]+)\/?$/.exec(url.pathname);
    if (!match) return null;
    const [, kind, code] = match;
    return `https://www.instagram.com/${kind === "p" ? "p" : "reel"}/${code}/`;
  } catch {
    return null;
  }
}
