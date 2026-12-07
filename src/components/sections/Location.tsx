import { memo, useEffect, useRef, useState } from "react";
import { serif, globalData } from "../../data/content";
import { Button } from "../ui/Button";

export const Location = memo(function Location() {
  const { location, clinica } = globalData;
  const mapBoxRef = useRef<HTMLDivElement>(null);
  const [mapActive, setMapActive] = useState(false);

  // Só carrega o iframe pesado do Google Maps (~800 KB de JS externo) quando o usuário
  // chega a 450px da seção de localização, mantendo o scroll do resto da página 100% leve.
  useEffect(() => {
    const el = mapBoxRef.current;
    if (!el || mapActive) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMapActive(true);
          obs.disconnect();
        }
      },
      { rootMargin: "450px 0px" }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [mapActive]);

  return (
    <section 
      id="localizacao" 
      className="w-full bg-[var(--c-bg)] scroll-mt-20 sm:scroll-mt-24 xl:scroll-mt-28 py-14 sm:py-24 md:py-32 border-t border-[rgba(var(--c-primary-rgb),0.05)]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20 grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-10 xl:gap-14">
        
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <h2 
              className="text-[clamp(2.25rem,1.4rem+3.2vw,4.5rem)] leading-[1.02] font-normal text-[var(--c-text-main)] tracking-[-0.028em] mb-8 sm:mb-10 md:mb-12"
              style={serif}
            >
              {location.title1} <br />
              <em className="italic font-normal text-[var(--c-text-main)]">{location.title2}</em>
            </h2>

            <div className="flex flex-col">
              <div className="py-5 sm:py-6 border-t border-[rgba(var(--c-primary-rgb),0.1)] flex flex-col sm:flex-row gap-1.5 sm:gap-6 lg:gap-4 xl:gap-8 justify-between group">
                <span className="text-[0.875rem] font-medium text-[var(--c-text-muted)] sm:w-32 xl:w-36 shrink-0 group-hover:text-[var(--c-text-main)] transition-colors">
                  {location.box1.title}
                </span>
                <div className="min-w-0 text-[var(--c-text-main)] text-[0.96rem] sm:text-[0.98rem] font-normal leading-[1.65] flex-1">
                  {location.box1.value1} <br />
                  {location.box1.value2}
                </div>
              </div>
              <div className="py-5 sm:py-6 border-t border-[rgba(var(--c-primary-rgb),0.1)] flex flex-col sm:flex-row gap-1.5 sm:gap-6 lg:gap-4 xl:gap-8 justify-between group">
                <span className="text-[0.875rem] font-medium text-[var(--c-text-muted)] sm:w-32 xl:w-36 shrink-0 group-hover:text-[var(--c-text-main)] transition-colors">
                  {location.box2.title}
                </span>
                <div className="min-w-0 text-[var(--c-text-main)] text-[0.96rem] sm:text-[0.98rem] font-normal leading-[1.65] flex-1">
                  {location.box2.value1} <br />
                  {location.box2.value2}
                </div>
              </div>
              <div className="py-5 sm:py-6 border-y border-[rgba(var(--c-primary-rgb),0.1)] flex flex-col sm:flex-row gap-1.5 sm:gap-6 lg:gap-4 xl:gap-8 justify-between group">
                <span className="text-[0.875rem] font-medium text-[var(--c-text-muted)] sm:w-32 xl:w-36 shrink-0 group-hover:text-[var(--c-text-main)] transition-colors">
                  {location.box3.title}
                </span>
                <div className="min-w-0 text-[var(--c-text-main)] text-[0.96rem] sm:text-[0.98rem] font-normal leading-[1.65] flex-1">
                  {location.box3.value1} <br />
                  {location.box3.value2}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 sm:mt-10">
            <Button as="a" href={clinica.endereco.mapaGpsUrl} target="_blank" className="w-full sm:w-auto border-black/30">
              {location.btn}
            </Button>
          </div>
        </div>

        <div
          ref={mapBoxRef}
          className="lg:col-span-7 w-full h-[290px] sm:h-[380px] md:h-[420px] lg:h-auto lg:min-h-[500px] relative rounded-2xl md:rounded-[2rem] overflow-hidden bg-[var(--c-light-surface)] [contain:layout_paint] group shadow-[0_20px_50px_rgba(0,0,0,0.05)]"
        >
          {mapActive && (
            <iframe 
              title={`Mapa de localização — ${clinica.nome}`}
              src={clinica.endereco.mapaEmbedUrl} 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade" 
              className="absolute inset-0 grayscale-[12%] md:grayscale-[100%] contrast-[1.03] md:contrast-[1.1] opacity-95 md:opacity-70 transition-[filter,opacity] duration-700 ease-in-out group-hover:grayscale-0 group-hover:contrast-100 group-hover:opacity-100"
            />
          )}
          <div className="absolute inset-0 border border-[rgba(var(--c-primary-rgb),0.1)] rounded-2xl md:rounded-[2rem] pointer-events-none" />
        </div>
      </div>
    </section>
  );
});
