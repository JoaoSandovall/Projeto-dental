import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { serif, globalData } from "../../data/content";

function StarRow({ count, size = 14 }: { count: number; size?: number }) {
  return (
    <div
      className="flex items-center gap-0.5 text-[var(--c-accent)]"
      role="img"
      aria-label={`${count} de 5 estrelas`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={i < count ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M12 2.5l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.39 6.16 20.46l1.11-6.5-4.72-4.6 6.53-.95L12 2.5z" />
        </svg>
      ))}
    </div>
  );
}

export function Reviews() {
  const { reviews } = globalData;
  const items = reviews.list;
  const total = items.length;
  const canLoop = total >= 3;
  const loopMode = total >= 7 ? "dual" : total >= 3 ? "single" : undefined;
  const isAllReviewsPlaceholder = !reviews.allReviewsUrl || reviews.allReviewsUrl === "#";

  const trackRef = useRef<HTMLDivElement>(null);
  const prevBtnRef = useRef<HTMLButtonElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");

  // Refs mutáveis para sincronização sem re-renders extras durante a rolagem
  const activeIndexRef = useRef(0);
  const lastSettledRef = useRef(0);
  const pendingTargetRef = useRef<number | null>(null);
  const scrollStartPosRef = useRef<number | null>(null);
  const queuedStepRef = useRef<-1 | 1 | null>(null);
  const hasUserInteractedRef = useRef(false);
  const isCompensatingRef = useRef(false);
  const overflowUnlockRafRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const getSlides = () => {
    const track = trackRef.current;
    if (!track) return [] as HTMLElement[];
    return Array.from(track.children) as HTMLElement[];
  };

  const getVisualSlides = () => {
    return getSlides().sort(
      (a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left
    );
  };

  const getCenterDelta = (slide: HTMLElement) => {
    const track = trackRef.current;
    if (!track) return 0;
    const trackRect = track.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();
    return slideRect.left + slideRect.width / 2 - (trackRect.left + trackRect.width / 2);
  };

  const getNearestDomIndex = () => {
    const slides = getSlides();
    if (!slides.length) return 0;
    let nearest = 0;
    let minDistance = Number.POSITIVE_INFINITY;
    for (let i = 0; i < slides.length; i++) {
      const dist = Math.abs(getCenterDelta(slides[i]));
      if (dist < minDistance) {
        minDistance = dist;
        nearest = i;
      }
    }
    return nearest;
  };

  const updateActiveIndex = (nextIndex: number) => {
    if (activeIndexRef.current !== nextIndex) {
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
    }
  };

  const clearOverflowUnlock = () => {
    if (overflowUnlockRafRef.current !== null) {
      cancelAnimationFrame(overflowUnlockRafRef.current);
      overflowUnlockRafRef.current = null;
    }
  };

  const parkAt = (index: number, lockOverflow: boolean) => {
    const track = trackRef.current;
    const slides = getSlides();
    if (!track || !canLoop || !slides[index]) return;

    const currentProp = track.style.getPropertyValue("--current").trim();
    if (currentProp === String(index)) return;

    const anchorSlide = slides[index];
    const beforeLeft = anchorSlide.getBoundingClientRect().left;

    isCompensatingRef.current = true;
    const prevSnap = track.style.scrollSnapType;
    const prevBehavior = track.style.scrollBehavior;

    track.style.scrollSnapType = "none";
    track.style.scrollBehavior = "auto";
    if (lockOverflow) {
      clearOverflowUnlock();
      track.style.overflowX = "hidden";
    }

    track.style.setProperty("--current", String(index));

    const afterLeft = anchorSlide.getBoundingClientRect().left;
    const diff = afterLeft - beforeLeft;
    if (Math.abs(diff) > 0.5) {
      track.scrollLeft += diff;
    }

    track.style.scrollSnapType = prevSnap;
    track.style.scrollBehavior = prevBehavior;

    if (lockOverflow) {
      // Aguarda 2 frames antes de liberar overflow-x (evita flicker no Safari iOS)
      overflowUnlockRafRef.current = requestAnimationFrame(() => {
        overflowUnlockRafRef.current = requestAnimationFrame(() => {
          if (trackRef.current) {
            trackRef.current.style.overflowX = "";
          }
          overflowUnlockRafRef.current = null;
        });
      });
    }

    requestAnimationFrame(() => {
      isCompensatingRef.current = false;
    });
  };

  const releaseParkingForMarkerTrip = () => {
    const track = trackRef.current;
    const slides = getSlides();
    if (!track || !canLoop || !slides.length) return;
    if (!track.style.getPropertyValue("--current")) return;

    const anchorIndex = getNearestDomIndex();
    const anchorSlide = slides[anchorIndex];
    const beforeLeft = anchorSlide.getBoundingClientRect().left;

    isCompensatingRef.current = true;
    clearOverflowUnlock();
    track.style.overflowX = "";

    const prevSnap = track.style.scrollSnapType;
    const prevBehavior = track.style.scrollBehavior;
    track.style.scrollSnapType = "none";
    track.style.scrollBehavior = "auto";

    track.style.removeProperty("--current");

    const afterLeft = anchorSlide.getBoundingClientRect().left;
    const diff = afterLeft - beforeLeft;
    if (Math.abs(diff) > 0.5) {
      track.scrollLeft += diff;
    }

    track.style.scrollSnapType = prevSnap;
    track.style.scrollBehavior = prevBehavior;

    requestAnimationFrame(() => {
      isCompensatingRef.current = false;
    });
  };

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scrollToSlideElement = (targetSlide: HTMLElement, targetDomIndex: number) => {
    const track = trackRef.current;
    if (!track) return;

    clearOverflowUnlock();
    track.style.overflowX = "";

    const delta = getCenterDelta(targetSlide);
    hasUserInteractedRef.current = true;
    updateActiveIndex(targetDomIndex);

    if (Math.abs(delta) < 1) {
      pendingTargetRef.current = null;
      scrollStartPosRef.current = null;
      handleSettle();
      return;
    }

    pendingTargetRef.current = targetDomIndex;
    scrollStartPosRef.current = track.scrollLeft;

    const reduced = prefersReducedMotion();
    track.scrollBy({
      left: delta,
      behavior: reduced ? "auto" : "smooth",
    });

    if (reduced) {
      requestAnimationFrame(() => handleSettle());
    }
  };

  const goStep = (direction: -1 | 1) => {
    const slides = getSlides();
    if (!slides.length) return;

    const baseDomIndex =
      pendingTargetRef.current !== null ? pendingTargetRef.current : getNearestDomIndex();
    const baseSlide = slides[baseDomIndex];
    const visualSlides = getVisualSlides();
    const visualIdx = visualSlides.indexOf(baseSlide);
    const nextVisualIdx = visualIdx + direction;

    if (nextVisualIdx < 0 || nextVisualIdx >= visualSlides.length) {
      if (canLoop) {
        // Durante viagem em ordem de DOM (clique em marcador) ou múltiplos cliques rápidos na borda,
        // aguarda o settle re-estacionar a extremidade e repete o passo.
        queuedStepRef.current = direction;
      }
      return;
    }

    const targetSlide = visualSlides[nextVisualIdx];
    const targetDomIndex = slides.indexOf(targetSlide);
    if (targetDomIndex === -1) return;

    scrollToSlideElement(targetSlide, targetDomIndex);
  };

  const goToMarker = (targetDomIndex: number) => {
    const slides = getSlides();
    if (!slides[targetDomIndex]) return;

    const currentDomIndex =
      pendingTargetRef.current !== null ? pendingTargetRef.current : getNearestDomIndex();
    if (targetDomIndex === currentDomIndex && pendingTargetRef.current === null) return;

    queuedStepRef.current = null;
    if (canLoop) {
      // Marcadores navegam sempre na ordem original da sequência
      releaseParkingForMarkerTrip();
    }

    scrollToSlideElement(slides[targetDomIndex], targetDomIndex);
  };

  const handleSettle = () => {
    const track = trackRef.current;
    const slides = getSlides();
    if (!track || !slides.length) return;

    // Ignora settle atrasado ainda na posição exata de início de um scroll recém-solicitado
    if (
      pendingTargetRef.current !== null &&
      scrollStartPosRef.current !== null &&
      Math.abs(track.scrollLeft - scrollStartPosRef.current) < 1 &&
      Math.abs(getCenterDelta(slides[pendingTargetRef.current])) > 2
    ) {
      return;
    }

    pendingTargetRef.current = null;
    scrollStartPosRef.current = null;

    const settledIndex = getNearestDomIndex();
    updateActiveIndex(settledIndex);

    const pendingStep = queuedStepRef.current;
    if (canLoop) {
      // Se há passo na fila, pula o lock de overflow para não bloquear o scroll seguinte no Safari
      parkAt(settledIndex, pendingStep === null);
    }

    // Modo finito (< 3 slides): redireciona foco se o botão focado ficou desabilitado
    if (!canLoop) {
      if (settledIndex === 0 && document.activeElement === prevBtnRef.current) {
        nextBtnRef.current?.focus();
      } else if (settledIndex === total - 1 && document.activeElement === nextBtnRef.current) {
        prevBtnRef.current?.focus();
      }
    }

    if (hasUserInteractedRef.current && settledIndex !== lastSettledRef.current) {
      setAnnouncement(
        `Avaliação ${settledIndex + 1} de ${total}: ${items[settledIndex].author}`
      );
    }
    lastSettledRef.current = settledIndex;

    if (pendingStep !== null) {
      queuedStepRef.current = null;
      goStep(pendingStep);
    }
  };

  // Inicialização síncrona antes do primeiro paint: centraliza o primeiro slide e estaciona a extremidade
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || !total) return;

    if (
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      !CSS.supports("order: sibling-count()")
    ) {
      track.style.setProperty("--children-count", String(total));
    }

    const slides = getSlides();
    if (!slides.length) return;

    isCompensatingRef.current = true;
    const prevSnap = track.style.scrollSnapType;
    const prevBehavior = track.style.scrollBehavior;
    track.style.scrollSnapType = "none";
    track.style.scrollBehavior = "auto";

    if (canLoop) {
      track.style.setProperty("--current", "0");
    }

    const delta = getCenterDelta(slides[0]);
    if (Math.abs(delta) > 0.5) {
      track.scrollLeft += delta;
    }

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

  // Listeners de scroll, scrollend (com fallback debounced) e resize
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const supportsScrollEnd = "onscrollend" in window;

    const onScroll = () => {
      if (isCompensatingRef.current) return;

      if (pendingTargetRef.current === null) {
        hasUserInteractedRef.current = true;
        if (scrollRafRef.current === null) {
          scrollRafRef.current = requestAnimationFrame(() => {
            scrollRafRef.current = null;
            if (pendingTargetRef.current !== null || isCompensatingRef.current) return;
            updateActiveIndex(getNearestDomIndex());
          });
        }
      }

      if (!supportsScrollEnd) {
        if (settleTimerRef.current !== null) {
          window.clearTimeout(settleTimerRef.current);
        }
        settleTimerRef.current = window.setTimeout(() => {
          settleTimerRef.current = null;
          handleSettle();
        }, 140);
      }
    };

    const onScrollEnd = () => {
      if (isCompensatingRef.current) return;
      handleSettle();
    };

    let lastWidth = track.clientWidth;
    const resizeObserver = new ResizeObserver(() => {
      const nextWidth = track.clientWidth;
      if (nextWidth === lastWidth || pendingTargetRef.current !== null) return;
      lastWidth = nextWidth;

      const slides = getSlides();
      const currentSlide = slides[activeIndexRef.current];
      if (!currentSlide) return;

      isCompensatingRef.current = true;
      const prevSnap = track.style.scrollSnapType;
      const prevBehavior = track.style.scrollBehavior;
      track.style.scrollSnapType = "none";
      track.style.scrollBehavior = "auto";
      track.scrollLeft += getCenterDelta(currentSlide);
      track.style.scrollSnapType = prevSnap;
      track.style.scrollBehavior = prevBehavior;
      requestAnimationFrame(() => {
        isCompensatingRef.current = false;
      });
    });

    track.addEventListener("scroll", onScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener("scrollend", onScrollEnd);
    }
    resizeObserver.observe(track);

    return () => {
      track.removeEventListener("scroll", onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener("scrollend", onScrollEnd);
      }
      resizeObserver.disconnect();
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      clearOverflowUnlock();
    };
  }, [total, canLoop]);

  const isPrevDisabled = !canLoop && activeIndex === 0;
  const isNextDisabled = !canLoop && activeIndex === total - 1;

  return (
    <section
      id="depoimentos"
      aria-roledescription="carousel"
      aria-label="Avaliações de pacientes no Google"
      className="relative w-full bg-[var(--c-bg)] scroll-mt-20 sm:scroll-mt-24 xl:scroll-mt-28 py-16 sm:py-24 md:py-32 border-t border-[rgba(var(--c-primary-rgb),0.06)] overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20">
        {/* Cabeçalho editorial centralizado + resumo do Google */}
        <div className="reveal max-w-2xl mx-auto text-center mb-10 sm:mb-12 md:mb-16">
          <h2
            style={serif}
            className="text-[clamp(2.1rem,1.3rem+2.8vw,3.85rem)] leading-[1.06] font-normal text-[var(--c-text-main)] tracking-[-0.028em]"
          >
            {reviews.title}
          </h2>

          <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <div className="inline-flex items-center gap-2.5">
              <StarRow count={5} size={15} />
              <span
                style={serif}
                className="text-[1.15rem] leading-none font-normal text-[var(--c-text-main)] tabular-nums"
              >
                {reviews.summaryScore}
              </span>
              <span className="text-[0.875rem] text-[var(--c-text-muted)] font-normal">
                {reviews.summaryLabel}
              </span>
            </div>

            <span
              aria-hidden="true"
              className="hidden sm:inline-block w-px h-3.5 bg-[rgba(var(--c-primary-rgb),0.18)] mx-1"
            />

            <a
              href={reviews.allReviewsUrl}
              target={isAllReviewsPlaceholder ? undefined : "_blank"}
              rel={isAllReviewsPlaceholder ? undefined : "noopener noreferrer"}
              onClick={isAllReviewsPlaceholder ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center gap-1.5 min-h-[36px] text-[0.875rem] font-medium text-[var(--c-text-main)] hover:text-[var(--c-accent-hover)] transition-colors duration-300 group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c-primary)]"
            >
              <span className="border-b border-[rgba(var(--c-primary-rgb),0.28)] group-hover:border-[var(--c-accent-hover)] pb-0.5 transition-colors duration-300">
                {reviews.allReviewsLabel}
              </span>
              <svg
                width="13"
                height="13"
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
            </a>
          </div>
        </div>
      </div>

      {/* Área do carrossel: controles antes da trilha na ordem do DOM */}
      <div className="reveal max-w-[1440px] mx-auto md:px-10 lg:px-12 xl:px-20">
        <div className="relative">
          <div className="flex items-center justify-center gap-3 mb-5 lg:mb-0 lg:absolute lg:-inset-x-5 xl:-inset-x-6 lg:top-1/2 lg:-translate-y-1/2 lg:z-20 lg:justify-between lg:pointer-events-none">
            <button
              ref={prevBtnRef}
              type="button"
              disabled={isPrevDisabled}
              onClick={() => goStep(-1)}
              aria-label="Avaliação anterior"
              style={{ touchAction: "manipulation" }}
              className="pointer-events-auto inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/95 text-[var(--c-primary)] border border-[rgba(var(--c-primary-rgb),0.48)] shadow-[0_6px_18px_rgba(28,27,26,0.06)] transition-colors duration-300 hover:bg-[var(--c-primary)] hover:text-white hover:border-[var(--c-primary)] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)]"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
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
              className="pointer-events-auto inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/95 text-[var(--c-primary)] border border-[rgba(var(--c-primary-rgb),0.48)] shadow-[0_6px_18px_rgba(28,27,26,0.06)] transition-colors duration-300 hover:bg-[var(--c-primary)] hover:text-white hover:border-[var(--c-primary)] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)]"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>

          {/* Trilha nativa com scroll-snap horizontal */}
          <div
            ref={trackRef}
            data-loop-mode={loopMode}
            tabIndex={0}
            role="group"
            aria-label="Lista de avaliações"
            className="reviews-carousel-track reviews-carousel-mask gap-4 sm:gap-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c-primary)] rounded-2xl"
          >
            {items.map((review, index) => {
              const isPlaceholder = !review.url || review.url === "#";
              const isActive = activeIndex === index;

              return (
                <div
                  key={`${review.author}-${index}`}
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
                    className={`group h-full flex flex-col justify-between gap-6 sm:gap-7 p-5 sm:p-7 md:p-8 rounded-2xl border transition-[background-color,border-color,opacity,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)] ${
                      isActive
                        ? "bg-white border-[rgba(var(--c-primary-rgb),0.18)] shadow-[0_18px_40px_-28px_rgba(28,27,26,0.22)] opacity-100"
                        : "bg-[var(--c-bg-alt)]/80 border-[rgba(var(--c-primary-rgb),0.08)] opacity-75 hover:opacity-100 hover:bg-white hover:border-[rgba(var(--c-primary-rgb),0.18)]"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:gap-5">
                      <div className="flex items-center justify-between gap-3">
                        <StarRow count={review.rating} />
                        <span className="text-[0.78rem] sm:text-[0.8rem] text-[var(--c-text-muted)] font-normal shrink-0">
                          {review.date}
                        </span>
                      </div>

                      <p className="text-[0.94rem] sm:text-[0.99rem] text-[var(--c-text-main)] font-normal leading-[1.68]">
                        {review.text}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-4 border-t border-[rgba(var(--c-primary-rgb),0.08)]">
                      <span className="min-w-0 text-[0.9rem] sm:text-[0.92rem] font-medium text-[var(--c-text-main)]">
                        {review.author}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[0.8rem] font-normal text-[var(--c-text-muted)] group-hover:text-[var(--c-text-main)] transition-colors duration-300 shrink-0">
                        <span className="border-b border-transparent group-hover:border-[rgba(var(--c-primary-rgb),0.35)] pb-px transition-colors duration-300">
                          {reviews.itemLinkLabel}
                        </span>
                        <svg
                          width="13"
                          height="13"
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
                      </span>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Região de status acessível (silenciosa no carregamento inicial) */}
        <p className="sr-only" role="status" aria-live="polite">
          {announcement}
        </p>

        {/* Marcadores diretos + contador numérico discreto */}
        <div className="mt-7 sm:mt-9 flex flex-col items-center gap-2.5 px-6">
          <nav
            aria-label="Escolher avaliação"
            className="flex items-center justify-center gap-0.5 sm:gap-1 flex-wrap"
          >
            {items.map((review, index) => {
              const isCurrent = activeIndex === index;
              return (
                <button
                  key={`${review.author}-marker-${index}`}
                  type="button"
                  aria-current={isCurrent ? "true" : undefined}
                  aria-label={`Ir para avaliação ${index + 1} de ${total} — ${review.author}`}
                  onClick={() => goToMarker(index)}
                  style={{ touchAction: "manipulation" }}
                  className="inline-flex items-center justify-center min-w-[24px] min-h-[24px] p-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--c-primary)]"
                >
                  <span
                    aria-hidden="true"
                    className={`block h-2 rounded-full transition-[width,background-color] duration-300 ${
                      isCurrent
                        ? "w-6 bg-[var(--c-primary)]"
                        : "w-2 bg-[#8D8A86] hover:bg-[var(--c-primary)]/70"
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          <span
            aria-hidden="true"
            className="text-[0.78rem] text-[var(--c-text-muted)] tabular-nums tracking-[0.04em]"
          >
            {String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}
