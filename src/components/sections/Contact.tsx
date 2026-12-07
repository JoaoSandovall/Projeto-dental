import { memo } from "react";
import { m } from "framer-motion";
import { serif, globalData } from "../../data/content";
import { Button } from "../ui/Button";

export const Contact = memo(function Contact() {
  const { contact, clinica } = globalData;

  return (
    <section 
      id="contato" 
      className="relative w-full bg-[var(--c-dark-base)] scroll-mt-20 sm:scroll-mt-24 xl:scroll-mt-28 py-14 sm:py-24 md:py-32 flex flex-col justify-between overflow-x-clip"
    >
      {/* Brilho dourado de fundo */}
      <div
        aria-hidden="true"
        className="absolute rounded-full opacity-[0.03] pointer-events-none"
        style={{
          width: "calc(50vw + 800px)",
          height: "calc(50vw + 800px)",
          right: "-400px",
          bottom: "-400px",
          background:
            "radial-gradient(circle closest-side, rgba(var(--c-accent-rgb),0.8) 0%, rgba(var(--c-accent-rgb),0.62) calc(25vw * 0.55), rgba(var(--c-accent-rgb),0.35) calc(25vw + 100px), rgba(var(--c-accent-rgb),0.1) calc(25vw + 260px), transparent 100%)",
        }}
      />

      <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20 z-10 flex flex-col">
        
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-7 sm:gap-10 mb-12 sm:mb-20 md:mb-28">
          
          <m.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <span className="text-[var(--c-accent)] text-[0.84rem] sm:text-[0.875rem] font-medium mb-3.5 sm:mb-6 block">
              {contact.eyebrow}
            </span>
            
            <h2 
              className="text-[clamp(2.05rem,1.2rem+4vw,5.4rem)] leading-[1.02] text-white font-normal tracking-[-0.028em] mb-5 sm:mb-6 md:mb-8" 
              style={serif}
            >
              {contact.title1} <br/>
              <em className="italic font-normal text-white/85">{contact.title2}</em>
            </h2>
            
            <p className="text-white/72 text-[0.96rem] sm:text-[1.08rem] md:text-[1.16rem] font-normal leading-[1.68] max-w-lg">
              {contact.desc}
            </p>
          </m.div>

          <m.div 
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="w-full sm:w-auto pb-1 sm:pb-4 shrink-0"
          >
            <Button as="a" href={clinica.contato.whatsappUrl} target="_blank" colorTheme="dark" className="w-full sm:w-auto">
              {clinica.contato.whatsappLabel}
            </Button>
          </m.div>
        </div>

        <m.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-3 border-y border-white/10"
        >
          <div className="px-0 py-5 sm:px-6 sm:py-7 lg:p-7 xl:p-11 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col sm:flex-row sm:items-baseline sm:justify-between lg:flex-col lg:items-start gap-2 sm:gap-6 lg:gap-0 group hover:bg-white/[0.02] transition-colors duration-500">
            <span className="text-[0.84rem] sm:text-[0.875rem] font-medium text-[var(--c-accent)] shrink-0 lg:mb-8 xl:mb-10">
              {contact.box1_title}
            </span>
            <p className="min-w-0 text-white/82 text-[0.94rem] xl:text-[0.98rem] font-normal leading-[1.68] sm:text-right lg:text-left lg:mt-auto">
              {clinica.endereco.edificio} <br />
              {clinica.endereco.bairroCidade}
            </p>
          </div>

          <div className="px-0 py-5 sm:px-6 sm:py-7 lg:p-7 xl:p-11 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col sm:flex-row sm:items-baseline sm:justify-between lg:flex-col lg:items-start gap-2 sm:gap-6 lg:gap-0 group hover:bg-white/[0.02] transition-colors duration-500">
            <span className="text-[0.84rem] sm:text-[0.875rem] font-medium text-[var(--c-accent)] shrink-0 lg:mb-8 xl:mb-10">
              {contact.box2_title}
            </span>
            <p className="min-w-0 text-white/82 text-[0.94rem] xl:text-[0.98rem] font-normal leading-[1.68] sm:text-right lg:text-left lg:mt-auto break-words">
              <a href={`tel:+55${clinica.contato.telefoneLabel.replace(/\D/g, "")}`} className="hover:text-white transition-colors">
                {clinica.contato.telefoneLabel}
              </a>
              <br />
              <a href={`mailto:${clinica.contato.emailLabel}`} className="hover:text-white transition-colors">
                {clinica.contato.emailLabel}
              </a>
            </p>
          </div>

          <div className="px-0 py-5 sm:px-6 sm:py-7 lg:p-7 xl:p-11 flex flex-col sm:flex-row sm:items-baseline sm:justify-between lg:flex-col lg:items-start gap-2 sm:gap-6 lg:gap-0 group hover:bg-white/[0.02] transition-colors duration-500">
            <span className="text-[0.84rem] sm:text-[0.875rem] font-medium text-[var(--c-accent)] shrink-0 lg:mb-8 xl:mb-10">
              {contact.box3_title}
            </span>
            <p className="min-w-0 text-white/82 text-[0.94rem] xl:text-[0.98rem] font-normal leading-[1.68] sm:text-right lg:text-left lg:mt-auto">
              {contact.box3_desc1} <br />
              {contact.box3_desc2}
            </p>
          </div>
        </m.div>

      </div>
    </section>
  );
});
