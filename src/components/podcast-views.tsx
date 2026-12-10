import Link from "next/link";
import { ArrowRight, Play } from "@phosphor-icons/react/ssr";
import { siteSlogan } from "@/content/site";
import type { Episode } from "@/lib/podcast";
import { EpisodeCarousel } from "./episode-carousel";
import { PodcastHeroBackground } from "./podcast-hero-background";
import { PodcastTitle } from "./podcast-title";

export function PodcastHome({ episodes }: { episodes: Episode[] }) {
  const [latest] = episodes;

  return (
    <>
      <section id="inicio" className="podcast-feature" aria-labelledby="podcast-title">
        <PodcastHeroBackground />
        <div className="podcast-wrap podcast-feature-copy">
          <div className="podcast-feature-heading">
            <p className="podcast-feature-label">El podcast</p>
            <PodcastTitle />
            <p className="podcast-feature-slogan">{siteSlogan}</p>
          </div>
          <div className="podcast-feature-invitation">
            <h2>¿Tienes una historia que contar?</h2>
            <div className="podcast-actions">
              <Link className="podcast-primary" href="/contacto">Cuéntanos tu historia</Link>
              <Link className="podcast-secondary" href="/capitulos">
                <Play weight="fill" size={16} aria-hidden="true" /> Ver capítulos
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="capitulos" className="podcast-wrap podcast-latest" aria-labelledby="latest-episodes">
        <div className="podcast-heading">
          <h2 id="latest-episodes">Últimos capítulos</h2>
          <Link href={latest ? `/capitulos/${latest.id}` : "/capitulos"}>
            {latest ? "Ver último capítulo" : "Ver catálogo"} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        {episodes.length ? <EpisodeCarousel episodes={episodes.slice(0, 12)} autoAdvance /> : <p className="podcast-muted">Los capítulos publicados aparecerán aquí.</p>}
      </section>
    </>
  );
}
