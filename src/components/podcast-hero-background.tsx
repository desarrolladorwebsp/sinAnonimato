"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const frames = [
  { name: "felipe-vidal", asset: "felipe-vidal-luz", portrait: "felipe-vidal-vertical", widths: [720, 1120, 1672] },
  { name: "estudio", asset: "estudio-abierto", portrait: "estudio-vertical", widths: [768, 1120, 1672] },
];
const phonePortrait = "(width < 40rem) and (orientation: portrait)";
const rotationMs = 3000;
const sizes = "(min-width: 48rem) and (min-aspect-ratio: 5/4) max(100vw, 165vh), (min-width: 40rem) 145vw, 160vw";

export function PodcastHeroBackground() {
  const art = useRef<HTMLDivElement>(null);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const inView = useInView(art, { amount: 0.2 });
  const reducedMotion = useReducedMotion();
  const [frame, setFrame] = useState({ current: 0, previous: -1 });

  useEffect(() => {
    if (reducedMotion || !inView) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;

      setFrame(previous => {
        const next = (previous.current + 1) % frames.length;
        const image = images.current[next];
        if (!image?.complete || image.naturalWidth === 0) return previous;
        return { current: next, previous: previous.current };
      });
    }, rotationMs);

    return () => window.clearInterval(timer);
  }, [inView, reducedMotion]);

  return (
    <div ref={art} className="podcast-feature-art" aria-hidden="true">
      {frames.map(({ name, asset, portrait, widths }, index) => {
        const base = `/images/portada/${asset}`;
        const state = index === frame.current
          ? (frame.previous === -1 ? "initial" : "current")
          : (index === frame.previous ? "previous" : undefined);

        return (
          <picture key={name} className="podcast-feature-frame" data-frame={name} data-state={state}>
            <source
              media={phonePortrait}
              srcSet={`/images/portada/${portrait}-480.webp 480w, /images/portada/${portrait}-852.webp 852w`}
              sizes="max(100vw, 47dvh)"
            />
            <img
              ref={image => { images.current[index] = image; }}
              src={`${base}-1120.webp`}
              srcSet={widths.map(width => `${base}-${width}.webp ${width}w`).join(", ")}
              sizes={sizes}
              alt=""
              fetchPriority={index === 0 ? "high" : "low"}
            />
          </picture>
        );
      })}
    </div>
  );
}
