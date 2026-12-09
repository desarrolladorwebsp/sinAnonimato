"use client";

import { useEffect, useRef, useState } from "react";
import { SocialLinks } from "@/components/social-links";
import styles from "./floating-social-links.module.css";

const SCROLL_THRESHOLD = 10;
const TOP_TOLERANCE = 16;

export function FloatingSocialLinks() {
  const rail = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let previousY = Math.max(0, window.scrollY);
    let shown = true;

    function handleScroll() {
      const currentY = Math.max(0, window.scrollY);
      if (currentY > TOP_TOLERANCE && Math.abs(currentY - previousY) < SCROLL_THRESHOLD) return;

      const shouldShow = currentY <= TOP_TOLERANCE ||
        currentY < previousY ||
        Boolean(rail.current?.contains(document.activeElement));

      previousY = currentY;
      if (shouldShow !== shown) {
        shown = shouldShow;
        setVisible(shouldShow);
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      ref={rail}
      aria-label="Redes sociales"
      className={styles.rail}
      data-visible={visible}
      inert={!visible}
    >
      <SocialLinks variant="floating" />
    </nav>
  );
}
