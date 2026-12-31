import { cache } from "react";

import { connection } from "next/server";
import { database } from "./authorizations/db";
import { configuredEpisodes, selectCatalogEpisodes, selectCatalogShorts, type Episode, type PublishedYoutubeShort, type ScheduledEpisode } from "./episode";
import { listScheduledEpisodes } from "./episode-schedule";
import { getLatestYoutubeShorts } from "./social-feeds";
import { verifyScheduledAvailability } from "./youtube-availability";
export type { Episode } from "./episode";

type Uploads = { items: { contentDetails: { relatedPlaylists: { uploads: string } } }[] };
type Playlist = { nextPageToken?: string; items: { contentDetails: { videoId: string } }[] };
type Videos = {
  items: {
    id: string;
    snippet: {
      title: string;
      description: string;
      publishedAt: string;
      liveBroadcastContent: string;
      thumbnails?: Partial<Record<"maxres" | "standard" | "high" | "medium", { url: string }>>;
    };
    statistics?: { viewCount?: string };
    contentDetails: { duration: string };
    status: { privacyStatus: string; embeddable: boolean };
  }[];
};

async function youtube<T>(resource: string, query: Record<string, string>, key: string, revalidate = 300): Promise<T> {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`);
  url.search = new URLSearchParams(query).toString();
  const response = await fetch(url, {
    headers: { "x-goog-api-key": key },
    next: { revalidate },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`YouTube ${resource}: HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

async function discoverEpisodes(): Promise<Episode[]> {
  const key = process.env.YOUTUBE_API_KEY?.trim();
  if (!key) return [];

  try {
    const channel = await youtube<Uploads>("channels", {
      part: "contentDetails", forHandle: "@SinAnonimato",
    }, key, 86400);
    const playlistId = channel.items[0]?.contentDetails.relatedPlaylists.uploads;
    if (!playlistId) return [];

    const episodes = new Map<string, Episode>();
    let pageToken = "";
    do {
      const page = await youtube<Playlist>("playlistItems", {
        part: "contentDetails", playlistId, maxResults: "50",
        ...(pageToken ? { pageToken } : {}),
      }, key);
      const ids = page.items.map(item => item.contentDetails.videoId);
      if (ids.length) {
        const videos = await youtube<Videos>("videos", {
          part: "snippet,contentDetails,status,statistics", id: ids.join(","),
        }, key);
        for (const video of videos.items) {
          if (!/^[\w-]{11}$/.test(video.id) || video.status.privacyStatus !== "public" || video.snippet.liveBroadcastContent === "upcoming") continue;
          const thumbnails = video.snippet.thumbnails;
          episodes.set(video.id, {
            id: video.id,
            title: video.snippet.title,
            description: video.snippet.description,
            duration: video.contentDetails.duration,
            publishedAt: video.snippet.publishedAt,
            embeddable: video.status.embeddable,
            ...(video.statistics?.viewCount && /^\d+$/.test(video.statistics.viewCount) ? { viewCount: Number(video.statistics.viewCount) } : {}),
            thumbnailSize: thumbnails?.maxres ? "maxresdefault"
              : thumbnails?.standard ? "sddefault"
              : thumbnails?.high ? "hqdefault"
              : thumbnails?.medium ? "mqdefault" : undefined,
          });
        }
      }
      pageToken = page.nextPageToken ?? "";
    } while (pageToken);

    return [...episodes.values()];
  } catch {
    console.warn("No se pudo consultar el catálogo de YouTube.");
    return [];
  }
}

const localPublishedEpisodes: Episode[] = [
  {
    id: "oVyPl1vSgjs",
    title: "Capítulo 4: Gloria Ortiz",
    description: "Capítulo del podcast Sin Anonimato.",
    duration: "",
    publishedAt: "2026-12-03T22:00:00.000Z",
    embeddable: true,
  },
  {
    id: "sdNCaWNhua0",
    title: "Capítulo 3: Liderazgo ciudadano",
    description: "Capítulo del podcast Sin Anonimato.",
    duration: "",
    publishedAt: "2026-11-26T22:00:00.000Z",
    embeddable: true,
  },
  ...configuredEpisodes,
];

const chapterPremieres: ScheduledEpisode[] = [
  {
    youtubeId: "uVcXDhwD4To",
    title: "Capítulo 5: Disciplina, constancia y perseverancia",
    publishAt: "2026-12-10T22:00:00.000Z", // 19:00 en Chile continental.
    format: "chapter",
  },
  {
    youtubeId: "E6JdrPO1wCM",
    title: "Capítulo 6: Erwin Padilla & Vicho Viciani",
    publishAt: "2026-12-17T22:00:32.000Z",
    format: "chapter",
  },
  {
    youtubeId: "cDrX4taBuXI",
    title: "Capítulo 8: Marcela Vacarezza",
    publishAt: "2026-12-31T22:12:02.000Z",
    format: "chapter",
  },
];

function verifyPublicationSchedule(schedule: ScheduledEpisode[]) {
  const scheduledIds = new Set(schedule.map(item => item.youtubeId));
  return verifyScheduledAvailability([
    ...schedule,
    ...chapterPremieres.filter(item => !scheduledIds.has(item.youtubeId)),
  ]);
}

function publicMedia(
  discovered: Episode[],
  schedule: ScheduledEpisode[],
  latestShorts: PublishedYoutubeShort[] | null = null,
  fallbackEpisodes?: Episode[],
) {
  const now = Date.now();
  return {
    episodes: selectCatalogEpisodes(discovered, schedule, now, fallbackEpisodes),
    shorts: selectCatalogShorts(discovered, schedule, now, latestShorts),
  };
}

export const getPodcastMedia = cache(async (includeLatestShorts = false) => {
  const latestShorts = includeLatestShorts ? getLatestYoutubeShorts() : Promise.resolve(null);
  if (!process.env.DATABASE_URL) {
    const [discovered, shorts] = await Promise.all([discoverEpisodes(), latestShorts]);
    const fallbackEpisodes = process.env.NODE_ENV === "development" ? localPublishedEpisodes : undefined;
    return publicMedia(discovered, [], shorts, fallbackEpisodes);
  }

  // The published list depends on the current instant, even without any administrator action.
  await connection();
  try {
    const [discovered, schedule, shorts] = await Promise.all([
      discoverEpisodes(), listScheduledEpisodes(database()).then(verifyPublicationSchedule), latestShorts,
    ]);
    return publicMedia(discovered, schedule, shorts);
  } catch {
    // A temporary database failure must not expose a video via YouTube discovery before its scheduled time.
    console.warn("No se pudo consultar la programación de capítulos.");
    return publicMedia([], []);
  }
});

export async function getEpisodes() {
  return (await getPodcastMedia()).episodes;
}
