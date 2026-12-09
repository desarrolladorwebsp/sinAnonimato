import Link from "next/link";
import Image from "next/image";
import { Play } from "@phosphor-icons/react/ssr";
import { episodeCover } from "@/content/episode-covers";
import { durationMinutes, type Episode } from "@/lib/episode";
import studioCover from "../../public/hero-studio.jpg";

const viewCountFormat = new Intl.NumberFormat("es-CL");

export function EpisodeCard({ episode }: { episode: Episode }) {
  const minutes = durationMinutes(episode.duration);

  return (
    <Link className="podcast-card" href={`/capitulos/${episode.id}`} prefetch={false}>
      <div className="podcast-card-art">
        <Image src={episodeCover(episode) ?? studioCover} alt="" fill unoptimized />
        <span className="podcast-card-play"><Play weight="fill" size={16} aria-hidden="true" /></span>
        {minutes > 0 && <span className="podcast-duration">{minutes} min</span>}
      </div>
      <span className="podcast-card-title">{episode.title}</span>
      {episode.viewCount !== undefined && (
        <span className="podcast-card-meta">{viewCountFormat.format(episode.viewCount)} reproducciones en YouTube</span>
      )}
    </Link>
  );
}

export function EpisodeCards({ episodes }: { episodes: Episode[] }) {
  return (
    <ul className="podcast-grid" aria-label="Capítulos disponibles">
      {episodes.map(episode => (
        <li key={episode.id}><EpisodeCard episode={episode} /></li>
      ))}
    </ul>
  );
}
