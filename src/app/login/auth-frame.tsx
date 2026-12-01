import Link from "next/link";
import { Fraunces, Manrope } from "next/font/google";
import type { ReactNode } from "react";

import "@/components/marketing/marketing.css";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-marketing-display",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-marketing-sans",
});

/** Moldura das telas de acesso: entrar, ativar a conta e trocar a senha. */
export function AuthFrame({
  kicker,
  title,
  lead,
  children,
  footer,
}: {
  kicker: string;
  title: string;
  lead: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className={`${display.variable} ${sans.variable} marketing-root`}>
      <div className="marketing-login">
        <nav className="marketing-login-nav">
          <Link href="/" className="marketing-brand">
            Mind<em>Care</em>
          </Link>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <Link href="/apresentacao" className="marketing-btn marketing-btn-ghost">
              Apresentação
            </Link>
            <Link href="/" className="marketing-btn marketing-btn-ghost">
              Início
            </Link>
          </div>
        </nav>

        <main className="marketing-login-main">
          <div>
            <p className="marketing-login-kicker">{kicker}</p>
            <h1 className="marketing-login-title">{title}</h1>
            <p className="marketing-login-lead">{lead}</p>
          </div>

          {children}

          {footer ? <p className="marketing-login-alt">{footer}</p> : null}
        </main>
      </div>
    </div>
  );
}
