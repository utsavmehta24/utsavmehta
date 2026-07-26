import type { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  children?: ReactNode;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className = "",
  children,
}: SectionHeadingProps) {
  const alignmentClass = align === "center" ? "section-heading--center" : "";

  return (
    <div className={`section-heading ${alignmentClass} ${className}`.trim()}>
      {eyebrow ? <span className="section-heading__eyebrow">{eyebrow}</span> : null}
      <h2 className="section-heading__title">{title}</h2>
      {description ? <p className="section-heading__description">{description}</p> : null}
      {children}

      <style>{`
        .section-heading {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 3rem;
        }

        .section-heading--center {
          align-items: center;
          text-align: center;
        }

        .section-heading__eyebrow {
          color: var(--accent);
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          display: block;
          width: fit-content;
          padding: 0.35rem 0.75rem;
          border: 1px solid rgba(99, 102, 241, 0.18);
          border-radius: 999px;
          background: rgba(99, 102, 241, 0.08);
        }

        .section-heading__title {
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(2rem, 4vw, 3.5rem);
          color: var(--text-primary);
          margin: 0;
          letter-spacing: 0;
        }

        .section-heading__description {
          color: var(--text-secondary);
          max-width: 680px;
          font-size: 1rem;
          line-height: 1.6;
          margin: 0;
        }
      `}</style>
    </div>
  );
}
