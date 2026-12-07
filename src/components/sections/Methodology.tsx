import { memo, useRef } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { serif, globalData } from "../../data/content";
import { Button } from "../ui/Button";

const ScrollLinkedItem = memo(function ScrollLinkedItem({ item, index }: { item: { title: string; content: string }; index: number }) {
  const itemRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: itemRef,
    offset: ["start 95%", "start 65%"]
  });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.35, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  return (
    <m.div 
      ref={itemRef}
      style={shouldReduceMotion ? undefined : { opacity, y }}
      className="flex flex-col border-t border-[rgba(var(--c-primary-rgb),0.1)] py-8 sm:py-12 md:py-16 first:pt-7 lg:first:pt-8 last:pb-0 group"
    >
      <span style={serif} className="text-[var(--c-text-muted)] italic text-[1.08rem] sm:text-[1.15rem] md:text-[1.25rem] font-normal mb-2 sm:mb-3 md:mb-5 block tabular-nums">
        0{index + 1}
      </span>
      <h3 
        className="text-[1.55rem] sm:text-[2rem] md:text-[2.35rem] lg:text-[2.65rem] text-[var(--c-text-main)] font-normal tracking-[-0.02em] leading-[1.12] mb-3 sm:mb-4 md:mb-5 transition-colors duration-500 group-hover:text-[var(--c-accent-hover)]" 
        style={serif}
      >
        {item.title}
      </h3>
      <p className="text-[var(--c-text-muted)] text-[0.98rem] sm:text-[1.02rem] md:text-[1.06rem] font-normal leading-[1.68] max-w-xl">
        {item.content}
      </p>
    </m.div>
  );
});

export const Methodology = memo(function Methodology() {
  const { title1, title2, title3, desc, btn, list } = globalData.convenios;

  const goToContact = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById("contato")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="metodologia" className="relative bg-[var(--c-bg)] scroll-mt-20 sm:scroll-mt-24 xl:scroll-mt-28 py-14 sm:py-24 md:py-32">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20 flex flex-col lg:flex-row items-start gap-8 sm:gap-12 lg:gap-20 xl:gap-24">
        
        {/* Lado Fixo */}
        <div className="w-full lg:w-5/12 lg:sticky lg:top-32 flex flex-col justify-center">
          <h2 
            className="text-[clamp(2.35rem,1.4rem+3.2vw,4.6rem)] leading-[1.02] text-[var(--c-text-main)] font-normal tracking-[-0.028em]" 
            style={serif}
          >
            {title1} <br />
            {title2}
            {title3 ? (
              <>
                <br />
                <em className="italic font-normal">{title3}</em>
              </>
            ) : null}
          </h2>
          
          <p className="mt-6 md:mt-9 text-[var(--c-text-muted)] text-[1rem] sm:text-[1.05rem] md:text-[1.1rem] font-normal leading-[1.68] max-w-md">
            {desc}
          </p>

          <Button onClick={goToContact} className="mt-8 md:mt-10 w-full sm:w-max">
            {btn}
          </Button>
        </div>

        {/* Lado do Scroll */}
        <div className="w-full lg:w-7/12 flex flex-col mt-2 lg:mt-0">
          {list.map((item, index) => (
            <ScrollLinkedItem key={index} item={item} index={index} />
          ))}
        </div>

      </div>
    </section>
  );
});
