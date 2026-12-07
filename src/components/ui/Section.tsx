import type { ReactNode, CSSProperties } from "react";

interface SectionProps {
  children: ReactNode;
  id?: string;
  className?: string;
  style?: CSSProperties;
}

export function Section({ children, id, className = "", style }: SectionProps) {
  return (
    <section
      id={id}
      className={`py-14 sm:py-24 md:py-32 px-5 sm:px-6 md:px-10 lg:px-12 xl:px-20 scroll-mt-20 sm:scroll-mt-24 xl:scroll-mt-28 ${className}`}
      style={style}
    >
      {children}
    </section>
  );
}