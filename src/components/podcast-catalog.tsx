"use client";

import { useState, useSyncExternalStore } from "react";
import { recommendedEpisodes, type Episode } from "@/lib/episode";
import { EpisodeCards } from "./episode-cards";

const mobileBatchSize = 4;
const mobileViewport = "(width < 40rem)";

function subscribeToViewport(onChange: () => void) {
  const media = window.matchMedia?.(mobileViewport);
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
}

function isMobileViewport() {
  return window.matchMedia?.(mobileViewport).matches ?? false;
}

function isMobileOnServer() {
  return false;
}

export function PodcastCatalog({ episodes }: { episodes: Episode[] }) {
  const [sort, setSort] = useState("latest");
  const [query, setQuery] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(mobileBatchSize);
  const isMobile = useSyncExternalStore(subscribeToViewport, isMobileViewport, isMobileOnServer);
  const normalize = (value: string) => value.toLocaleLowerCase("es").normalize("NFD").replace(/\p{M}/gu, "");
  const ordered = sort === "popular" ? recommendedEpisodes(episodes) : episodes;
  const searchTerm = normalize(query.trim());
  const matches = ordered.filter(episode => normalize(episode.title).includes(searchTerm));
  const visibleEpisodes = isMobile ? matches.slice(0, visibleLimit) : matches;
  const hasMore = visibleEpisodes.length < matches.length;

  return (
    <>
      <div className="catalog-tools">
        {episodes.length > 0 && (
          <label className="podcast-search">
            Buscar por título
            <input
              type="search"
              value={query}
              onChange={event => {
                setQuery(event.target.value);
                setVisibleLimit(mobileBatchSize);
              }}
              placeholder="Escribe el nombre del capítulo"
            />
          </label>
        )}
        {episodes.some(episode => episode.viewCount !== undefined) && (
          <label className="catalog-sort">
            Ordenar por
            <select value={sort} onChange={event => {
              setSort(event.target.value);
              setVisibleLimit(mobileBatchSize);
            }}>
              <option value="latest">Más recientes</option>
              <option value="popular">Más vistos</option>
            </select>
          </label>
        )}
      </div>
      <p className="catalog-count" aria-live="polite">
        {hasMore
          ? `${visibleEpisodes.length} de ${matches.length} capítulos disponibles`
          : `${matches.length} ${matches.length === 1 ? "capítulo disponible" : "capítulos disponibles"}`}
      </p>
      {matches.length > 0
        ? <EpisodeCards episodes={visibleEpisodes} />
        : <p className="podcast-muted" role="status">{episodes.length ? "No hay capítulos que coincidan con tu búsqueda." : "Los capítulos publicados aparecerán aquí."}</p>}
      {hasMore && (
        <button
          className="podcast-secondary catalog-more"
          type="button"
          onClick={() => setVisibleLimit(limit => limit + mobileBatchSize)}
        >
          Ver más capítulos
        </button>
      )}
    </>
  );
}
