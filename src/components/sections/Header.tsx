import { memo, useState, useEffect } from "react";
import { Twirl as Hamburger } from "hamburger-react";
import { m, AnimatePresence } from "framer-motion";
import { serif, globalData } from "../../data/content";
import { preloadRoute } from "../../lib/routes";

// Animação de Entrada (Cascata dos links ao carregar o site)
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: -15 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.7, ease: "easeOut" } 
  }
};

const mobileMenuVariants = {
  hidden: {
    opacity: 0,
    height: 0,
    transition: { duration: 0.32, ease: [0.32, 0, 0.67, 0] }
  },
  visible: {
    opacity: 1,
    height: "auto",
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.055,
      delayChildren: 0.06
    }
  }
};

const mobileLinkVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
  }
};

// Links fixos: definidos fora do componente para não serem recriados a cada render (scroll)
const navLinks = [
  { label: "A Clínica", href: "sobre", isPage: false },
  { label: "O Especialista", href: "/especialista", isPage: true },
  { label: "Metodologia", href: "metodologia", isPage: false },
  { label: "Infraestrutura", href: "infraestrutura", isPage: false },
  { label: "Casos Clínicos", href: "/resultados", isPage: true },
  { label: "Contato", href: "contato", isPage: false },
];

export const Header = memo(function Header({ goTo }: { goTo: (id: string) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { clinica } = globalData;

  useEffect(() => {
    let lastScrolled = window.scrollY > 10;
    setScrolled(lastScrolled);
    const handleScroll = () => {
      const next = window.scrollY > 10;
      if (next !== lastScrolled) {
        lastScrolled = next;
        setScrolled(next);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMqChange = () => {
      if (mq.matches) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    mq.addEventListener("change", onMqChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      mq.removeEventListener("change", onMqChange);
    };
  }, [menuOpen]);

  const handleNav = (href: string, isPage: boolean) => {
    setMenuOpen(false);
    if (isPage) {
      window.dispatchEvent(new CustomEvent("navigate", { detail: href }));
    } else {
      goTo(href);
    }
  };

  const goHome = () => handleNav("inicio", false);

  const spacerTransition = "transition-[max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[9999] pt-[env(safe-area-inset-top,0px)] transition-[background-color,border-color,box-shadow] duration-500 ease-out ${
          scrolled || menuOpen
            ? "bg-white/95 backdrop-blur-md shadow-[0_4px_28px_rgba(0,0,0,0.04)] border-b border-black/5"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        {/* Contêiner desktop alinhado com a grade principal do site (1440px) */}
        <div className="flex h-[72px] sm:h-[76px] xl:h-[92px] w-full max-w-[1440px] mx-auto pl-[max(1.25rem,env(safe-area-inset-left,0px))] pr-[max(1.25rem,env(safe-area-inset-right,0px))] sm:px-6 md:px-10 lg:px-12 xl:px-20 relative z-20">
          
          <m.div 
            variants={containerVariants as any} 
            initial="hidden" 
            animate="visible" 
            className="hidden lg:flex items-center justify-center w-full"
          >
            <m.button
              type="button"
              variants={itemVariants as any}
              onClick={goHome}
              className="flex items-center gap-2.5 xl:gap-3 active:scale-95 shrink-0 cursor-pointer transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c-primary)] rounded-sm"
            >
              <img
                src={clinica.logoUrl}
                alt="Logo Vivere Odontologia"
                width={44}
                height={44}
                decoding="async"
                className="h-9 xl:h-11 w-auto object-contain"
              />
              <div className="flex flex-col text-[var(--c-text-main)] tracking-[-0.02em] text-left font-normal" style={serif}>
                <span className="text-[1.04rem] xl:text-[1.16rem] leading-[1.06]">Vivere</span>
                <span className="text-[1.04rem] xl:text-[1.16rem] leading-[1.06]">Odontologia</span>
              </div>
            </m.button>
            
            {/* Espaçador Dinâmico Esquerdo */}
            <div 
              className={`flex-1 min-w-4 w-full ${spacerTransition}`} 
              style={{ maxWidth: scrolled ? "44px" : "260px" }} 
            />

            <nav aria-label="Navegação Principal" className="flex items-center gap-5 xl:gap-8 shrink-0">
              {navLinks.map((link) => (
                <m.button 
                  type="button"
                  variants={itemVariants as any}
                  key={link.href} 
                  onMouseEnter={link.isPage ? () => preloadRoute(link.href) : undefined}
                  onTouchStart={link.isPage ? () => preloadRoute(link.href) : undefined}
                  onClick={() => handleNav(link.href, link.isPage)} 
                  className="text-[0.85rem] xl:text-[0.9rem] tracking-[-0.005em] font-normal transition-colors duration-300 whitespace-nowrap cursor-pointer text-[var(--c-text-muted)] hover:text-[var(--c-text-main)] py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c-primary)] rounded-sm"
                >
                  {link.label}
                </m.button>
              ))}
            </nav>

            {/* Espaçador Dinâmico Direito */}
            <div 
              className={`flex-1 min-w-4 w-full ${spacerTransition}`} 
              style={{ maxWidth: scrolled ? "44px" : "260px" }} 
            />

            <m.button
              type="button"
              variants={itemVariants as any}
              onClick={() => handleNav("contato", false)}
              className="px-5 xl:px-7 py-2.5 text-[0.84rem] xl:text-[0.85rem] font-medium rounded-full tracking-[-0.005em] whitespace-nowrap shrink-0 cursor-pointer border bg-[var(--c-primary)] text-white hover:bg-[var(--c-primary-hover)] border-[var(--c-primary)] transition-colors duration-300 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--c-accent-hover)]"
            >
              Agendar Consulta
            </m.button>
          </m.div>

          {/* MOBILE HEADER */}
          <div className="lg:hidden flex items-center justify-between gap-3 w-full">
            <button
              type="button"
              onClick={goHome}
              className="flex items-center gap-2.5 sm:gap-3 min-w-0 cursor-pointer text-left active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c-primary)] rounded-sm"
            >
              <img
                src={clinica.logoUrl}
                alt="Logo Vivere Odontologia"
                width={40}
                height={40}
                decoding="async"
                className="h-9 md:h-10 w-auto object-contain shrink-0"
              />
              <div className="flex flex-col text-[var(--c-text-main)] tracking-[-0.02em] font-normal leading-none" style={serif}>
                <span className="text-[1.06rem] sm:text-[1.15rem] leading-[1.06]">Vivere</span>
                <span className="text-[1.06rem] sm:text-[1.15rem] leading-[1.06]">Odontologia</span>
              </div>
            </button>
            <div className="relative z-20 -mr-2 shrink-0 flex items-center justify-center min-w-[44px] min-h-[44px]">
              <Hamburger
                toggled={menuOpen}
                toggle={setMenuOpen}
                size={22}
                duration={0.4}
                color="var(--c-primary)"
                label={menuOpen ? "Fechar menu" : "Abrir menu"}
              />
            </div>
          </div>
        </div>

        {/* MENU DESDOBRÁVEL DO MOBILE (Animado com Framer Motion + Safe Area) */}
        <AnimatePresence>
          {menuOpen && (
            <m.nav
              aria-label="Menu Mobile"
              variants={mobileMenuVariants as any}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="lg:hidden w-full bg-[#FFFFFF] shadow-2xl border-t border-[rgba(var(--c-primary-rgb),0.06)] overflow-hidden"
            >
              <div className="py-3 px-5 sm:px-6 md:px-10 pb-[max(1.75rem,env(safe-area-inset-bottom,1.75rem))] flex flex-col max-h-[calc(100dvh-var(--header-h)-env(safe-area-inset-top,0px))] overflow-y-auto overscroll-y-contain">
                {navLinks.map((link) => (
                  <m.button 
                    type="button"
                    variants={mobileLinkVariants as any}
                    key={link.href} 
                    onTouchStart={link.isPage ? () => preloadRoute(link.href) : undefined}
                    onClick={() => handleNav(link.href, link.isPage)} 
                    style={serif}
                    className="group w-full flex items-center justify-between text-left text-[1.35rem] sm:text-[1.48rem] font-normal text-[var(--c-text-main)] py-3.5 min-h-[48px] border-b border-[rgba(var(--c-primary-rgb),0.08)] tracking-[-0.015em] cursor-pointer active:text-[var(--c-accent-hover)] transition-colors"
                  >
                    <span>{link.label}</span>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="text-[var(--c-text-light)] group-active:text-[var(--c-accent-hover)] shrink-0"
                    >
                      {link.isPage ? (
                        <>
                          <path d="M7 17L17 7" />
                          <path d="M8 7h9v9" />
                        </>
                      ) : (
                        <path d="M9 18l6-6-6-6" />
                      )}
                    </svg>
                  </m.button>
                ))}
                <m.button 
                  type="button"
                  variants={mobileLinkVariants as any}
                  onClick={() => handleNav("contato", false)} 
                  className="mt-5 px-5 py-3.5 min-h-[48px] text-[0.92rem] font-medium text-center rounded-full tracking-[-0.005em] transition-[background-color,transform] duration-200 bg-[var(--c-primary)] text-white active:scale-[0.98] hover:bg-black cursor-pointer block shadow-md"
                >
                  Agendar Consulta
                </m.button>
                <div className="mt-4 pt-3 flex items-center justify-between gap-2 text-[0.76rem] text-[var(--c-text-muted)]">
                  <span>{clinica.endereco.bairroCidade}</span>
                  <span className="tabular-nums">{clinica.contato.telefoneLabel}</span>
                </div>
              </div>
            </m.nav>
          )}
        </AnimatePresence>
      </header>
      
      {/* Overlay do menu mobile: quando fechado fica "invisible" (após o fade), para o navegador
          não manter um backdrop-blur de tela cheia sendo calculado o tempo todo */}
      <div
        className={`fixed inset-0 bg-[rgba(var(--c-primary-rgb),0.35)] backdrop-blur-sm z-[9997] lg:hidden transition-[opacity,visibility] duration-300 ${menuOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}`}
        onClick={() => setMenuOpen(false)}
      />
    </>
  );
});
