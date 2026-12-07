import { memo, useState } from "react";
import { serif, globalData } from "../../data/content";
import { dimsFor, srcSetFor } from "../../lib/img";

// Ponto focal específico no mobile (paisagem/quadrado) para não cortar o assunto principal das fotos verticais;
// a partir de md: volta ao object-center original do desktop.
const MOBILE_OBJECT_POS: Record<string, string> = {
  "/imagens/clinica1.webp": "object-[50%_62%] md:object-center",
  "/imagens/profissionalatuando.webp": "object-[50%_46%] md:object-center",
  "/imagens/clinica2.webp": "object-center",
  "/imagens/materiais1.webp": "object-[50%_66%] md:object-center",
  "/imagens/profissionaisatuando.webp": "object-[50%_68%] md:object-center",
  "/imagens/materiais2.webp": "object-[50%_74%] md:object-center",
};

export const Infrastructure = memo(function Infrastructure() {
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
    <section id="infraestrutura" className="scroll-mt-20 sm:scroll-mt-24 xl:scroll-mt-28 py-14 sm:py-24 md:py-32 bg-[var(--c-dark-base)] overflow-x-clip">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20">
        
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-10 mb-10 sm:mb-16 md:mb-20">
          <div className="max-w-2xl">
            <span className="lg:hidden text-[var(--c-accent)] text-[0.84rem] font-medium tracking-[-0.005em] mb-3 block">
              {eyebrow}
            </span>
            <h2 
              className="text-[clamp(2.2rem,1.4rem+3.4vw,4.9rem)] leading-[1.02] text-white font-normal tracking-[-0.028em] mb-5 sm:mb-6 md:mb-8"
              style={serif}
            >
              {title1} <br/>
              <em className="italic font-normal text-white/85">{title2}</em>
            </h2>
            <p className="text-white/78 text-[0.98rem] sm:text-[1.08rem] md:text-[1.15rem] font-normal leading-[1.68] max-w-md">
              "{quote}"
            </p>
          </div>
          
          <div className="flex flex-col gap-3 sm:gap-4 lg:text-right max-w-md lg:max-w-xs">
            <span className="hidden lg:inline text-[var(--c-accent)] text-[0.875rem] font-medium tracking-[-0.005em]">
              {eyebrow}
            </span>
            <p className="text-white/55 text-[0.88rem] sm:text-[0.9rem] font-normal leading-[1.68]">
              {supporting}
            </p>
            <div className="hidden lg:block h-[1px] w-full bg-white/12 mt-2" />
          </div>
        </div>

        <div className="flex flex-col md:flex-row w-full h-[640px] sm:h-[680px] md:h-[clamp(440px,62dvh,660px)] gap-2 sm:gap-2.5 md:gap-3.5 lg:gap-4">
          {photos.map((photo, index) => {
            const isActive = active === index;
            const dims = dimsFor(photo.img);
            const posClass = MOBILE_OBJECT_POS[photo.img] ?? "object-center";
            return (
              <div
                key={index}
                data-active={isActive ? "true" : undefined}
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
                className="infra-panel relative overflow-hidden rounded-2xl md:rounded-[2rem] cursor-pointer group bg-[var(--c-dark-base)] border border-white/5 [contain:layout_paint] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-accent)]"
              >
                <img
                  src={photo.img}
                  srcSet={srcSetFor(photo.img)}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  width={dims?.width ?? 500}
                  height={dims?.height ?? 750}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  style={{
                    transition: "filter 500ms cubic-bezier(0.22, 1, 0.36, 1), transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className={`absolute inset-0 w-full h-full object-cover ${posClass} pointer-events-none ${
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

                  <div
                    aria-hidden={!isActive}
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
                      transition: isActive
                        ? "opacity 300ms cubic-bezier(0.22, 1, 0.36, 1) 80ms, transform 300ms cubic-bezier(0.22, 1, 0.36, 1) 80ms"
                        : "opacity 160ms cubic-bezier(0.22, 1, 0.36, 1), transform 160ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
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
                  </div>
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
});
