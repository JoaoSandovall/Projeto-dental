import { memo, useState } from "react";
import { Section } from "../ui/Section";
import { serif, globalData } from "../../data/content";

export const FAQ = memo(function FAQ() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  return (
    <Section>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <div className="reveal text-center mb-8 sm:mb-14 md:mb-[4.5rem]">
          <h2
            style={serif}
            className="font-normal text-[clamp(2rem,1.3rem+2.5vw,3.4rem)] leading-[1.06] tracking-[-0.025em] text-[var(--c-text-main)]"
          >
            {globalData.faq.title}
          </h2>
        </div>
        <div className="stagger-children">
          {globalData.faq.list.map((faq, i) => (
            <div key={i} className="reveal faq-item" style={{ borderBottom: "1px solid rgba(var(--c-primary-rgb),0.1)" }}>
              <button
                type="button"
                aria-expanded={activeFaq === i}
                onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                style={{ touchAction: "manipulation" }}
                className="w-full min-h-[56px] flex items-center justify-between gap-4 py-5 sm:py-6 md:py-7 bg-transparent border-0 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-primary)] rounded-sm"
              >
                <span className="min-w-0 text-[1rem] sm:text-[1.05rem] font-medium leading-snug transition-colors duration-300" style={{ color: activeFaq === i ? "var(--c-accent-hover)" : "var(--c-text-main)" }}>
                  {faq.q}
                </span>
                <span aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--c-accent)", opacity: activeFaq === i ? 1 : 0.5, flexShrink: 0, width: 28, height: 28, transition: "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease", transform: activeFaq === i ? "rotate(135deg)" : "rotate(0deg)" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                </span>
              </button>
              <div style={{ display: "grid", gridTemplateRows: activeFaq === i ? "1fr" : "0fr", transition: "grid-template-rows 0.5s cubic-bezier(0.22, 1, 0.36, 1)" }}>
                <div style={{ overflow: "hidden" }}>
                  <p className="max-w-xl" style={{ paddingBottom: "1.5rem", color: "var(--c-text-muted)", fontSize: "0.96rem", lineHeight: 1.7, fontWeight: 400, opacity: activeFaq === i ? 1 : 0, transform: activeFaq === i ? "translateY(0)" : "translateY(-10px)", transition: "opacity 0.4s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)" }}>
                    {faq.a}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
});
