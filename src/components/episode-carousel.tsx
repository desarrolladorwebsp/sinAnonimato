"use client";

import { ArrowsLeftRight, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { type TouchEvent, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { Episode } from "@/lib/episode";
import { EpisodeCard } from "./episode-cards";

const advanceMs = 2000;
const swipeDistance = 44;
const slideTransition = { duration: 0.34, ease: [0.22, 1, 0.36, 1] as const };

function subscribeToViewport(onResize: () => void) {
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);
}

function episodesPerView() {
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

function subscribeToVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

export function EpisodeCarousel({
  episodes,
  autoAdvance = false,
}: { episodes: Episode[]; autoAdvance?: boolean }) {
  const perView = useSyncExternalStore(subscribeToViewport, episodesPerView, () => 1);
  const tabVisible = useSyncExternalStore(subscribeToVisibility, () => !document.hidden, () => false);
  const carousel = useRef<HTMLDivElement>(null);
  const inView = useInView(carousel, { amount: 0.35 });
  const reducedMotion = useReducedMotion();
  const id = useId();
  const [{ index, direction }, setPosition] = useState<{ index: number; direction: -1 | 0 | 1 }>({ index: 0, direction: 0 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const count = episodes.length;
  const canMove = count > perView;
  const canSwipe = canMove && perView === 1;
  const swipeHint = `${id}-swipe`;
  const rotating = autoAdvance && canMove && !reducedMotion && inView && tabVisible && !hovered && !focused && !touching;

  const step = useCallback((offset: -1 | 1) => {
    if (!canMove) return;
    setPosition(current => ({ index: (current.index + offset + count) % count, direction: offset }));
  }, [canMove, count]);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => step(1), advanceMs);
    return () => window.clearTimeout(timer);
  }, [index, rotating, step]);

  function startSwipe(event: TouchEvent<HTMLUListElement>) {
    const touch = event.touches[0];
    touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    setTouching(true);
  }

  function cancelSwipe() {
    touchStart.current = null;
    setTouching(false);
  }

  function finishSwipe(event: TouchEvent<HTMLUListElement>) {
    const start = touchStart.current;
    const end = event.changedTouches[0];
    cancelSwipe();
    if (!start || !end || !event.cancelable) return;

    const distanceX = end.clientX - start.x;
    const distanceY = end.clientY - start.y;
    if (Math.abs(distanceX) < Math.max(swipeDistance, Math.abs(distanceY) * 1.25)) return;

    event.preventDefault();
    step(distanceX < 0 ? 1 : -1);
  }

  if (!count) return null;

  const visible = canMove
    ? Array.from({ length: perView }, (_, offset) => episodes[(index + offset) % count])
    : episodes;

  return (
    <div
      ref={carousel}
      className="podcast-carousel"
      data-navigation={canMove}
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={event => setFocused(event.target.matches("a, :focus-visible"))}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    >
      {canMove && (
        <button
          type="button"
          className="podcast-carousel-arrow podcast-carousel-previous"
          aria-controls={id}
          aria-label="Capítulo anterior"
          onClick={() => step(-1)}
        >
          <CaretLeft size={20} aria-hidden="true" />
        </button>
      )}
      <ul
        id={id}
        className="podcast-grid"
        aria-label="Capítulos disponibles"
        aria-describedby={canSwipe ? swipeHint : undefined}
        tabIndex={canSwipe ? 0 : undefined}
        onTouchStart={canSwipe ? startSwipe : undefined}
        onTouchEnd={canSwipe ? finishSwipe : undefined}
        onTouchCancel={canSwipe ? cancelSwipe : undefined}
        onKeyDown={canSwipe ? event => {
          if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          step(event.key === "ArrowRight" ? 1 : -1);
        } : undefined}
      >
        {visible.map(episode => (
          <motion.li
            key={episode.id}
            layout={reducedMotion ? false : "position"}
            initial={reducedMotion || !direction ? false : { x: `${direction * 100}%`, opacity: 0 }}
            animate={{ x: "0%", opacity: 1 }}
            transition={slideTransition}
          >
            <EpisodeCard episode={episode} />
          </motion.li>
        ))}
      </ul>
      {canSwipe && (
        <p id={swipeHint} className="podcast-carousel-swipe-hint">
          <ArrowsLeftRight size={16} aria-hidden="true" /> Desliza para ver más
        </p>
      )}
      {canMove && (
        <button
          type="button"
          className="podcast-carousel-arrow podcast-carousel-next"
          aria-controls={id}
          aria-label="Capítulo siguiente"
          onClick={() => step(1)}
        >
          <CaretRight size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
