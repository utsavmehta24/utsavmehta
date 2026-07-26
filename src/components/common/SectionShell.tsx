import type { ReactNode } from "react";

interface SectionShellProps {
  id: string;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
}

export function SectionShell({ id, children, className = "", containerClassName = "" }: SectionShellProps) {
  return (
    <section id={id} className={`section-shell ${className}`.trim()}>
      <div className={`section-shell__container ${containerClassName}`.trim()}>{children}</div>

      <style>{`
        .section-shell {
          width: 100%;
          padding: 8rem 2rem;
          scroll-margin-top: 7rem;
        }

        .section-shell__container {
          max-width: 1400px;
          margin: 0 auto;
        }

        @media (max-width: 768px) {
          .section-shell {
            padding: 5.5rem 1.25rem;
          }
        }
      `}</style>
    </section>
  );
}
