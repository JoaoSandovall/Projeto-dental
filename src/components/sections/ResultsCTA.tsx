import { memo, useEffect, useRef, type CSSProperties } from "react";
import { m } from "framer-motion";
import { serif, globalData } from "../../data/content";
import { Button } from "../ui/Button";
import { preloadRoute } from "../../lib/routes";

const Scanner = memo(function Scanner({ beforeImg, afterImg, labelBefore, labelAfter }: { beforeImg: string, afterImg: string, labelBefore: string, labelAfter: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const latestPosRef = useRef("50");

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ "--pos": "50%" } as CSSProperties}
      className="relative w-full aspect-[16/10] bg-[#0A0A0A] overflow-hidden rounded-2xl md:rounded-[2rem] border border-white/10 [contain:layout_paint] group cursor-ew-resize shadow-2xl"
    >
      <img
        src={afterImg}
        alt="Resultado Depois"
        width={656}
        height={396}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        draggable={false}
      />
      
      <img
        src={beforeImg}
        alt="Situação Antes"
        width={653}
        height={410}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none grayscale-[85%] sepia-[15%] contrast-110 group-hover:will-change-[clip-path] group-focus-within:will-change-[clip-path]"
        style={{ clipPath: "inset(0 calc(100% - var(--pos)) 0 0)" }}
        draggable={false}
      />
      
      <div
        className="absolute top-0 bottom-0 w-[1.5px] sm:w-[2px] bg-white pointer-events-none z-20 shadow-[0_0_15px_rgba(255,255,255,0.8)]"
        style={{ left: "calc(var(--pos) - 1px)" }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 sm:w-12 sm:h-12 rounded-full border border-white/40 bg-white/20 backdrop-blur-md flex items-center justify-center gap-0.5 transition-transform duration-300 scale-100 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-4 sm:h-4 opacity-90" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-4 sm:h-4 opacity-90" aria-hidden="true">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
      
      <input
        type="range"
        min="0"
        max="100"
        step="0.1"
        defaultValue={50}
        onInput={(e) => {
          latestPosRef.current = e.currentTarget.value;
          if (!rafRef.current) {
            rafRef.current = requestAnimationFrame(() => {
              rafRef.current = 0;
              containerRef.current?.style.setProperty("--pos", `${latestPosRef.current}%`);
            });
          }
        }}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30 m-0 p-0 touch-pan-y"
        aria-label="Scanner de Antes e Depois"
      />
      
      <div className="absolute top-2.5 left-2.5 sm:top-5 sm:left-5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 bg-black/65 backdrop-blur-md rounded-full border border-white/15 z-10 pointer-events-none flex items-center">
        <span className="text-white text-[0.68rem] sm:text-[0.78rem] font-medium whitespace-nowrap leading-none">{labelBefore}</span>
      </div>
      <div className="absolute top-2.5 right-2.5 sm:top-5 sm:right-5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 bg-[var(--c-accent)]/95 backdrop-blur-md rounded-full border border-black/10 z-10 pointer-events-none flex items-center">
        <span className="text-[#1C1B1A] text-[0.68rem] sm:text-[0.78rem] font-medium whitespace-nowrap leading-none">{labelAfter}</span>
      </div>
    </div>
  );
});

export const ResultsCTA = memo(function ResultsCTA() {
  const { results_cta, results_page } = globalData;
  const highlightCase = results_page.cases[0];

  const goToResultados = (e: React.MouseEvent) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("navigate", { detail: "/resultados" }));
  };

  return (
    <section id="resultados" className="relative bg-[#050505] scroll-mt-20 sm:scroll-mt-24 xl:scroll-mt-28 py-14 sm:py-24 md:py-32 overflow-x-clip border-t border-white/5">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-7 sm:gap-y-10 lg:gap-y-0 lg:gap-x-14 xl:gap-x-20 items-center">
          
          <m.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 lg:col-span-5 flex flex-col items-start lg:pb-8"
          >
            <span className="text-[var(--c-accent)] text-[0.84rem] sm:text-[0.875rem] font-medium mb-3 sm:mb-4 block">
              {results_cta.eyebrow}
            </span>
            
            <h2
              className="text-[clamp(2.15rem,1.35rem+2.8vw,4.1rem)] leading-[1.03] text-white font-normal tracking-[-0.028em] mb-5 sm:mb-7"
              style={serif}
            >
              {results_cta.title1} <br/>
              <em className="italic font-normal text-white/85">{results_cta.title2}</em>
            </h2>
            
            <p className="text-white/72 text-[0.96rem] sm:text-[1rem] font-normal leading-[1.68] max-w-xl lg:max-w-md">
              {results_cta.p1} <strong className="text-white font-semibold">{results_cta.p_bold1}</strong> {results_cta.p2} <strong className="text-white font-semibold">{results_cta.p_bold2}</strong> {results_cta.p3}
            </p>
          </m.div>

          <m.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 lg:col-span-7 lg:row-span-2 w-full flex flex-col items-center lg:items-end"
          >
            <Scanner
              beforeImg={highlightCase.beforeImg}
              afterImg={highlightCase.afterImg}
              labelBefore={results_cta.labelBefore}
              labelAfter={results_cta.labelAfter}
            />
            <span className="lg:hidden mt-2.5 text-[0.76rem] text-white/45 font-normal">
              Arraste o controle lateralmente para comparar
            </span>
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="order-3 lg:col-span-5 flex flex-col items-start w-full"
          >
            <div className="w-full p-5 sm:p-6 md:p-7 bg-[#0F0F0F] border border-white/8 rounded-2xl mb-7 lg:mb-10 max-w-xl lg:max-w-md">
              <span className="text-white/45 text-[0.78rem] sm:text-[0.8rem] font-medium block mb-1.5 sm:mb-2">
                Caso em Destaque
              </span>
              <h3 className="text-white text-[1.25rem] sm:text-[1.35rem] font-normal tracking-[-0.015em] mb-1.5 sm:mb-2" style={serif}>
                {highlightCase.category}
              </h3>
              <p className="text-white/72 text-[0.9rem] sm:text-[0.92rem] font-normal leading-[1.66]">
                {highlightCase.procedure}
              </p>
            </div>

            <div
              className="w-full sm:w-auto"
              onMouseEnter={() => preloadRoute("/resultados")}
              onTouchStart={() => preloadRoute("/resultados")}
            >
              <Button onClick={goToResultados} colorTheme="dark" className="w-full sm:w-auto">
                {results_cta.btn}
              </Button>
            </div>
          </m.div>
        </div>

      </div>
    </section>
  );
});
