import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { serif, globalData } from "../../data/content";
import { useCountUp } from "../../hooks/useCountUp";
import { srcSetFor } from "../../lib/img";
import { Button } from "../ui/Button";

gsap.registerPlugin(ScrollTrigger);

interface StatRowProps {
  target: number;
  suffix: string;
  label: string;
  thousands: boolean;
}

const StatLedgerRow = memo(function StatLedgerRow({
  target,
  suffix,
  label,
  thousands,
}: StatRowProps) {
  const { value, ref } = useCountUp(target, 2100, 120);
  const display = thousands ? value.toLocaleString("pt-BR") : value;

  return (
    <div
      ref={ref}
      className="min-w-0 flex flex-col items-center text-center md:items-start md:text-left lg:flex-row lg:items-baseline lg:justify-between gap-1 lg:gap-4 px-1 md:px-0 lg:py-3.5 lg:border-t lg:border-[rgba(var(--c-primary-rgb),0.1)]"
    >
      <div
        style={serif}
        className="text-[1.5rem] sm:text-[1.85rem] lg:text-[2rem] leading-none font-normal text-[var(--c-text-main)] tracking-[-0.02em] tabular-nums"
      >
        {display}
        <span className="text-[var(--c-accent)]">{suffix}</span>
      </div>
      <div className="text-[0.72rem] sm:text-[0.8rem] text-[var(--c-text-muted)] font-normal leading-tight sm:leading-snug lg:text-right first-letter:uppercase break-words">
        {label}
      </div>
    </div>
  );
});

interface ClinicalDiptychProps {
  beforeImg: string;
  afterImg: string;
  category: string;
  duration: string;
  labelBefore: string;
  labelAfter: string;
}

// Isolado em componente próprio (memo): interagir com Antes/Depois não re-renderiza o restante do Hero.
const ClinicalDiptych = memo(function ClinicalDiptych({
  beforeImg,
  afterImg,
  category,
  duration,
  labelBefore,
  labelAfter,
}: ClinicalDiptychProps) {
  const beforeLayerRef = useRef<HTMLImageElement>(null);
  const wipeLineRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  const lockedRef = useRef(false);

  const [showingBefore, setShowingBefore] = useState(false);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const layer = beforeLayerRef.current;
    const line = wipeLineRef.current;
    if (!layer) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tweenDuration = reduceMotion ? 0 : 0.68;

    gsap.to(layer, {
      clipPath: showingBefore ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
      duration: tweenDuration,
      ease: "power3.inOut",
      overwrite: "auto",
    });

    if (line && !reduceMotion) {
      gsap.fromTo(
        line,
        { xPercent: showingBefore ? -100 : 0, opacity: 0.9 },
        {
          xPercent: showingBefore ? 0 : -100,
          opacity: 0,
          duration: tweenDuration,
          ease: "power3.inOut",
          overwrite: "auto",
        }
      );
    }
  }, [showingBefore]);

  return (
    <div data-hero-fade className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => {
          lockedRef.current = true;
          setShowingBefore((prev) => !prev);
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse" && !lockedRef.current) {
            setShowingBefore(true);
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse" && !lockedRef.current) {
            setShowingBefore(false);
          }
        }}
        aria-label={
          showingBefore
            ? `Exibindo ${labelBefore}. Clique para ver ${labelAfter}`
            : `Exibindo ${labelAfter}. Clique para comparar com ${labelBefore}`
        }
        className="group relative block w-full text-left rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c-primary)]"
      >
        <div className="relative w-full aspect-[16/10] overflow-hidden bg-[var(--c-dark-base)] rounded-lg md:rounded-[2px] border border-[rgba(var(--c-primary-rgb),0.12)]">
          <img
            src={afterImg}
            alt={`${labelAfter} — ${category}`}
            width={656}
            height={396}
            fetchPriority="low"
            decoding="async"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          <img
            ref={beforeLayerRef}
            src={beforeImg}
            alt={`${labelBefore} — ${category}`}
            width={653}
            height={410}
            loading="lazy"
            fetchPriority="low"
            decoding="async"
            draggable={false}
            style={{ clipPath: "inset(0 100% 0 0)" }}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none grayscale-[35%] contrast-105 group-hover:will-change-[clip-path]"
          />
          <div
            ref={wipeLineRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="absolute inset-0 border-r-[1.5px] border-[var(--c-accent)] pointer-events-none z-10"
          />
          {/* Selo discreto apenas no celular indicando estado atual e convite ao toque */}
          <span
            aria-hidden="true"
            className="md:hidden absolute bottom-2.5 right-2.5 z-10 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 text-[0.68rem] text-white/90 font-normal leading-none pointer-events-none"
          >
            Toque para comparar
          </span>
        </div>
      </button>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[0.82rem]">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-pressed={!showingBefore}
            onClick={() => {
              lockedRef.current = false;
              setShowingBefore(false);
            }}
            style={{ touchAction: "manipulation" }}
            className={`min-h-[44px] lg:min-h-[32px] inline-flex items-center border-b transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)] ${
              !showingBefore
                ? "border-[var(--c-accent)] text-[var(--c-text-main)] font-medium"
                : "border-transparent text-[var(--c-text-muted)] font-normal hover:text-[var(--c-text-main)]"
            }`}
          >
            {labelAfter}
          </button>
          <button
            type="button"
            aria-pressed={showingBefore}
            onClick={() => {
              lockedRef.current = true;
              setShowingBefore(true);
            }}
            style={{ touchAction: "manipulation" }}
            className={`min-h-[44px] lg:min-h-[32px] inline-flex items-center border-b transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)] ${
              showingBefore
                ? "border-[var(--c-accent)] text-[var(--c-text-main)] font-medium"
                : "border-transparent text-[var(--c-text-muted)] font-normal hover:text-[var(--c-text-main)]"
            }`}
          >
            {labelBefore}
          </button>
        </div>

        <span className="text-[0.78rem] text-[var(--c-text-muted)] font-normal hidden sm:inline lg:hidden xl:inline">
          {duration}
        </span>
      </div>
    </div>
  );
});

export const Hero = memo(function Hero({ goTo }: { goTo: (id: string) => void }) {
  const { hero, clinica, results_cta, results_page } = globalData;
  const featuredCase = results_page.cases[0];
  const sectionRef = useRef<HTMLElement>(null);

  // Orquestração GSAP + ScrollTrigger com respeito total a prefers-reduced-motion.
  // Sem will-change permanente (GSAP promove e limpa a camada só durante a animação).
  useLayoutEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    let active = true;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
      });

      // 1. Abertura de portal no Monólito Central (sem opacity: 0 para preservar LCP imediato)
      tl.from(
        "[data-hero-monolith]",
        {
          clipPath: "inset(7% 11% 7% 11%)",
          duration: 1.1,
          clearProps: "clipPath",
        },
        0
      )
        .from(
          "[data-hero-monolith-img]",
          {
            scale: 1.09,
            duration: 1.25,
            ease: "power3.out",
          },
          0
        )
        // 2. Duas linhas centralizadas subindo suavemente das máscaras
        .from(
          "[data-hero-line]",
          {
            yPercent: 112,
            duration: 0.95,
            stagger: 0.1,
            clearProps: "transform",
          },
          0.08
        )
        // 3. Assentamento das alas laterais
        .from(
          "[data-hero-fade]",
          {
            opacity: 0,
            y: 14,
            duration: 0.8,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "opacity,transform",
          },
          0.28
        );
    }, root);

    // Expansão cinematográfica no scroll apenas em desktop
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.55,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
        },
      });

      scrollTl
        .to("[data-hero-monolith-stage]", { scale: 1.07, y: -20, ease: "none" }, 0)
        .to("[data-hero-monolith-img]", { yPercent: 7, ease: "none" }, 0)
        .to("[data-hero-wing-left]", { x: -24, opacity: 0.5, ease: "none" }, 0)
        .to("[data-hero-wing-right]", { x: 24, opacity: 0.5, ease: "none" }, 0)
        .to("[data-hero-headline]", { y: -16, ease: "none" }, 0);
    }, root);

    const onTransitionDone = () => {
      if (active) ScrollTrigger.refresh();
    };
    window.addEventListener("page-transition-done", onTransitionDone);

    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.ready.then(() => {
        if (active) ScrollTrigger.refresh();
      });
    }

    return () => {
      active = false;
      window.removeEventListener("page-transition-done", onTransitionDone);
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="inicio"
      className="relative bg-[var(--c-bg)] pt-[calc(var(--header-h)+1rem+env(safe-area-inset-top,0px))] sm:pt-[calc(var(--header-h)+2rem+env(safe-area-inset-top,0px))] lg:pt-[calc(var(--header-h)+2.25rem)] pb-12 sm:pb-20 lg:pb-24 overflow-x-clip"
    >
      <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20 flex flex-col">
        {/* ======================================================
            FAIXA SUPERIOR — TÍTULO CENTRALIZADO E LIMPO SOBRE O EIXO
            ====================================================== */}
        <div
          data-hero-headline
          className="text-center mx-auto max-w-4xl mb-6 sm:mb-10 lg:mb-10 xl:mb-12"
        >
          <h1
            style={serif}
            className="text-[clamp(1.82rem,0.9rem+4.5vw,4.6rem)] leading-[1.06] sm:leading-[1.05] font-normal text-[var(--c-text-main)] tracking-[-0.028em]"
          >
            <span className="block overflow-hidden pb-3 -mb-2.5">
              <span data-hero-line className="block">
                {hero.title1} {hero.title2}
              </span>
            </span>
            <span className="block overflow-hidden pb-4 -mb-3">
              <span
                data-hero-line
                className="block italic font-normal text-[var(--c-text-muted)]"
              >
                {hero.title3}
              </span>
            </span>
          </h1>
        </div>

        {/* ======================================================
            PALCO TRIPARTITE — MOBILE (1 COL) | TABLET (MONÓLITO + 2 COLS) | DESKTOP (3 COLS)
            ====================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_clamp(300px,30vw,430px)_minmax(0,1fr)] max-w-[440px] md:max-w-[780px] lg:max-w-none mx-auto w-full gap-7 sm:gap-9 md:gap-x-10 md:gap-y-10 lg:gap-8 xl:gap-12 items-stretch">
          {/* ALA ESQUERDA — Narrativa + CTA + Direção Clínica */}
          <div
            data-hero-wing-left
            className="order-2 lg:order-1 flex flex-col justify-between gap-6 sm:gap-8 lg:py-3"
          >
            <div data-hero-fade className="flex flex-col items-center md:items-start gap-5 sm:gap-7 lg:gap-8">
              <p className="text-center md:text-left text-[var(--c-text-muted)] text-[0.95rem] sm:text-[0.98rem] xl:text-[1.02rem] font-normal leading-[1.66] sm:leading-[1.68] max-w-[36ch] sm:max-w-[38ch]">
                {hero.desc1}{" "}
                <strong className="font-semibold text-[var(--c-text-main)]">
                  {hero.descBold}
                </strong>
                {hero.desc2}
              </p>

              <div className="flex items-center w-full sm:w-auto">
                <Button
                  onClick={() => goTo("contato")}
                  className="w-full sm:w-auto lg:!px-6 xl:!px-8"
                >
                  {hero.btnPrimary}
                </Button>
              </div>
            </div>

            <div
              data-hero-fade
              className="pt-4 sm:pt-5 border-t border-[rgba(var(--c-primary-rgb),0.1)] flex items-baseline justify-between md:flex-col md:items-start gap-1"
            >
              <span className="text-[0.84rem] sm:text-[0.85rem] font-medium text-[var(--c-text-main)]">
                {hero.badgeTitle}
              </span>
              <span className="text-[0.8rem] sm:text-[0.82rem] font-normal text-[var(--c-text-muted)]">
                {hero.badgeDesc}
              </span>
            </div>
          </div>

          {/* EIXO CENTRAL — MONÓLITO ARQUITETÔNICO (enquadramento 4:4.5 focado na parede iluminada no mobile; 3:4 original no sm+) */}
          <div
            data-hero-monolith-stage
            className="order-1 md:col-span-2 lg:col-span-1 lg:order-2 w-full max-w-[380px] sm:max-w-[400px] lg:max-w-none mx-auto relative"
          >
            <div
              data-hero-monolith
              className="relative w-full aspect-[4/4.5] sm:aspect-[3/4] overflow-hidden bg-[var(--c-light-surface)] rounded-xl sm:rounded-[2px]"
            >
              <img
                data-hero-monolith-img
                src={hero.imgUrl}
                srcSet={srcSetFor(hero.imgUrl)}
                sizes="(min-width: 1024px) 31vw, (min-width: 640px) 400px, 90vw"
                width={900}
                height={1200}
                alt={clinica.nome}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover object-[60%_50%] sm:object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 border border-black/8 rounded-xl sm:rounded-[2px] pointer-events-none"
              />
            </div>
          </div>

          {/* ALA DIREITA — Díptico Clínico (antes/depois) + Índice de Especificações */}
          <div
            data-hero-wing-right
            className="order-3 flex flex-col justify-between gap-6 sm:gap-8 lg:py-3"
          >
            <ClinicalDiptych
              beforeImg={featuredCase.beforeImg}
              afterImg={featuredCase.afterImg}
              category={featuredCase.category}
              duration={featuredCase.duration}
              labelBefore={results_cta.labelBefore}
              labelAfter={results_cta.labelAfter}
            />

            <div
              data-hero-fade
              className="grid grid-cols-3 lg:grid-cols-1 divide-x divide-[rgba(var(--c-primary-rgb),0.1)] md:divide-x-0 gap-1 sm:gap-4 lg:gap-0 pt-5 lg:pt-0 border-t lg:border-t-0 lg:border-b border-[rgba(var(--c-primary-rgb),0.1)]"
            >
              {hero.stats.map((stat, index) => (
                <StatLedgerRow
                  key={index}
                  target={stat.target}
                  suffix={stat.suffix}
                  label={stat.label}
                  thousands={stat.thousands}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
