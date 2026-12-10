"use client";

import Script from "next/script";

type InstagramWindow = Window & {
  instgrm?: { Embeds?: { process?: () => void } };
};

export function InstagramEmbedScript() {
  return (
    <Script
      src="https://www.instagram.com/embed.js"
      strategy="lazyOnload"
      onReady={() => {
        (window as InstagramWindow).instgrm?.Embeds?.process?.();
        document.querySelectorAll<HTMLIFrameElement>("#reels .reel-embed iframe").forEach(frame => {
          const title = frame.parentElement?.dataset.reelTitle;
          if (title) frame.title = `Reel de Instagram: ${title}`;
        });
      }}
    />
  );
}
