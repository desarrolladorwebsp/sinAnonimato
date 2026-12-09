"use client";

import { Pause, Play } from "@phosphor-icons/react";
import { useInView } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { sponsorBrands, sponsorImageFolder } from "@/content/sponsors";

export function SponsorBrandStrip({ animated = true }: { animated?: boolean }) {
  const marquee = useRef<HTMLDivElement>(null);
  const inView = useInView(marquee);
  const [paused, setPaused] = useState(false);

  return (
    <section className={animated ? "sponsor-brands" : "sponsor-brands sponsor-brands-showcase"} aria-labelledby="sponsor-brands-title">
      <div className="podcast-wrap sponsor-brands-heading">
        <h2 id="sponsor-brands-title">Marcas que nos acompañan</h2>
        {animated && <button
          className="sponsor-brands-toggle"
          type="button"
          aria-controls="sponsor-brands-marquee"
          aria-label={paused ? "Reanudar movimiento de los logos" : "Pausar movimiento de los logos"}
          onClick={() => setPaused(current => !current)}
        >
          {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
        </button>}
      </div>
      <div
        id={animated ? "sponsor-brands-marquee" : undefined}
        ref={animated ? marquee : undefined}
        className={animated ? "sponsor-brands-marquee" : "podcast-wrap sponsor-brands-marquee"}
        data-playing={animated ? inView : undefined}
        data-paused={animated ? paused : undefined}
      >
        <div className="sponsor-brands-track">
          {(animated ? [0, 1, 2] : [0]).map(copy => (
            <ul key={copy} className="sponsor-brands-list" aria-hidden={copy !== 0 || undefined}>
              {sponsorBrands.map(({ name, logo, href }) => (
                <li key={name}>
                  <a href={href} tabIndex={copy === 0 ? undefined : -1}>
                    <Image src={sponsorImageFolder + logo} alt={name} fill unoptimized sizes="160px" />
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
