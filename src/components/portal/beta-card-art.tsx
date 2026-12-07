import type { BetaModuleSlug } from "@/lib/roadmap/beta-modules";

/**
 * Miniaturas decorativas dos cards da Central BETA: um "recorte" de cada
 * tela feito só com formas, nas cores do módulo. Puramente visual
 * (aria-hidden); o texto do card é que descreve o módulo.
 */
export function BetaCardArt({ slug }: { slug: BetaModuleSlug }) {
  return (
    <div className="bca-panel" aria-hidden="true">
      {renderArt(slug)}
    </div>
  );
}

function Line({ w, strong }: { w: string; strong?: boolean }) {
  return (
    <span
      className={`bca-line ${strong ? "bca-line-strong" : ""}`}
      style={{ width: w }}
    />
  );
}

function renderArt(slug: BetaModuleSlug) {
  switch (slug) {
    case "meu-dia":
      return (
        <div className="bca-stack">
          {[true, false, false].map((checked, i) => (
            <div key={i} className="bca-row">
              <span className={`bca-check ${checked ? "bca-check-on" : ""}`} />
              <div className="bca-col">
                <Line w={["70%", "82%", "58%"][i]!} strong />
                <Line w={["44%", "52%", "38%"][i]!} />
              </div>
            </div>
          ))}
        </div>
      );
    case "agendamento":
      return (
        <div className="bca-week">
          {[
            [1, 0, 1],
            [1, 1, 0],
            [0, 1, 1],
            [1, 0, 0],
            [1, 1, 1],
          ].map((col, i) => (
            <div key={i} className="bca-week-col">
              <span className="bca-week-head" />
              {col.map((on, j) => (
                <span
                  key={j}
                  className={`bca-slot ${on ? "bca-slot-on" : ""}`}
                />
              ))}
            </div>
          ))}
        </div>
      );
    case "whatsapp":
      return (
        <div className="bca-chat">
          <span className="bca-bubble bca-bubble-out" style={{ width: "72%" }} />
          <span className="bca-bubble bca-bubble-in" style={{ width: "56%" }} />
          <span className="bca-bubble bca-bubble-out" style={{ width: "64%" }} />
        </div>
      );
    case "contatos":
      return (
        <div className="bca-stack">
          {["Novo", "Conversa", "Agendado"].map((label, i) => (
            <div key={label} className="bca-row">
              <span className="bca-avatar" />
              <div className="bca-col">
                <Line w={["64%", "74%", "56%"][i]!} strong />
                <Line w="40%" />
              </div>
              <span className={`bca-pill bca-pill-${i}`} />
            </div>
          ))}
        </div>
      );
    case "crm":
      return (
        <div className="bca-board">
          {[3, 2, 2, 1].map((count, i) => (
            <div key={i} className="bca-board-col">
              <span className="bca-week-head" />
              {Array.from({ length: count }, (_, j) => (
                <span key={j} className="bca-card-mini" />
              ))}
            </div>
          ))}
        </div>
      );
    case "portal-paciente":
      return (
        <div className="bca-phone">
          <div className="bca-row">
            <span className="bca-avatar" />
            <Line w="58%" strong />
          </div>
          <span className="bca-tabs">
            <span className="bca-tab-on" />
            <span />
            <span />
          </span>
          <div className="bca-phone-card">
            <Line w="46%" />
            <Line w="78%" strong />
            <span className="bca-button" />
          </div>
        </div>
      );
    case "financeiro":
      return (
        <div className="bca-bars">
          {[42, 55, 50, 68, 76, 92].map((h, i) => (
            <span key={i} className="bca-bar" style={{ height: `${h}%` }} />
          ))}
        </div>
      );
    case "prontuario":
      return (
        <div className="bca-doc">
          <div className="bca-row">
            <Line w="48%" strong />
            <span className="bca-lock" />
          </div>
          <Line w="92%" />
          <Line w="86%" />
          <Line w="70%" />
          <span className="bca-note" />
        </div>
      );
    case "clinicas":
      return (
        <div className="bca-rooms">
          {[85, 62, 40].map((pct, i) => (
            <div key={i} className="bca-room">
              <Line w="60%" strong />
              <span className="bca-meter">
                <span style={{ width: `${pct}%` }} />
              </span>
            </div>
          ))}
        </div>
      );
  }
}
