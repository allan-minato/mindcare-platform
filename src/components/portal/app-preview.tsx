"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";

import { PhoneScreen, type Screen } from "@/components/portal/app-preview-screens";
import { IconCalendar, IconCheck, IconSparkles, IconWallet } from "@/components/portal/icons";

/* ==========================================================================
   Prévia do app no celular: um aparelho em 3D (camadas empilhadas fazem a
   espessura), girado com o dedo ou o mouse, e as telas do app funcionando
   por dentro com os dados da própria profissional. Só demonstração: nada
   do que se toca aqui é salvo.
   ========================================================================== */

const SCREENS: { id: Screen; label: string; hint: string }[] = [
  { id: "hoje", label: "Hoje", hint: "O dia em uma tela" },
  { id: "agenda", label: "Agenda", hint: "Sessões e presença" },
  { id: "lancar", label: "Lançar", hint: "Em poucos toques" },
  { id: "financas", label: "Finanças", hint: "O mês no bolso" },
  { id: "perfil", label: "Perfil", hint: "Site e ajustes" },
];

const LAYERS = 12;

export function AppPreview({
  name,
  firstName,
  specialty,
  photoUrl,
  siteHost,
  storageKey,
}: {
  name: string;
  firstName: string;
  specialty: string | null;
  photoUrl: string | null;
  siteHost: string | null;
  storageKey: string;
}) {
  const [screen, setScreen] = useState<Screen>("hoje");
  const [rot, setRot] = useState({ x: -6, y: -22 });
  // "spin": giro longo (chips); "settle": acomodar depois de arrastar.
  const [motion, setMotion] = useState<"spin" | "settle" | null>(null);
  const [touched, setTouched] = useState(false);
  const drag = useRef<{ id: number; x: number; y: number; rx: number; ry: number; active: boolean; onScreen: boolean } | null>(null);
  const eatClick = useRef(false);
  const [dragging, setDragging] = useState(false);

  // Lado que está virado para a frente: as telas só respondem de frente.
  const facing = ((((rot.y % 360) + 540) % 360) - 180);
  const showingBack = Math.abs(facing) > 90;

  const turn = (x: number, y: number) => {
    setTouched(true);
    setMotion("spin");
    setRot({ x, y });
  };
  const toFront = () => turn(-6, Math.round(rot.y / 360) * 360 - 18);

  /* Um toque parado é sempre clique; só vira giro quando o dedo anda
     DRAG_START px. Em cima da tela, arrastar na vertical rola a tela. */
  const DRAG_START = 7;
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      rx: rot.x,
      ry: rot.y,
      active: false,
      onScreen: Boolean((e.target as HTMLElement).closest(".ap-view")),
    };
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.active) {
      if (Math.hypot(dx, dy) < DRAG_START) return;
      if (d.onScreen && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      d.active = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
      setTouched(true);
      setMotion(null);
    }
    setRot({
      x: Math.max(-28, Math.min(28, d.rx - dy * 0.25)),
      y: d.ry + dx * 0.45,
    });
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.active) return;
    setDragging(false);
    // O clique que o navegador dispara ao soltar não vale como toque.
    eatClick.current = true;
    window.setTimeout(() => (eatClick.current = false), 0);
    // Acomoda de frente ou de costas, levemente inclinado.
    setRot((r) => {
      const n = Math.round(r.y / 180);
      const back = Math.abs(n) % 2 === 1;
      return { x: -5, y: n * 180 + (back ? 16 : -16) };
    });
    setMotion("settle");
  };
  const onClickCapture = (e: ReactMouseEvent) => {
    if (eatClick.current) {
      e.stopPropagation();
      e.preventDefault();
      eatClick.current = false;
      return;
    }
    // De costas, um toque vira o celular de frente.
    if (showingBack && !(e.target as HTMLElement).closest(".ap-side")) {
      e.stopPropagation();
      toFront();
    }
  };

  return (
    <div className="ap">
      <div
        className="ap-stage"
        data-dragging={dragging ? "true" : undefined}
        data-idle={!touched ? "true" : undefined}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClickCapture={onClickCapture}
      >
        <div className="ap-glow" aria-hidden="true" />
        <div className="ap-tilt">
          <div
            className="ap-phone"
            data-motion={motion ?? undefined}
            style={{ transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
            onTransitionEnd={(e) => {
              if (e.target === e.currentTarget) setMotion(null);
            }}
          >
            {Array.from({ length: LAYERS }, (_, i) => (
              <span key={i} className="ap-layer" style={{ transform: `translateZ(${-i - 1}px)` }} aria-hidden="true" />
            ))}
            <span className="ap-key ap-key-action" aria-hidden="true" />
            <span className="ap-key ap-key-vol1" aria-hidden="true" />
            <span className="ap-key ap-key-vol2" aria-hidden="true" />
            <span className="ap-key ap-key-power" aria-hidden="true" />
            <span className="ap-key ap-key-cam" aria-hidden="true" />

            <div className="ap-back" aria-hidden="true">
              <span className="ap-cams">
                <i />
                <i />
                <i />
                <b />
              </span>
              <span className="ap-back-logo">
                Mind<em>Care</em>
              </span>
            </div>

            <div className="ap-front">
              <PhoneScreen
                screen={screen}
                onScreen={setScreen}
                inert={showingBack}
                name={name}
                firstName={firstName}
                specialty={specialty}
                photoUrl={photoUrl}
                siteHost={siteHost}
                storageKey={storageKey}
              />
              <span className="ap-glare" aria-hidden="true" />
            </div>
          </div>
        </div>
        <div className="ap-floor" aria-hidden="true" />
        <p className="ap-drag-hint" aria-hidden="true">
          Arraste para girar · toque para usar
        </p>
      </div>

      <aside className="ap-side">
        <span className="ap-kicker">
          <IconSparkles size={13} /> Prévia · em construção
        </span>
        <h2>O MindCare no seu bolso</h2>
        <p>
          O app junta o dia do consultório numa tela só: as sessões, o que entrou e o que falta resolver. Os números
          que aparecem aqui são os seus, do Financeiro.
        </p>

        <div className="ap-chips" role="tablist" aria-label="Telas do app">
          {SCREENS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={screen === s.id}
              onClick={() => {
                setScreen(s.id);
                if (showingBack) toFront();
              }}
            >
              <strong>{s.label}</strong>
              <small>{s.hint}</small>
            </button>
          ))}
        </div>

        <ul className="ap-features">
          <li>
            <IconCalendar size={16} />
            <span>
              <strong>Agenda com presença</strong> marcou a sessão como realizada, ela já entra como receita.
            </span>
          </li>
          <li>
            <IconWallet size={16} />
            <span>
              <strong>Lançar em poucos toques</strong> entre uma sessão e outra, sem abrir o computador.
            </span>
          </li>
          <li>
            <IconCheck size={16} />
            <span>
              <strong>Avisos na hora certa</strong> sessão chegando, conta para confirmar, recibo para emitir.
            </span>
          </li>
        </ul>
        <p className="ap-note">Prévia para mostrar a ideia. Tocar nas telas não salva nada.</p>
      </aside>
    </div>
  );
}
