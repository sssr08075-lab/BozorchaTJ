"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { MarketplaceTopBar } from "@/components/marketplace-topbar";

type InnerPageProps = {
  title: string;
  description: string;
  active?: string;
  children?: ReactNode;
};

export function InnerPage({ title, description, active = "/catalog", children }: InnerPageProps) {
  return (
    <main className="market-shell inner-shell">
      <MarketplaceTopBar />
      <section className="inner-content">
        <div className="inner-heading">
          <Link className="inner-heading__home" href="/" aria-label="Ба саҳифаи асосӣ">⌂</Link>
          <span className="inner-heading__ornament" aria-hidden="true">✺</span>
          <div><p>BOZORCHA TJ</p><h1>{title}</h1><span>{description}</span></div>
        </div>
        {children}
      </section>
      <BottomNav active={active} />
    </main>
  );
}
