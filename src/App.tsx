import { Suspense, useCallback, useEffect, useState } from "react";
import { Header } from "./components/sections/Header";
import { Hero } from "./components/sections/Hero";
import { About } from "./components/sections/About";
import { Methodology } from "./components/sections/Methodology";
import { Infrastructure } from "./components/sections/Infrastructure";
import { Reviews } from "./components/sections/Reviews";
import { ResultsCTA } from "./components/sections/ResultsCTA";
import { FAQ } from "./components/sections/FAQ";
import { Location } from "./components/sections/Location";
import { Contact } from "./components/sections/Contact";
import { Footer } from "./components/sections/Footer";
import { FloatingWhatsApp } from "./components/ui/FloatingWhatsApp";
import { useScrollReveal } from "./hooks/useScrollReveal";
import {
  LazyResultsPage,
  LazySpecialistPage,
  preloadHomeGallery,
  preloadRoute,
} from "./lib/routes";

// Se o visitante abriu diretamente uma rota interna pela URL, inicia o chunk imediatamente
if (typeof window !== "undefined" && /resultados|especialista/.test(window.location.pathname)) {
  preloadRoute(window.location.pathname);
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [displayPath, setDisplayPath] = useState(window.location.pathname);
  const [stage, setStage] = useState<"in" | "out" | "done">("done");

  useScrollReveal(displayPath);

  useEffect(() => {
    const onLocationChange = () => setCurrentPath(window.location.pathname);
    window.addEventListener("popstate", onLocationChange);

    const handleInternalNav = (e: Event) => {
      const path = (e as CustomEvent<string>).detail;
      if (path === window.location.pathname) return;
      window.history.pushState({}, "", path);
      setCurrentPath(path);
    };

    window.addEventListener("navigate", handleInternalNav);

    return () => {
      window.removeEventListener("popstate", onLocationChange);
      window.removeEventListener("navigate", handleInternalNav);
    };
  }, []);

  // Pré-carrega chunks e decodifica imagens na GPU em segundo plano quando o navegador fica ocioso
  useEffect(() => {
    const prefetch = () => {
      const idle =
        window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 900));
      idle(() => {
        preloadHomeGallery();
        preloadRoute("/especialista");
        preloadRoute("/resultados");
      });
    };
    if (document.readyState === "complete") prefetch();
    else window.addEventListener("load", prefetch, { once: true });
    return () => window.removeEventListener("load", prefetch);
  }, []);

  // Transição de página coordenada com o pré-carregamento do chunk + imagens (zero flash)
  useEffect(() => {
    if (currentPath === displayPath) return;

    let cancelled = false;
    setStage("out");

    const minFadeOut = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 220);
    });

    Promise.all([minFadeOut, preloadRoute(currentPath)]).then(() => {
      if (cancelled) return;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      setDisplayPath(currentPath);
      setStage("in");
    });

    return () => {
      cancelled = true;
    };
  }, [currentPath, displayPath]);

  // Garante limpeza de will-change/transform ao fim do fade-in (mesmo em reduced-motion)
  useEffect(() => {
    if (stage !== "in") return;
    const fallback = window.setTimeout(() => {
      setStage("done");
      window.dispatchEvent(new Event("page-transition-done"));
    }, 420);
    return () => window.clearTimeout(fallback);
  }, [stage]);

  const goTo = useCallback((id: string) => {
    if (id.startsWith("/")) {
      window.dispatchEvent(new CustomEvent("navigate", { detail: id }));
      return;
    }
    if (window.location.pathname !== "/") {
      window.dispatchEvent(new CustomEvent("navigate", { detail: "/" }));
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 280);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  let transitionClass = "";
  if (stage === "out") transitionClass = "page-transition-out";
  if (stage === "in") transitionClass = "page-transition-in";

  const handleAnimationEnd = (e: React.AnimationEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (stage === "in") {
      setStage("done");
      window.dispatchEvent(new Event("page-transition-done"));
    }
  };

  return (
    <>
      <Header goTo={goTo} />

      <div
        className={transitionClass}
        onAnimationEnd={handleAnimationEnd}
        style={{ position: "relative" }}
      >
        <Suspense fallback={null}>
          {displayPath.includes("resultados") ? (
            <LazyResultsPage goTo={goTo} />
          ) : displayPath.includes("especialista") ? (
            <LazySpecialistPage />
          ) : (
            <main>
              <Hero goTo={goTo} />
              <About />
              <Methodology />
              <Infrastructure />
              <Reviews />
              <ResultsCTA />
              <FAQ />
              <Location />
              <Contact />
            </main>
          )}
        </Suspense>
      </div>

      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
