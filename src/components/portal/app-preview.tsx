"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";

import { useLedger } from "@/components/gestao/financeiro/ledger-store";
import { pendingFor } from "@/components/gestao/financeiro/pending";
import {
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconSparkles,
  IconUser,
  IconWallet,
} from "@/components/portal/icons";
import { addMonths, monthName, monthShort, monthTotals } from "@/lib/gestao/financeiro-ledger";

/* ==========================================================================
   Prévia do app no celular: um aparelho em 3D (camadas empilhadas fazem a
   espessura), girado com o dedo ou o mouse, e as telas do app funcionando
   por dentro com os dados da própria profissional. Só demonstração: nada
   do que se toca aqui é salvo.
   ========================================================================== */

type Screen = "hoje" | "agenda" | "lancar" | "financas" | "perfil";

const SCREENS: { id: Screen; label: string; hint: string }[] = [
  { id: "hoje", label: "Hoje", hint: "O dia em uma tela" },
  { id: "agenda", label: "Agenda", hint: "Sessões e presença" },
  { id: "lancar", label: "Lançar", hint: "Receita em 2 toques" },
  { id: "financas", label: "Finanças", hint: "O mês no bolso" },
  { id: "perfil", label: "Perfil", hint: "Seu site e artigos" },
];

const SESSIONS = [
  { id: "s1", time: "08:00", name: "Camila Duarte", kind: "Particular", value: 300 },
  { id: "s2", time: "09:00", name: "Rafael Moreira", kind: "Pacote", value: 300 },
  { id: "s3", time: "10:30", name: "Lívia Campos", kind: "Convênio", value: 180 },
  { id: "s4", time: "14:00", name: "Bruno Teixeira", kind: "Particular", value: 300 },
  { id: "s5", time: "15:00", name: "Ana Beatriz Lima", kind: "Particular", value: 300 },
];

const LAYERS = 12;
const noopSubscribe = () => () => {};
const clockNow = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

function brl(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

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
  const [spinning, setSpinning] = useState(false);
  const [touched, setTouched] = useState(false);
  const drag = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const turn = (x: number, y: number) => {
    setTouched(true);
    setSpinning(true);
    setRot({ x, y });
  };

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest(".ap-screen")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y };
    setDragging(true);
    setTouched(true);
    setSpinning(false);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    setRot({
      x: Math.max(-28, Math.min(28, d.rx - (e.clientY - d.y) * 0.25)),
      y: d.ry + (e.clientX - d.x) * 0.45,
    });
  };
  const onUp = () => {
    drag.current = null;
    setDragging(false);
  };

  // Lado que está virado para a frente: as telas só respondem de frente.
  const facing = ((((rot.y % 360) + 540) % 360) - 180);
  const showingBack = Math.abs(facing) > 90;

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
      >
        <div className="ap-glow" aria-hidden="true" />
        <div className="ap-tilt">
          <div
            className="ap-phone"
            data-spin={spinning ? "true" : undefined}
            style={{ transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
            onTransitionEnd={() => setSpinning(false)}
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
          Arraste para girar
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
                if (showingBack) turn(-6, Math.round(rot.y / 360) * 360 - 22);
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
              <strong>Lançar em 2 toques</strong> do lado do consultório, sem abrir o computador.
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

/* --------------------------------------------------------------------------
   A tela do celular: barra de status, ilha, telas e barra de abas
   -------------------------------------------------------------------------- */
function PhoneScreen({
  screen,
  onScreen,
  inert,
  name,
  firstName,
  specialty,
  photoUrl,
  siteHost,
  storageKey,
}: {
  screen: Screen;
  onScreen: (s: Screen) => void;
  inert: boolean;
  name: string;
  firstName: string;
  specialty: string | null;
  photoUrl: string | null;
  siteHost: string | null;
  storageKey: string;
}) {
  const clock = useSyncExternalStore(noopSubscribe, clockNow, () => "9:41");
  const L = useLedger(storageKey);
  const [done, setDone] = useState<string[]>(["s1"]);
  const [toast, setToast] = useState<string | null>(null);
  const [notif, setNotif] = useState(false);

  // Uma notificação chega pouco depois de abrir, como no app de verdade.
  useEffect(() => {
    const show = window.setTimeout(() => setNotif(true), 2200);
    const hide = window.setTimeout(() => setNotif(false), 9000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const t = monthTotals(L.entries, L.todayYm);
  const month = monthName(L.todayYm);
  const bars = [-4, -3, -2, -1, 0].map((n) => {
    const ym = addMonths(L.todayYm, n);
    return { ym, label: monthShort(ym), net: monthTotals(L.entries, ym).net };
  });
  const maxNet = Math.max(1, ...bars.map((b) => b.net));
  const pending = pendingFor(L);
  const sessionsDone = SESSIONS.filter((s) => done.includes(s.id));
  const today = sessionsDone.reduce((s, x) => s + x.value, 0);
  const next = SESSIONS.find((s) => !done.includes(s.id));

  return (
    <div className="ap-screen" data-screen={screen} inert={inert}>
      <div className="ap-status">
        <span>{clock}</span>
        <span className="ap-island" aria-hidden="true" />
        <span className="ap-status-icons" aria-hidden="true">
          <i className="ap-signal" />
          <i className="ap-wifi" />
          <i className="ap-battery" />
        </span>
      </div>

      <button
        type="button"
        className="ap-notif"
        data-show={notif ? "true" : undefined}
        onClick={() => {
          setNotif(false);
          onScreen("agenda");
        }}
      >
        <span className="ap-notif-icon">M</span>
        <span className="ap-notif-text">
          <strong>MindCare · agora</strong>
          <span>{next ? `Sessão com ${next.name} às ${next.time}.` : "Todas as sessões de hoje foram realizadas."}</span>
        </span>
      </button>

      <div className="ap-view" key={screen}>
        {screen === "hoje" ? (
          <>
            <header className="ap-hello">
              <Avatar name={name} photoUrl={photoUrl} />
              <span>
                <small>Olá,</small>
                <strong>{firstName}</strong>
              </span>
            </header>
            <button type="button" className="ap-card ap-card-dark" onClick={() => onScreen("financas")}>
              <small>Ficou com você · {month}</small>
              <strong>{brl(t.net)}</strong>
              <span className="ap-mini-bars" aria-hidden="true">
                {bars.map((b, i) => (
                  <i
                    key={b.ym}
                    data-now={i === bars.length - 1 ? "true" : undefined}
                    style={{ height: `${Math.max(6, (Math.max(0, b.net) / maxNet) * 100)}%` }}
                  />
                ))}
              </span>
            </button>
            <div className="ap-row2">
              <button type="button" className="ap-card" onClick={() => onScreen("agenda")}>
                <small>Sessões hoje</small>
                <strong>
                  {sessionsDone.length}/{SESSIONS.length}
                </strong>
              </button>
              <button type="button" className="ap-card" onClick={() => onScreen("lancar")}>
                <small>Lançar</small>
                <strong className="ap-plus">＋</strong>
              </button>
            </div>
            <p className="ap-section">Para resolver</p>
            {pending.length ? (
              pending.map((p) => (
                <button key={p.id} type="button" className="ap-list-item" onClick={() => setToast(`${p.cta}: no app de verdade abre direto aqui`)}>
                  <i className="ap-dot" />
                  <span>{p.title}</span>
                  <IconArrowRight size={12} />
                </button>
              ))
            ) : (
              <p className="ap-empty">Tudo em dia.</p>
            )}
          </>
        ) : null}

        {screen === "agenda" ? (
          <>
            <header className="ap-title">
              <small>Hoje</small>
              <strong>Agenda</strong>
            </header>
            <p className="ap-sub">
              {sessionsDone.length} de {SESSIONS.length} realizadas · {brl(today)} no financeiro
            </p>
            <ul className="ap-sessions">
              {SESSIONS.map((s) => {
                const ok = done.includes(s.id);
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      data-done={ok ? "true" : undefined}
                      onClick={() => {
                        setDone((list) => (ok ? list.filter((x) => x !== s.id) : [...list, s.id]));
                        if (!ok) setToast(`+ ${brl(s.value)} entrou no financeiro`);
                      }}
                    >
                      <span className="ap-time">{s.time}</span>
                      <span className="ap-who">
                        <strong>{s.name}</strong>
                        <small>{s.kind}</small>
                      </span>
                      <span className="ap-check" aria-label={ok ? "Realizada" : "Marcar como realizada"}>
                        {ok ? <IconCheck size={12} /> : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}

        {screen === "lancar" ? <LaunchPad onDone={(msg) => setToast(msg)} /> : null}

        {screen === "financas" ? (
          <>
            <header className="ap-title">
              <small>{month.charAt(0).toUpperCase() + month.slice(1)}</small>
              <strong>Finanças</strong>
            </header>
            <div className="ap-card ap-card-dark ap-fin-hero">
              <small>Ficou com você</small>
              <strong>{brl(t.net)}</strong>
              <span>Entrou {brl(t.gross)}</span>
            </div>
            <div className="ap-fin-bars" aria-hidden="true">
              {bars.map((b, i) => (
                <span key={b.ym} data-now={i === bars.length - 1 ? "true" : undefined}>
                  <i style={{ height: `${Math.max(6, (Math.max(0, b.net) / maxNet) * 100)}%` }} />
                  <small>{b.label}</small>
                </span>
              ))}
            </div>
            <ul className="ap-cats">
              {[
                { label: "Impostos", value: t.cats.impostos, c: "#e0a458" },
                { label: "Equipe", value: t.cats.funcionarios, c: "#7fa6d6" },
                { label: "Clínica", value: t.cats.manutencao, c: "#d98b6a" },
                { label: "Carreira", value: t.cats.carreira, c: "#b896d6" },
              ].map((c) => (
                <li key={c.label}>
                  <i style={{ background: c.c }} />
                  <span>{c.label}</span>
                  <b>{brl(c.value)}</b>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        {screen === "perfil" ? (
          <>
            <div className="ap-profile">
              <Avatar name={name} photoUrl={photoUrl} big />
              <strong>{name}</strong>
              {specialty ? <small>{specialty}</small> : null}
            </div>
            <div className="ap-card">
              <small>Seu site</small>
              <strong className="ap-host">{siteHost ?? "ainda não publicado"}</strong>
            </div>
            <button type="button" className="ap-btn ap-btn-primary" onClick={() => setToast("Novo artigo: no app de verdade abre o editor")}>
              ＋ Novo artigo
            </button>
            <button type="button" className="ap-btn" onClick={() => setToast("Abre o seu site no navegador do celular")}>
              Ver meu site
            </button>
          </>
        ) : null}
      </div>

      {toast ? (
        <div className="ap-toast" role="status">
          {toast}
        </div>
      ) : null}

      <nav className="ap-tabs" aria-label="Abas do app">
        {(
          [
            { id: "hoje", label: "Hoje", icon: IconSparkles },
            { id: "agenda", label: "Agenda", icon: IconCalendar },
            { id: "lancar", label: "", icon: null },
            { id: "financas", label: "Finanças", icon: IconWallet },
            { id: "perfil", label: "Perfil", icon: IconUser },
          ] as const
        ).map((tab) =>
          tab.icon ? (
            <button key={tab.id} type="button" data-active={screen === tab.id ? "true" : undefined} onClick={() => onScreen(tab.id)}>
              <tab.icon size={16} />
              <span>{tab.label}</span>
            </button>
          ) : (
            <button key={tab.id} type="button" className="ap-tab-plus" aria-label="Lançar" onClick={() => onScreen("lancar")}>
              ＋
            </button>
          ),
        )}
      </nav>
      <span className="ap-home-bar" aria-hidden="true" />
    </div>
  );
}

function Avatar({ name, photoUrl, big = false }: { name: string; photoUrl: string | null; big?: boolean }) {
  return (
    <span className="ap-avatar" data-big={big ? "true" : undefined}>
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- foto da própria profissional, já servida pelo storage
        <img src={photoUrl} alt="" />
      ) : (
        initials(name)
      )}
    </span>
  );
}

/* Teclado de lançar: entrou ou saiu, valor digitado e "Lançar" (só prévia). */
function LaunchPad({ onDone }: { onDone: (msg: string) => void }) {
  const [kind, setKind] = useState<"in" | "out">("in");
  const [digits, setDigits] = useState("300");
  const value = Number(digits || "0");
  const press = (k: string) => {
    if (k === "⌫") setDigits((d) => d.slice(0, -1));
    else setDigits((d) => (d.length >= 6 ? d : (d === "0" ? "" : d) + k));
  };

  return (
    <>
      <header className="ap-title">
        <small>Novo lançamento</small>
        <strong>Lançar</strong>
      </header>
      <div className="ap-seg" role="radiogroup" aria-label="Entrou ou saiu">
        <button type="button" role="radio" aria-checked={kind === "in"} onClick={() => setKind("in")}>
          Entrou
        </button>
        <button type="button" role="radio" aria-checked={kind === "out"} onClick={() => setKind("out")}>
          Saiu
        </button>
      </div>
      <p className="ap-amount" data-kind={kind}>
        {brl(value)}
      </p>
      <div className="ap-keys">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "⌫"].map((k) => (
          <button key={k} type="button" onClick={() => press(k)}>
            {k}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="ap-btn ap-btn-primary"
        disabled={!value}
        onClick={() => {
          onDone(`${kind === "in" ? "Entrada" : "Saída"} de ${brl(value)} lançada (prévia)`);
          setDigits("");
        }}
      >
        Lançar {kind === "in" ? "entrada" : "saída"}
      </button>
    </>
  );
}
