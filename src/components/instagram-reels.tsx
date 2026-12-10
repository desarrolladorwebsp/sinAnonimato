import { ArrowUpRight, InstagramLogo } from "@phosphor-icons/react/ssr";
import { getInstagramPostUrl, instagramProfile, type InstagramPost } from "@/content/instagram-reels";
import { InstagramEmbedScript } from "@/components/instagram-embed-script";
import { StreamReveal } from "@/components/stream-reveal";

function InstagramPostCard({ url, title, dateLabel }: InstagramPost) {
  return (
    <StreamReveal as="li" className="reel-card" direction="right">
      {/* Instagram replaces this markup. The permalink is normalized before rendering the card. */}
      <div
        className="reel-embed"
        data-reel-title={title}
        dangerouslySetInnerHTML={{ __html: `<blockquote class="instagram-media" data-instgrm-permalink="${url}" data-instgrm-version="14"></blockquote>` }}
      />
      <a className="reel-link" href={url} target="_blank" rel="noopener noreferrer" aria-label={`Ver en Instagram: ${title}`}>
        {dateLabel && <p className="reel-date">{dateLabel}</p>}
        <h3>{title}</h3>
        <span className="reel-action">Ver en Instagram <ArrowUpRight size={15} aria-hidden="true" /></span>
      </a>
    </StreamReveal>
  );
}

export function InstagramReels({ items }: { items: readonly InstagramPost[] }) {
  const posts = Array.from(new Map(items.flatMap(post => {
    const permalink = getInstagramPostUrl(post.url);
    return permalink ? [[permalink, { ...post, url: permalink }] as const] : [];
  })).values());

  return (
    <section id="reels" className="reels-section" aria-labelledby="reels-title">
      <div className="podcast-wrap">
        <div className="reels-heading">
          <div>
            <p className="section-eyebrow">Reels de Instagram</p>
            <h2 id="reels-title">Momentos de Sin Anonimato</h2>
            <p className="reels-intro">Mira los últimos Reels de nuestro perfil oficial, @sinanonimato.cl.</p>
          </div>
          <a className="reels-profile" href={instagramProfile} target="_blank" rel="noopener noreferrer">
            <InstagramLogo size={20} aria-hidden="true" /> Ver perfil oficial <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        {posts.length > 0 ? (
          <>
            <ul className="reels-grid" aria-label="Últimos Reels de Instagram">
              {posts.map(post => <InstagramPostCard key={post.url} {...post} />)}
            </ul>
            <InstagramEmbedScript />
          </>
        ) : (
          <div className="reels-empty">
            <InstagramLogo size={28} aria-hidden="true" />
            <p>Pronto podrás ver aquí publicaciones de Sin Anonimato.</p>
          </div>
        )}
      </div>
    </section>
  );
}
