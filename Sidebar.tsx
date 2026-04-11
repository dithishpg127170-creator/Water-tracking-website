import type { ReactNode } from "react";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  gradient?: boolean;
};

export default function Card({ title, subtitle, children, gradient = false }: Props) {
  return (
    <article className={`feature-card ${gradient ? "gradient-card" : ""}`}>
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
      {children}
    </article>
  );
}
