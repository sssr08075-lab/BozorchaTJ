import Link from "next/link";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/bottom-nav";

type InnerPageProps = {
  title: string;
  description: string;
  active?: string;
  children?: ReactNode;
};

export function InnerPage({ title, description, active = "/catalog", children }: InnerPageProps) {
  return (
    <main className="market-shell inner-shell">
      <header className="inner-header">
        <Link className="back-link" href="/">← Ба асосӣ</Link>
        <Link className="inner-brand" href="/">BOZORCHA <span>TJ</span></Link>
      </header>
      <section className="inner-content">
        <div className="inner-heading">
          <span className="inner-heading__ornament" aria-hidden="true">✺</span>
          <div><p>BOZORCHA TJ</p><h1>{title}</h1><span>{description}</span></div>
        </div>
        {children}
      </section>
      <BottomNav active={active} />
    </main>
  );
}
