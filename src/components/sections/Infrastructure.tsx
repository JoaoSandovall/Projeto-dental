import { useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { serif, globalData } from "../../data/content";
import { srcSetFor } from "../../lib/img";

export function Infrastructure() {
  const { 
    eyebrow, 
    title1, 
    title2, 
    quote, 
    supporting, 
    detailsLabel, 
    footerLeft, 
    footerRight, 
    photos 
  } = globalData.testimonials;

  const [active, setActive] = useState(0);

  return (
    <section id="infraestrutura" className="scroll-mt-20 sm:scroll-mt-24 xl:scroll-mt-28 py-16 sm:py-24 md:py-32 bg-[var(--c-dark-base)] overflow-x-clip">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20">
        
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 sm:gap-10 mb-12 sm:mb-16 md:mb-20">
          <div className="max-w-2xl">
            <h2 
              className="text-[clamp(2.3rem,1.4rem+3.4vw,4.9rem)] leading-[1.0] text-white font-normal tracking-[-0.028em] mb-6 md:mb-8"
              style={serif}
            >
              {title1} <br/>
              <em className="italic font-normal text-white/85">{title2}</em>
            </h2>
            <p className="text-white/75 text-base sm:text-[1.08rem] md:text-[1.15rem] font-normal leading-[1.68] max-w-md">
              "{quote}"
            </p>
          </div>
          
          <div className="flex flex-col gap-3 sm:gap-4 lg:text-right max-w-md lg:max-w-xs">
            <span className="text-[var(--c-accent)] text-[0.875rem] font-medium tracking-[-0.005em]">
              {eyebrow}
            </span>
            <p className="text-white/55 text-[0.9rem] font-normal leading-[1.68]">
              {supporting}
            </p>
            <div className="h-[1px] w-full bg-white/12 mt-2" />
          </div>
        </div>

        <div className="flex flex-col md:flex-row w-full h-[620px] sm:h-[680px] md:h-[clamp(440px,62dvh,660px)] gap-2.5 md:gap-3.5 lg:gap-4">
          {photos.map((photo, index) => {
            const isActive = active === index;
            return (
              <div
                key={index}
                role="button"
                tabIndex={0}
                aria-expanded={isActive}
                aria-label={`${photo.alt} — expandir imagem`}
                onClick={() => setActive(index)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActive(index);
                  }
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setActive(index);
                }}
                style={{
                  flex: isActive ? 5 : 1,
                  transition: "flex 550ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className="relative overflow-hidden rounded-2xl md:rounded-[2rem] cursor-pointer group bg-[var(--c-dark-base)] border border-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-accent)]"
              >
                <img
                  src={photo.img}
                  srcSet={srcSetFor(photo.img)}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  style={{
                    transition: "filter 500ms cubic-bezier(0.22, 1, 0.36, 1), transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className={`absolute inset-0 w-full h-full object-cover pointer-events-none will-change-transform ${
                    isActive ? "grayscale-0 scale-100" : "grayscale-[80%] scale-[1.08]"
                  }`}
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-85 pointer-events-none" />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors duration-500 pointer-events-none" />

                <div className="absolute inset-0 p-5 sm:p-6 md:p-7 flex flex-col justify-end pointer-events-none">
                  
                  {/* Número no topo: centralizado nas fatias estreitas do tablet/desktop e alinhado à esquerda quando ativo */}
                  <div
                    className={`absolute ${
                      isActive
                        ? "top-5 left-5 sm:top-6 sm:left-6 md:top-7 md:left-7 block"
                        : "hidden md:block md:top-7 md:left-1/2 md:-translate-x-1/2"
                    }`}
                  >
                    <span 
                      className={`text-[0.8rem] font-normal tabular-nums transition-colors duration-500 ${
                        isActive ? "text-[var(--c-accent)]" : "text-white/55"
                      }`}
                    >
                      0{index + 1}
                    </span>
                  </div>

                  {/* Barra compacta no mobile quando a fatia está recolhida */}
                  {!isActive && (
                    <div className="md:hidden absolute inset-0 px-5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-[0.8rem] font-normal tabular-nums text-[var(--c-accent)]/85 shrink-0">
                          0{index + 1}
                        </span>
                        <span className="text-white/90 text-[1.02rem] sm:text-[1.08rem] font-normal tracking-[-0.01em] truncate" style={serif}>
                          {photo.alt}
                        </span>
                      </div>
                      <span className="text-white/55 text-sm font-normal shrink-0" aria-hidden="true">+</span>
                    </div>
                  )}

                  <AnimatePresence mode="wait">
                    {isActive && (
                      <m.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.3, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-col gap-1 sm:gap-1.5"
                      >
                        <h3 
                          className="text-white text-[1.45rem] sm:text-[1.6rem] lg:text-[1.9rem] leading-[1.12] font-normal tracking-[-0.015em]"
                          style={serif}
                        >
                          {photo.alt}
                        </h3>
                        <span className="text-white/65 text-[0.82rem] font-normal">
                          {detailsLabel}
                        </span>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 sm:mt-12 flex flex-wrap items-center justify-between border-t border-white/10 pt-5 sm:pt-6 gap-x-4 gap-y-2">
          <span className="text-white/45 text-[0.82rem] font-normal">
            {footerLeft}
          </span>
          <span className="text-white/45 text-[0.82rem] font-normal text-right">
            {footerRight}
          </span>
        </div>
      </div>
    </section>
  );
}
