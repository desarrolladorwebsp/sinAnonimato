"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";

const podcastTitle = "Sin Anonimato";
const words = podcastTitle.split(" ");
const visibleThreshold = 0.6;

export function PodcastTitle() {
  const heading = useRef<HTMLHeadingElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const target = heading.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) setInView(false);
        else if (entry.intersectionRatio >= visibleThreshold) setInView(true);
      }
    }, {
      // Exclude the area covered by the sticky header.
      rootMargin: "-96px 0px 0px",
      threshold: [0, visibleThreshold],
    });

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <h1
      ref={heading}
      id="podcast-title"
      className="podcast-feature-title"
      aria-label={podcastTitle}
      data-in-view={inView || undefined}
    >
      {words.map((word, wordIndex) => (
        <Fragment key={word}>
          {wordIndex > 0 ? " " : null}
          <span className="podcast-feature-title-word" aria-hidden="true">
            {Array.from(word, (letter, letterIndex) => (
              <span
                key={letterIndex}
                className="podcast-feature-title-letter"
                style={{ "--letter-index": podcastTitle.indexOf(word) + letterIndex } as CSSProperties}
              >
                {letter}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </h1>
  );
}
