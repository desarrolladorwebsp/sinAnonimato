import { InstagramLogo, Play, YoutubeLogo } from "@phosphor-icons/react/ssr";
import { InstagramReels } from "@/components/instagram-reels";
import { publicMetadata } from "@/lib/seo";
import { PodcastCatalog } from "@/components/podcast-catalog";
import { YoutubeShorts } from "@/components/youtube-shorts";
import { getPodcastMedia } from "@/lib/podcast";
import { getLatestInstagramReels } from "@/lib/social-feeds";
import Image from "next/image";
import Link from "next/link";

export const metadata = publicMetadata("Capítulos, Shorts y Reels | Sin Anonimato", "Mira los episodios completos del podcast Sin Anonimato y descubre nuestros Shorts de YouTube y Reels de Instagram.", "/capitulos");

const widePhotoSizes = "(max-width: 36rem) 60vw, (max-width: 52rem) 330px, (max-width: 75rem) 30vw, 380px";
const portraitPhotoSizes = "(max-width: 36rem) 30vw, (max-width: 52rem) 165px, (max-width: 75rem) 15vw, 190px";

const chapterHeroPhotos = [
  { file: "gloria-ortiz-retoque.webp", alt: "Gloria Ortiz durante su entrevista.", position: "gloria", sizes: widePhotoSizes },
  { file: "camila-almonacid-retoque.webp", alt: "Camila Almonacid durante su entrevista.", position: "camila", sizes: portraitPhotoSizes },
  // El recorte vertical usa la altura del fotograma horizontal para determinar su escala.
  { file: "liderazgo-ciudadano-fotograma.webp", alt: "Invitado del capítulo Liderazgo ciudadano durante su entrevista.", position: "liderazgo", sizes: widePhotoSizes },
  { file: "invitada-capitulo-uno-retoque.webp", alt: "Invitada del capítulo Artistas callejeros.", position: "invitada", sizes: portraitPhotoSizes },
  { file: "camila-y-felipe-retoque.webp", alt: "Felipe Vidal y Camila Almonacid conversan en el estudio.", position: "conversacion", sizes: widePhotoSizes },
] as const;

export default async function EpisodesPage() {
  const [{ episodes, shorts }, reels] = await Promise.all([
    getPodcastMedia(true),
    getLatestInstagramReels(),
  ]);

  return (
    <>
      <section className="podcast-library-hero" aria-labelledby="chapters-hero-title">
        <div className="podcast-wrap chapter-hero-layout">
          <div className="chapter-hero-copy">
            <p className="section-eyebrow">Sin Anonimato · El podcast</p>
            <h1 id="chapters-hero-title">Capítulos</h1>
            <p className="chapter-hero-description">Mira las conversaciones completas y sus mejores momentos.</p>
            <nav className="podcast-actions chapter-hero-actions" aria-label="Formatos de video">
              <Link className="podcast-secondary" href="#episodios"><Play size={18} weight="fill" aria-hidden="true" /> Episodios completos</Link>
              <Link className="podcast-secondary" href="#shorts"><YoutubeLogo size={18} aria-hidden="true" /> Shorts</Link>
              <Link className="podcast-secondary" href="#reels"><InstagramLogo size={18} aria-hidden="true" /> Reels</Link>
            </nav>
          </div>
          {/* Fotogramas de los capítulos publicados, con retoque fotográfico. */}
          <ul className="chapter-hero-photos" aria-label="Personas del podcast">
            {chapterHeroPhotos.map(({ file, alt, position, sizes }) => (
              <li className={`chapter-hero-photo chapter-hero-${position}`} key={file}>
                <Image
                  src={`/images/capitulos/${file}`}
                  alt={alt}
                  fill
                  quality={90}
                  sizes={sizes}
                  fetchPriority={position === "gloria" ? "high" : undefined}
                  loading={position === "gloria" ? "eager" : undefined}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div className="podcast-wrap podcast-library podcast-library-catalog">
        <section id="episodios" aria-labelledby="episodios-titulo" className="podcast-full-episodes">
          <h2 id="episodios-titulo">Episodios completos</h2>
          <PodcastCatalog episodes={episodes} />
        </section>
      </div>
      <YoutubeShorts shorts={shorts} />
      <InstagramReels items={reels} />
    </>
  );
}
