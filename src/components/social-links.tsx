"use client";

import {
  FacebookLogo,
  InstagramLogo,
  TiktokLogo,
  YoutubeLogo,
  type Icon,
} from "@phosphor-icons/react";
import { socials } from "@/content/site";

const icons: Record<(typeof socials)[number]["platform"], Icon> = {
  Instagram: InstagramLogo,
  Facebook: FacebookLogo,
  YouTube: YoutubeLogo,
  TikTok: TiktokLogo,
};

type SocialLinksProps = {
  variant: "header" | "floating" | "cues" | "names";
};

const listStyles: Record<SocialLinksProps["variant"], string | undefined> = {
  header: "flex flex-wrap items-center gap-4",
  floating: undefined,
  cues: "flex flex-wrap items-center gap-4",
  names: "footer-social-grid grid w-full max-w-56 grid-cols-2 items-start gap-x-3 gap-y-4 lg:max-w-none lg:grid-cols-4",
};

export function SocialLinks({ variant }: SocialLinksProps) {
  const iconsOnly = variant === "header" || variant === "floating";

  return (
    <ul className={listStyles[variant]}>
      {socials.map((social) => {
        const Icon = icons[social.platform];
        const label = variant === "cues" ? social.cue : social.platform;
        const external = social.href.startsWith("http");

        return (
          <li key={social.platform}>
            <a
              href={social.href}
              aria-label={variant === "cues" ? `${social.cue} en ${social.platform}` : social.platform}
              className="group flex flex-col items-center gap-2 text-white"
              {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
            >
              <span className={`social-icon social-icon-${variant}`}>
                <Icon size={iconsOnly ? 18 : 23} weight="regular" aria-hidden="true" />
              </span>
              {!iconsOnly && (
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
                  {label}
                </span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
