import { memo, useRef } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { serif, globalData } from "../../data/content";
import { dimsFor, srcSetFor } from "../../lib/img";

const easeLuxury = [0.22, 1, 0.36, 1] as const;

const TIMELINE_MOBILE_POS: Record<string, string> = {
  "/imagens/materiais1.webp": "object-[50%_65%] sm:object-center",
  "/imagens/profissionalatuando.webp": "object-[50%_46%] sm:object-center",
  "/imagens/clinica2.webp": "object-center",
};

export const SpecialistPage = memo(function SpecialistPage() {
  const { clinica, team, specialties_page } = globalData;
  const dr = team.members[0];
  const { hero, timeline } = specialties_page;
  const shouldReduceMotion = useReducedMotion();

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const textY = useTransform(heroScroll, [0, 1], [0, 200]);
  const imgY = useTransform(heroScroll, [0, 1], [0, -40]);

  return (
    <div className="bg-[var(--c-bg)] min-h-dvh flex flex-col pt-[calc(var(--header-h)+env(safe-area-inset-top,0px))]">
      <main className="flex-grow w-full relative">
        <section 
          ref={heroRef} 
          className="relative w-full h-[clamp(420px,64dvh,560px)] sm:h-[clamp(480px,72dvh,660px)] lg:h-[clamp(540px,calc(100dvh-var(--header-h)),820px)] bg-[var(--c-dark-base)] overflow-hidden flex items-end justify-center pt-6 md:pt-10"
        >
          <m.div 
            style={shouldReduceMotion ? undefined : { y: textY }} 
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 0.18, scale: 1 }}
            transition={{ duration: 0.85, ease: easeLuxury }}
            className="absolute inset-0 flex items-start justify-center pt-4 sm:pt-6 md:pt-8 z-0 select-none pointer-events-none"
          >
            <img
              src={clinica.logoUrl}
              alt=""
              width={100}
              height={100}
              decoding="async"
              aria-hidden="true"
              className="w-[72vw] sm:w-[58vw] md:w-[46vw] max-w-[640px] h-auto max-h-[82%] object-contain"
            />
          </m.div>

          <m.div 
            style={shouldReduceMotion ? undefined : { y: imgY }} 
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.05, ease: easeLuxury }}
            className="relative z-10 w-[92%] sm:w-[78%] md:w-[64%] lg:w-[54%] max-w-[740px] h-[92%] md:h-[94%] flex items-end justify-center"
          >
            <img
              src={hero.imgUrl}
              srcSet={srcSetFor(hero.imgUrl)}
              sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, (min-width: 640px) 70vw, 92vw"
              width={660}
              height={740}
              alt={dr.name}
              fetchPriority="high"
              decoding="async"
              style={{ transform: "translateZ(0)" }}
              className="w-full h-full object-contain object-bottom grayscale-[15%] drop-shadow-[0_20px_36px_rgba(0,0,0,0.55)]"
            />
          </m.div>

          {/* Gradiente inferior para garantir contraste das informações sobre o jaleco branco */}
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[var(--c-dark-base)] via-[var(--c-dark-base)]/80 to-transparent z-10 pointer-events-none" />

          <m.div 
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: easeLuxury }}
            className="absolute inset-x-0 bottom-5 sm:bottom-8 z-20 pointer-events-none"
          >
            <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20 flex items-end justify-between gap-3 sm:gap-4">
              <div className="min-w-0 text-white/95">
                <p className="text-[0.78rem] sm:text-[0.82rem] font-medium text-[var(--c-accent)] mb-1">
                  {hero.badge}
                </p>
                <h1 style={serif} className="text-[1.32rem] sm:text-[1.7rem] md:text-[1.95rem] font-normal tracking-[-0.02em] leading-[1.1]">
                  {dr.name}
                </h1>
              </div>
              <div className="text-white/75 text-[0.76rem] sm:text-[0.82rem] font-normal text-right shrink-0 pb-0.5">
                {dr.cro}
              </div>
            </div>
          </m.div>
        </section>

        <section className="relative w-full bg-[var(--c-bg)] py-16 sm:py-24 lg:py-36 overflow-x-clip">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20">
            <div className="relative">
              {/* Linha vertical e pontos compartilham o mesmo contêiner relativo para alinhamento exato */}
              <div className="absolute left-[7px] md:left-1/2 top-0 bottom-0 w-[1px] bg-[rgba(var(--c-primary-rgb),0.12)] md:-translate-x-1/2" />
              
              <div className="flex flex-col gap-16 sm:gap-24 lg:gap-32 relative z-10">
                {timeline.map((item, i) => {
                  const isEven = i % 2 === 0;
                  const dims = dimsFor(item.img);
                  return (
                    <m.div
                      key={i}
                      initial={{ opacity: 0, y: 36 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-12% 0px -12% 0px" }}
                      transition={{ duration: 0.85, ease: easeLuxury }}
                      className={`relative flex flex-col md:flex-row items-start md:items-center gap-7 sm:gap-10 md:gap-16 lg:gap-24 ${
                        isEven ? "md:flex-row" : "md:flex-row-reverse"
                      }`}
                    >
                      <div className={`w-full md:w-1/2 flex flex-col ${isEven ? "md:items-end md:text-right" : "md:items-start md:text-left"} pl-8 sm:pl-11 md:pl-0`}>
                        <span 
                          className="text-[clamp(3rem,2rem+4vw,6.2rem)] leading-none text-[var(--c-primary)] font-normal tracking-[-0.03em] tabular-nums mb-3 sm:mb-4 select-none"
                          style={serif}
                        >
                          {item.year}
                        </span>
                        <h2 className="text-[1.2rem] sm:text-[1.3rem] md:text-[1.45rem] text-[var(--c-text-main)] font-medium tracking-[-0.015em] mb-3">
                          {item.title}
                        </h2>
                        <p className="text-[var(--c-text-muted)] text-[0.96rem] md:text-[1.02rem] font-normal leading-[1.68] max-w-md">
                          {item.desc}
                        </p>
                      </div>

                      <div className="w-full md:w-1/2 flex justify-start md:justify-center pl-8 sm:pl-11 md:pl-0">
                        <div className="relative w-full max-w-[340px] sm:max-w-[320px] aspect-[4/3.8] sm:aspect-[3/4.2] overflow-hidden rounded-2xl sm:rounded-[1.75rem] md:rounded-[2rem] bg-[var(--c-light-surface)] shadow-[0_20px_60px_rgba(0,0,0,0.06)]">
                          <m.img
                            initial={shouldReduceMotion ? false : { scale: 1.14 }}
                            whileInView={{ scale: 1 }}
                            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
                            transition={{ duration: 1.1, ease: easeLuxury }}
                            src={item.img}
                            srcSet={srcSetFor(item.img)}
                            sizes="(min-width: 640px) 320px, 340px"
                            width={dims?.width ?? 500}
                            height={dims?.height ?? 750}
                            alt={item.title}
                            loading="lazy"
                            decoding="async"
                            className={`absolute inset-0 w-full h-full object-cover ${TIMELINE_MOBILE_POS[item.img] ?? "object-center"} grayscale-[20%] sm:grayscale-[30%]`}
                          />
                          <div className="absolute inset-0 border border-[rgba(var(--c-primary-rgb),0.1)] rounded-2xl sm:rounded-[1.75rem] md:rounded-[2rem] pointer-events-none" />
                        </div>
                      </div>

                      {/* Ponto da linha do tempo: cravado exatamente sobre a linha vertical tanto no mobile quanto no desktop */}
                      <div className="absolute left-[7px] md:left-1/2 top-5 md:top-1/2 w-3.5 h-3.5 md:w-4 md:h-4 bg-[var(--c-bg)] border-[2.5px] border-[var(--c-primary)] rounded-full -translate-x-1/2 md:-translate-y-1/2" />
                    </m.div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
});

export default SpecialistPage;
