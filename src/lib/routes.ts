import { lazy } from "react";
import { globalData } from "../data/content";
import { preloadImage, srcSetFor } from "./img";

const SPECIALIST_HERO_SIZES =
  "(min-width: 1024px) 40vw, (min-width: 768px) 50vw, (min-width: 640px) 70vw, 92vw";

let resultsModulePromise: Promise<typeof import("../components/pages/ResultsPage")> | null = null;
let specialistModulePromise: Promise<typeof import("../components/pages/SpecialistPage")> | null = null;

export function importResultsPage() {
  if (!resultsModulePromise) {
    resultsModulePromise = import("../components/pages/ResultsPage");
  }
  return resultsModulePromise;
}

export function importSpecialistPage() {
  if (!specialistModulePromise) {
    specialistModulePromise = import("../components/pages/SpecialistPage");
  }
  return specialistModulePromise;
}

export const LazyResultsPage = lazy(() =>
  importResultsPage().then((m) => ({ default: m.ResultsPage }))
);

export const LazySpecialistPage = lazy(() =>
  importSpecialistPage().then((m) => ({ default: m.SpecialistPage }))
);

export function preloadRoute(path: string): Promise<unknown> {
  if (path.includes("resultados")) {
    const firstCase = globalData.results_page.cases[0];
    return Promise.all([
      importResultsPage(),
      firstCase ? preloadImage(firstCase.beforeImg) : Promise.resolve(),
      firstCase ? preloadImage(firstCase.afterImg) : Promise.resolve(),
    ]);
  }
  if (path.includes("especialista")) {
    const heroImg = globalData.specialties_page.hero.imgUrl;
    const timelineImgs = globalData.specialties_page.timeline.map((t) =>
      preloadImage(t.img, srcSetFor(t.img), "(min-width: 640px) 320px, 340px")
    );
    return Promise.all([
      importSpecialistPage(),
      preloadImage(heroImg, srcSetFor(heroImg), SPECIALIST_HERO_SIZES),
      ...timelineImgs,
    ]);
  }
  return Promise.resolve();
}

export function preloadHomeGallery(): Promise<unknown> {
  return Promise.all(
    globalData.about.gallery.map((item) => preloadImage(item.url))
  );
}
