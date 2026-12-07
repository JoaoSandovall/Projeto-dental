import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { serif, globalData } from "../../data/content";

const STAR_PATH =
  "M12 2.5l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.39 6.16 20.46l1.11-6.5-4.72-4.6 6.53-.95L12 2.5z";
const STAR_OFFSETS = [0, 23, 46, 69, 92];

const StarRow = memo(function StarRow({ count, height = 13 }: { count: number; height?: number }) {
  const width = Math.round((116 / 24) * height);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 116 24"
      role="img"
      aria-label={`${count} de 5 estrelas`}
      className="text-[var(--c-accent)] shrink-0"
    >
      {STAR_OFFSETS.map((x, i) => (
        <path
          key={x}
          transform={`translate(${x}, 0)`}
          d={STAR_PATH}
          fill={i < count ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.6"
        />
      ))}
    </svg>
  );
});

const ArrowUpRight = (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
  >
    <path d="M7 17L17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

export const Reviews = memo(function Reviews() {
  const { reviews } = globalData;
  const items = reviews.list;
  const total = items.length;
  const canLoop = total >= 3;
  const loopMode = total >= 7 ? "dual" : total >= 3 ? "single" : undefined;
  const isAllReviewsPlaceholder = !reviews.allReviewsUrl || reviews.allReviewsUrl === "#";

  const trackRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<HTMLElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const prevBtnRef = useRef<HTMLButtonElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  const [finiteEdge, setFiniteEdge] = useState<"start" | "end" | "mid">("start");

  // Controle via refs: zero re-renders durante rolagem ou troca de slide
  const activeIndexRef = useRef(0);
  const lastSettledRef = useRef(0);
  const pendingTargetRef = useRef<number | null>(null);
  const scrollStartPosRef = useRef<number | null>(null);
  const queuedStepRef = useRef<-1 | 1 | null>(null);
  const hasUserInteractedRef = useRef(false);
  const isCompensatingRef = useRef(false);
  const overflowUnlockRafRef = useRef<number | null>(null);

  const getSlides = () => {
    const track = trackRef.current;
    return track ? (Array.from(track.children) as HTMLElement[]) : [];
  };

  const getCenterDelta = (track: HTMLElement, slide: HTMLElement) => {
    const trackRect = track.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();
    return slideRect.left + slideRect.width / 2 - (trackRect.left + trackRect.width / 2);
  };

  const getNearestDomIndex = (track: HTMLElement, slides: HTMLElement[]) => {
    if (!slides.length) return 0;
    const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
    let nearest = 0;
    let minDistance = Number.POSITIVE_INFINITY;
    for (let i = 0; i < slides.length; i++) {
      const rect = slides[i].getBoundingClientRect();
      const dist = Math.abs(rect.left + rect.width / 2 - trackCenter);
      if (dist < minDistance) {
        minDistance = dist;
        nearest = i;
      }
    }
    return nearest;
  };

  // Atualização O(1) direto no DOM (evita reconciliar 10 cards a cada swipe)
  const syncActiveVisuals = (nextIndex: number) => {
    const prevIndex = activeIndexRef.current;
    if (prevIndex === nextIndex) return;
    activeIndexRef.current = nextIndex;

    const slides = trackRef.current?.children;
    if (slides) {
      slides[prevIndex]?.removeAttribute("data-active");
      slides[nextIndex]?.setAttribute("data-active", "true");
    }

    const markers = markersRef.current?.children;
    if (markers) {
      markers[prevIndex]?.removeAttribute("aria-current");
      markers[nextIndex]?.setAttribute("aria-current", "true");
    }

    if (!canLoop) {
      setFiniteEdge(nextIndex === 0 ? "start" : nextIndex === total - 1 ? "end" : "mid");
    }
  };

  const clearOverflowUnlock = () => {
    if (overflowUnlockRafRef.current !== null) {
      cancelAnimationFrame(overflowUnlockRafRef.current);
      overflowUnlockRafRef.current = null;
    }
  };

  const withInstantCompensation = (
    track: HTMLElement,
    anchorSlide: HTMLElement,
    mutate: () => void,
    lockOverflow: boolean
  ) => {
    const beforeLeft = anchorSlide.getBoundingClientRect().left;
    isCompensatingRef.current = true;

    const prevSnap = track.style.scrollSnapType;
    const prevBehavior = track.style.scrollBehavior;
    track.style.scrollSnapType = "none";
    track.style.scrollBehavior = "auto";

    if (lockOverflow) {
      clearOverflowUnlock();
      track.style.overflowX = "hidden";
    } else {
      clearOverflowUnlock();
      track.style.overflowX = "";
    }

    mutate();

    const diff = anchorSlide.getBoundingClientRect().left - beforeLeft;
    if (Math.abs(diff) > 0.5) {
      track.scrollLeft += diff;
    }

    track.style.scrollSnapType = prevSnap;
    track.style.scrollBehavior = prevBehavior;

    if (lockOverflow) {
      overflowUnlockRafRef.current = requestAnimationFrame(() => {
        overflowUnlockRafRef.current = requestAnimationFrame(() => {
          if (trackRef.current) trackRef.current.style.overflowX = "";
          overflowUnlockRafRef.current = null;
        });
      });
    }

    requestAnimationFrame(() => {
      isCompensatingRef.current = false;
    });
  };

  const parkAt = (track: HTMLElement, slides: HTMLElement[], index: number, lockOverflow: boolean) => {
    if (!canLoop || !slides[index]) return;
    if (track.style.getPropertyValue("--current").trim() === String(index)) return;
    withInstantCompensation(
      track,
      slides[index],
      () => track.style.setProperty("--current", String(index)),
      lockOverflow
    );
  };

  const handleSettleRef = useRef<() => void>(() => {});

  const scrollToSlide = (track: HTMLElement, targetSlide: HTMLElement, targetDomIndex: number) => {
    clearOverflowUnlock();
    track.style.overflowX = "";

    const delta = getCenterDelta(track, targetSlide);
    hasUserInteractedRef.current = true;
    syncActiveVisuals(targetDomIndex);

    if (Math.abs(delta) < 1) {
      pendingTargetRef.current = null;
      scrollStartPosRef.current = null;
      handleSettleRef.current();
      return;
    }

    pendingTargetRef.current = targetDomIndex;
    scrollStartPosRef.current = track.scrollLeft;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: delta, behavior: reduced ? "auto" : "smooth" });

    if (reduced) {
      requestAnimationFrame(() => handleSettleRef.current());
    }
  };

  const goStep = (direction: -1 | 1) => {
    const track = trackRef.current;
    const slides = getSlides();
    if (!track || !slides.length) return;

    const baseDomIndex = pendingTargetRef.current ?? getNearestDomIndex(track, slides);
    const visualSlides = [...slides].sort(
      (a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left
    );
    const nextVisualIdx = visualSlides.indexOf(slides[baseDomIndex]) + direction;

    if (nextVisualIdx < 0 || nextVisualIdx >= visualSlides.length) {
      if (canLoop) queuedStepRef.current = direction;
      return;
    }

    const targetSlide = visualSlides[nextVisualIdx];
    const targetDomIndex = slides.indexOf(targetSlide);
    if (targetDomIndex !== -1) {
      scrollToSlide(track, targetSlide, targetDomIndex);
    }
  };

  const goToMarker = (targetDomIndex: number) => {
    const track = trackRef.current;
    const slides = getSlides();
    if (!track || !slides[targetDomIndex]) return;

    const currentDomIndex = pendingTargetRef.current ?? getNearestDomIndex(track, slides);
    if (targetDomIndex === currentDomIndex && pendingTargetRef.current === null) return;

    queuedStepRef.current = null;
    if (canLoop && track.style.getPropertyValue("--current")) {
      const anchor = slides[getNearestDomIndex(track, slides)];
      withInstantCompensation(track, anchor, () => track.style.removeProperty("--current"), false);
    }

    scrollToSlide(track, slides[targetDomIndex], targetDomIndex);
  };

  handleSettleRef.current = () => {
    const track = trackRef.current;
    const slides = getSlides();
    if (!track || !slides.length) return;

    if (
      pendingTargetRef.current !== null &&
      scrollStartPosRef.current !== null &&
      Math.abs(track.scrollLeft - scrollStartPosRef.current) < 1 &&
      Math.abs(getCenterDelta(track, slides[pendingTargetRef.current])) > 2
    ) {
      return;
    }

    pendingTargetRef.current = null;
    scrollStartPosRef.current = null;

    const settledIndex = getNearestDomIndex(track, slides);
    syncActiveVisuals(settledIndex);

    const pendingStep = queuedStepRef.current;
    if (canLoop) {
      parkAt(track, slides, settledIndex, pendingStep === null);
    } else if (settledIndex === 0 && document.activeElement === prevBtnRef.current) {
      nextBtnRef.current?.focus();
    } else if (settledIndex === total - 1 && document.activeElement === nextBtnRef.current) {
      prevBtnRef.current?.focus();
    }

    if (hasUserInteractedRef.current && settledIndex !== lastSettledRef.current) {
      if (statusRef.current) {
        statusRef.current.textContent = `Avaliação de ${items[settledIndex].author}`;
      }
    }
    lastSettledRef.current = settledIndex;

    if (pendingStep !== null) {
      queuedStepRef.current = null;
      goStep(pendingStep);
    }
  };

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || !total) return;

    if (typeof CSS !== "undefined" && typeof CSS.supports === "function" && !CSS.supports("order: sibling-count()")) {
      track.style.setProperty("--children-count", String(total));
    }

    const slides = getSlides();
    if (!slides.length) return;

    isCompensatingRef.current = true;
    const prevSnap = track.style.scrollSnapType;
    const prevBehavior = track.style.scrollBehavior;
    track.style.scrollSnapType = "none";
    track.style.scrollBehavior = "auto";

    if (canLoop) track.style.setProperty("--current", "0");

    const delta = getCenterDelta(track, slides[0]);
    if (Math.abs(delta) > 0.5) track.scrollLeft += delta;

    track.style.scrollSnapType = prevSnap;
    track.style.scrollBehavior = prevBehavior;

    const rafId = requestAnimationFrame(() => {
      isCompensatingRef.current = false;
    });

    return () => {
      cancelAnimationFrame(rafId);
      clearOverflowUnlock();
    };
  }, [total, canLoop]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const supportsScrollEnd = "onscrollend" in window;
    let scrollRaf: number | null = null;
    let settleTimer: number | null = null;

    const onScroll = () => {
      if (isCompensatingRef.current) return;

      if (pendingTargetRef.current === null) {
        hasUserInteractedRef.current = true;
        if (scrollRaf === null) {
          scrollRaf = requestAnimationFrame(() => {
            scrollRaf = null;
            if (pendingTargetRef.current !== null || isCompensatingRef.current) return;
            syncActiveVisuals(getNearestDomIndex(track, getSlides()));
          });
        }
      }

      if (!supportsScrollEnd) {
        if (settleTimer !== null) window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => {
          settleTimer = null;
          handleSettleRef.current();
        }, 140);
      }
    };

    const onScrollEnd = () => {
      if (!isCompensatingRef.current) handleSettleRef.current();
    };

    let lastWidth = track.clientWidth;
    const resizeObserver = new ResizeObserver(() => {
      const nextWidth = track.clientWidth;
      if (nextWidth === lastWidth || pendingTargetRef.current !== null) return;
      lastWidth = nextWidth;

      const currentSlide = getSlides()[activeIndexRef.current];
      if (!currentSlide) return;

      isCompensatingRef.current = true;
      const prevSnap = track.style.scrollSnapType;
      const prevBehavior = track.style.scrollBehavior;
      track.style.scrollSnapType = "none";
      track.style.scrollBehavior = "auto";
      track.scrollLeft += getCenterDelta(track, currentSlide);
      track.style.scrollSnapType = prevSnap;
      track.style.scrollBehavior = prevBehavior;
      requestAnimationFrame(() => {
        isCompensatingRef.current = false;
      });
    });

    track.addEventListener("scroll", onScroll, { passive: true });
    if (supportsScrollEnd) track.addEventListener("scrollend", onScrollEnd);
    resizeObserver.observe(track);

    return () => {
      track.removeEventListener("scroll", onScroll);
      if (supportsScrollEnd) track.removeEventListener("scrollend", onScrollEnd);
      resizeObserver.disconnect();
      if (scrollRaf !== null) cancelAnimationFrame(scrollRaf);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      clearOverflowUnlock();
    };
  }, [total, canLoop]);

  const isPrevDisabled = !canLoop && finiteEdge === "start";
  const isNextDisabled = !canLoop && finiteEdge === "end";

  return (
    <section
      id="depoimentos"
      aria-roledescription="carousel"
      aria-label="Avaliações de pacientes no Google"
      className="relative w-full bg-[var(--c-bg)] scroll-mt-20 sm:scroll-mt-24 xl:scroll-mt-28 py-14 sm:py-24 md:py-32 border-t border-[rgba(var(--c-primary-rgb),0.06)] overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20">
        {/* Cabeçalho centralizado e minimalista */}
        <div className="reveal max-w-2xl mx-auto text-center mb-8 sm:mb-14">
          <h2
            style={serif}
            className="text-[clamp(2.1rem,1.3rem+2.8vw,3.75rem)] leading-[1.06] font-normal text-[var(--c-text-main)] tracking-[-0.028em]"
          >
            {reviews.title}
          </h2>

          <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-[0.875rem] text-[var(--c-text-muted)]">
            <StarRow count={5} height={14} />
            <span className="font-medium text-[var(--c-text-main)] tabular-nums">
              {reviews.summaryScore}
            </span>
            <span>{reviews.summaryLabel}</span>
            <span aria-hidden="true" className="text-[rgba(var(--c-primary-rgb),0.28)]">
              ·
            </span>
            <a
              href={reviews.allReviewsUrl}
              target={isAllReviewsPlaceholder ? undefined : "_blank"}
              rel={isAllReviewsPlaceholder ? undefined : "noopener noreferrer"}
              onClick={isAllReviewsPlaceholder ? (e) => e.preventDefault() : undefined}
              className="group inline-flex items-center gap-1 text-[var(--c-text-main)] hover:text-[var(--c-accent-hover)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c-primary)]"
            >
              <span className="border-b border-[rgba(var(--c-primary-rgb),0.25)] group-hover:border-[var(--c-accent-hover)] transition-colors duration-200">
                {reviews.allReviewsLabel}
              </span>
              {ArrowUpRight}
            </a>
          </div>
        </div>
      </div>

      {/* Carrossel */}
      <div className="reveal max-w-[1440px] mx-auto md:px-10 lg:px-12 xl:px-20">
        <div className="relative">
          <div
            ref={trackRef}
            data-loop-mode={loopMode}
            tabIndex={0}
            role="group"
            aria-label="Lista de avaliações"
            className="reviews-carousel-track reviews-carousel-mask gap-3.5 sm:gap-5 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c-primary)] rounded-xl"
          >
            {items.map((review, index) => {
              const isPlaceholder = !review.url || review.url === "#";
              return (
                <div
                  key={`${review.author}-${index}`}
                  data-active={activeIndexRef.current === index ? "true" : undefined}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} de ${total}`}
                  className="reviews-carousel-slide"
                >
                  <a
                    href={review.url}
                    target={isPlaceholder ? undefined : "_blank"}
                    rel={isPlaceholder ? undefined : "noopener noreferrer"}
                    onClick={isPlaceholder ? (e) => e.preventDefault() : undefined}
                    aria-label={`Avaliação de ${review.author} no Google — ${reviews.itemLinkLabel}`}
                    className="reviews-card group h-full flex flex-col justify-between gap-6 sm:gap-7 p-6 sm:p-8 rounded-xl border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)]"
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between gap-3">
                        <StarRow count={review.rating} />
                        <span className="text-[0.78rem] text-[var(--c-text-muted)] shrink-0">
                          {review.date}
                        </span>
                      </div>

                      <p className="text-[0.95rem] sm:text-[0.98rem] text-[var(--c-text-main)] leading-[1.68] sm:leading-[1.7] font-normal">
                        {review.text}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="min-w-0 text-[0.9rem] font-medium text-[var(--c-text-main)]">
                        {review.author}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[0.78rem] text-[var(--c-text-muted)] group-hover:text-[var(--c-text-main)] transition-colors duration-200 shrink-0">
                        <span>Google</span>
                        {ArrowUpRight}
                      </span>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>

          <div className="hidden lg:flex lg:absolute lg:-inset-x-5 xl:-inset-x-6 lg:top-1/2 lg:-translate-y-1/2 lg:z-20 lg:justify-between lg:pointer-events-none">
            <button
              ref={prevBtnRef}
              type="button"
              disabled={isPrevDisabled}
              onClick={() => goStep(-1)}
              aria-label="Avaliação anterior"
              style={{ touchAction: "manipulation" }}
              className="pointer-events-auto inline-flex items-center justify-center w-11 h-11 rounded-full bg-white text-[var(--c-primary)] border border-[rgba(var(--c-primary-rgb),0.45)] transition-colors duration-200 hover:bg-[var(--c-primary)] hover:text-white hover:border-[var(--c-primary)] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <button
              ref={nextBtnRef}
              type="button"
              disabled={isNextDisabled}
              onClick={() => goStep(1)}
              aria-label="Próxima avaliação"
              style={{ touchAction: "manipulation" }}
              className="pointer-events-auto inline-flex items-center justify-center w-11 h-11 rounded-full bg-white text-[var(--c-primary)] border border-[rgba(var(--c-primary-rgb),0.45)] transition-colors duration-200 hover:bg-[var(--c-primary)] hover:text-white hover:border-[var(--c-primary)] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>

        <p ref={statusRef} className="sr-only" role="status" aria-live="polite" />

        {/* Marcadores minimalistas + setas integradas abaixo no mobile/tablet (sem numeração) */}
        <div className="mt-6 sm:mt-8 flex flex-col items-center gap-3 px-5">
          <nav
            ref={markersRef}
            aria-label="Escolher avaliação"
            className="flex items-center justify-center gap-0.5 sm:gap-1 flex-wrap"
          >
            {items.map((review, index) => (
              <button
                key={`${review.author}-marker-${index}`}
                type="button"
                aria-current={activeIndexRef.current === index ? "true" : undefined}
                aria-label={`Ver avaliação de ${review.author}`}
                onClick={() => goToMarker(index)}
                style={{ touchAction: "manipulation" }}
                className="reviews-marker-btn inline-flex items-center justify-center min-w-[24px] min-h-[24px] p-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--c-primary)]"
              >
                <span aria-hidden="true" className="reviews-marker-dot" />
              </button>
            ))}
          </nav>

          <div className="flex lg:hidden items-center justify-center gap-3">
            <button
              type="button"
              disabled={isPrevDisabled}
              onClick={() => goStep(-1)}
              aria-label="Avaliação anterior"
              style={{ touchAction: "manipulation" }}
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white text-[var(--c-primary)] border border-[rgba(var(--c-primary-rgb),0.36)] active:scale-95 transition-[color,background-color,border-color,transform] duration-200 hover:bg-[var(--c-primary)] hover:text-white hover:border-[var(--c-primary)] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              disabled={isNextDisabled}
              onClick={() => goStep(1)}
              aria-label="Próxima avaliação"
              style={{ touchAction: "manipulation" }}
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white text-[var(--c-primary)] border border-[rgba(var(--c-primary-rgb),0.36)] active:scale-95 transition-[color,background-color,border-color,transform] duration-200 hover:bg-[var(--c-primary)] hover:text-white hover:border-[var(--c-primary)] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
});
