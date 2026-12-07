import { memo, useEffect, useRef, type CSSProperties } from "react";
import { serif, globalData } from "../../data/content";
import { Button } from "../ui/Button";

const BeforeAfterSlider = memo(function BeforeAfterSlider({ beforeImg, afterImg, labelBefore, labelAfter }: { beforeImg: string, afterImg: string, labelBefore: string, labelAfter: string }) {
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
      className="relative w-full aspect-[16/10] bg-[var(--c-bg)] overflow-hidden select-none rounded-2xl [contain:layout_paint] group"
    >
      <img src={afterImg} alt="Resultado Depois" width={656} height={396} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable={false} />
      <img src={beforeImg} alt="Situação Antes" width={653} height={410} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover pointer-events-none group-hover:will-change-[clip-path] group-focus-within:will-change-[clip-path]" style={{ clipPath: "inset(0 calc(100% - var(--pos)) 0 0)" }} draggable={false} />
      
      <div className="absolute top-0 bottom-0 w-[1.5px] bg-white/80 pointer-events-none shadow-[0_0_15px_rgba(0,0,0,0.5)]" style={{ left: "calc(var(--pos) - 0.75px)" }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-[background-color,transform,box-shadow] duration-300 bg-white/55 backdrop-blur-sm shadow-md border border-white/45 group-hover:bg-white/90 group-hover:scale-110 group-hover:shadow-xl">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--c-accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[22px] sm:h-[22px]" aria-hidden="true"><path d="M9 18l-6-6 6-6" /><path d="M15 18l6-6-6-6" /></svg>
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
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10 m-0 p-0 touch-pan-y"
        aria-label="Controle deslizante de antes e depois"
      />
      
      <div className="absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 bg-black/65 backdrop-blur-md border border-white/20 text-[#FFFFFF] text-[0.68rem] sm:text-[0.75rem] font-medium px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full pointer-events-none leading-none">{labelBefore}</div>
      <div className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 bg-[rgba(var(--c-primary-rgb),0.88)] backdrop-blur-md border border-white/20 text-[#FFFFFF] text-[0.68rem] sm:text-[0.75rem] font-medium px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full pointer-events-none leading-none">{labelAfter}</div>
    </div>
  );
});

export const ResultsPage = memo(function ResultsPage({ goTo }: { goTo: (id: string) => void }) {
  const { results_page } = globalData;

  return (
    <div className="bg-[var(--c-bg)] min-h-dvh flex flex-col pt-[calc(var(--header-h)+env(safe-area-inset-top,0px))]">
      <main className="flex-grow w-full relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-12 xl:px-20 w-full pt-4 sm:pt-6 md:pt-10">
          <div className="bg-[var(--c-primary)] w-full rounded-[1.75rem] sm:rounded-[2rem] md:rounded-[3rem] pt-12 pb-24 sm:pt-16 sm:pb-32 md:pt-24 md:pb-40 px-5 sm:px-8 md:px-12 text-center shadow-2xl relative z-10 flex flex-col items-center">
            <div className="anim-fade-up">
              <span className="inline-block text-[0.875rem] font-medium text-[var(--c-accent)] pb-1 border-b border-[rgba(var(--c-accent-rgb),0.35)] mb-5 sm:mb-6">
                {results_page.eyebrow}
              </span>
              <h1 style={serif} className="text-[clamp(2.15rem,1.35rem+3.2vw,4.5rem)] text-[#FFFFFF] font-normal tracking-[-0.028em] leading-[1.04] max-w-4xl mx-auto">
                {results_page.title1} <em className="italic font-normal text-white/85">{results_page.title2}</em>
              </h1>
              <p className="text-[#FFFFFF]/80 max-w-xl mx-auto mt-5 sm:mt-6 font-normal text-[0.96rem] sm:text-[1.05rem] leading-[1.68]">
                {results_page.p1} <strong className="font-semibold text-white">{results_page.p_bold1}</strong>{results_page.p2} <strong className="font-semibold text-white">{results_page.p_bold2}</strong> {results_page.p3}
              </p>
            </div>
          </div>
        </div>
        
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-14 lg:px-16 xl:px-24 -mt-14 sm:-mt-20 md:-mt-28 relative z-20 pb-14 sm:pb-20 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 sm:gap-10 xl:gap-14">
            {results_page.cases.map((item, index) => (
              <div key={index} className="flex flex-col anim-fade-up bg-white rounded-[1.5rem] sm:rounded-[2rem] p-2.5 sm:p-3 shadow-[0_15px_50px_rgba(var(--c-primary-rgb),0.08)] border border-[rgba(var(--c-primary-rgb),0.05)]" style={{ animationDelay: `${(index % 2) * 200 + 100}ms` }}>
                <BeforeAfterSlider 
                  beforeImg={item.beforeImg} 
                  afterImg={item.afterImg} 
                  labelBefore={results_page.labelBefore}
                  labelAfter={results_page.labelAfter}
                />
                <div className="pt-6 sm:pt-7 px-3 sm:px-5 pb-4 sm:pb-5 flex flex-col flex-grow">
                  <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 mb-6 sm:mb-7">
                    <h3 style={serif} className="text-[1.45rem] md:text-[1.7rem] font-normal tracking-[-0.02em] leading-[1.1] text-[var(--c-text-main)]">{item.category}</h3>
                    <span className="text-[var(--c-accent-hover)] text-[0.78rem] sm:text-[0.8rem] border border-[rgba(var(--c-accent-rgb),0.45)] px-3 sm:px-3.5 py-1.5 rounded-full font-medium w-max shrink-0">
                      {item.duration}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-7 mb-7 sm:mb-9 flex-grow border-l-2 border-[rgba(var(--c-primary-rgb),0.15)] pl-4 sm:pl-6">
                    <div>
                      <h4 className="text-[0.82rem] text-[var(--c-text-muted)] font-medium mb-2">{results_page.labelChallenge}</h4>
                      <p className="text-[var(--c-text-main)] font-normal text-[0.94rem] sm:text-[0.95rem] leading-[1.68]">"{item.complaint}"</p>
                    </div>
                    <div>
                      <h4 className="text-[0.82rem] text-[var(--c-accent-hover)] font-medium mb-2">{results_page.labelSolution}</h4>
                      <p className="text-[var(--c-text-main)] font-normal text-[0.94rem] sm:text-[0.95rem] leading-[1.68]">{item.procedure}</p>
                    </div>
                  </div>
                  
                  <div className="mt-auto pt-5 sm:pt-6 border-t border-[rgba(var(--c-primary-rgb),0.1)] flex justify-center w-full">
                    <Button onClick={() => goTo("contato")} className="w-full mt-1 sm:mt-2 min-h-[52px] !rounded-full">
                      {results_page.btnSaberMais}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-14 sm:mt-20 md:mt-24 text-center anim-fade-in delay-500">
            <a href="/" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent("navigate", { detail: "/" })); }} className="group inline-flex items-center justify-center min-h-[44px] gap-3 text-[var(--c-text-muted)] hover:text-[var(--c-text-main)] font-medium transition-colors py-2 px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)] rounded-sm">
              <svg className="w-4 h-4 transform group-hover:-translate-x-2 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              <span className="border-b border-transparent group-hover:border-[var(--c-text-main)] pb-0.5 transition-colors duration-300">{results_page.btnVoltar}</span>
            </a>
          </div>
        </div>
      </main>
    </div>
  );
});
