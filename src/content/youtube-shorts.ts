/** Add only approved Shorts. The empty state links to the official channel. */
export type YoutubeShort = { id: string; title: string; embeddable?: boolean };
export const youtubeShorts: YoutubeShort[] = [
  { id: "xr01SH-yG_U", title: "¿Siente que hay una diferencia en auspicios para hombres y mujeres?" },
  { id: "LXRLos98IA0", title: "Isidora Gallo los invita a ver el próximo capítulo" },
  { id: "Xjd7AQDyE04", title: "¿Cómo cambia la vida de un deportista de alto rendimiento?" },
];

// Previously featured Shorts still belong outside the full-episode catalog.
export const knownYoutubeShortIds = new Set([
  "nkqIhbNKGX8",
  "QDn41D6XRrA",
  "MUCz8n6lCkw",
  "RwTFPXLQ0co",
  "-YaL2bGQ6OI",
  "2By86SfLqs0",
  ...youtubeShorts.map(({ id }) => id),
]);

export const shortsChannel = "https://www.youtube.com/@SinAnonimato/shorts";
