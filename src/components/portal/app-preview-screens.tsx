"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

import { useLedger } from "@/components/gestao/financeiro/ledger-store";
import { pendingFor } from "@/components/gestao/financeiro/pending";
import {
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconClock,
  IconFileText,
  IconGlobe,
  IconMessageCircle,
  IconSparkles,
  IconUser,
  IconWallet,
} from "@/components/portal/icons";
import { addMonths, dayMonth, monthName, monthShort, monthTotals, periodMonths, sumTotals, ymOf } from "@/lib/gestao/financeiro-ledger";

/* ==========================================================================
   As telas do app dentro do celular da prévia. Os números do Financeiro são
   os da profissional; agenda, lembretes e ajustes são de demonstração e
   nada é salvo.
   ========================================================================== */

export type Screen = "hoje" | "agenda" | "lancar" | "financas" | "perfil";

type Status = "agendada" | "confirmada" | "realizada" | "falta";
type Session = { id: string; time: string; name: string; kind: string; mode: "Presencial" | "Online"; value: number };

const SESSIONS: Session[] = [
  { id: "s1", time: "08:00", name: "Camila Duarte", kind: "Particular", mode: "Presencial", value: 300 },
  { id: "s2", time: "09:00", name: "Rafael Moreira", kind: "Pacote", mode: "Online", value: 300 },
  { id: "s3", time: "10:30", name: "Lívia Campos", kind: "Convênio", mode: "Presencial", value: 180 },
  { id: "s4", time: "14:00", name: "Bruno Teixeira", kind: "Particular", mode: "Presencial", value: 300 },
  { id: "s5", time: "15:00", name: "Ana Beatriz Lima", kind: "Particular", mode: "Online", value: 300 },
];

const STATUS_LABEL: Record<Status, string> = {
  agendada: "Agendada",
  confirmada: "Confirmada",
  realizada: "Realizada",
  falta: "Faltou",
};

const IN_CATS = ["Particular", "Pacote", "Convênio"];
const OUT_CATS = ["Equipe", "Clínica", "Carreira", "Outras"];
const IN_HINTS = ["Sessão avulsa", "Pacote mensal", "Avaliação inicial"];
const OUT_HINTS = ["Aluguel da sala", "Conta de luz", "Supervisão"];
const WEEK = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const noopSubscribe = () => () => {};
const clockNow = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const nowParts = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getDay()}-${d.getHours()}`;
};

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

type Launch = { id: string; label: string; value: number; kind: "in" | "out"; cat: string };

export function PhoneScreen({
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
  const parts = useSyncExternalStore(noopSubscribe, nowParts, () => "2026-11-12-6-9");
  const L = useLedger(storageKey);
  const [status, setStatus] = useState<Record<string, Status>>({ s1: "realizada", s2: "confirmada", s3: "confirmada", s4: "agendada", s5: "agendada" });
  const [openSession, setOpenSession] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [nIdx, setNIdx] = useState(-1);
  const [nShow, setNShow] = useState(false);
  const [nHold, setNHold] = useState(false);
  const [launches, setLaunches] = useState<Launch[]>([]);
  const [dark, setDark] = useState(false);

  /* Notificações em fila: uma chega, fica ~4s e sai; ~2s depois vem a
     próxima. Param enquanto a folha da sessão está aberta ou o mouse está
     em cima da notificação. */
  const paused = nHold || openSession !== null || inert;
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(
      () => {
        if (nShow) setNShow(false);
        else {
          setNIdx((i) => i + 1);
          setNShow(true);
        }
      },
      nShow ? 4200 : nIdx < 0 ? 1500 : 2000,
    );
    return () => window.clearTimeout(t);
  }, [nShow, nIdx, paused]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2300);
    return () => window.clearTimeout(t);
  }, [toast]);

  const [y, m, d, dow, hour] = parts.split("-").map(Number) as [number, number, number, number, number];
  const next = SESSIONS.find((s) => status[s.id] !== "realizada" && status[s.id] !== "falta");
  const setSession = (id: string, st: Status) => {
    const s = SESSIONS.find((x) => x.id === id)!;
    setStatus((cur) => ({ ...cur, [id]: st }));
    setOpenSession(null);
    if (st === "realizada") setToast(`+ ${brl(s.value)} entrou no financeiro`);
    if (st === "falta") setToast(`Cobrança de ${brl(s.value)} pronta para enviar`);
  };

  const ctx = { L, status, next, firstName, name, photoUrl, specialty, siteHost, hour, y, m, d, dow };
  const notes = notificationsFor(ctx);
  const note = nIdx >= 0 ? notes[nIdx % notes.length]! : notes[0]!;
  const openNote = () => {
    setNShow(false);
    setNHold(false);
    onScreen(note.go);
    if (note.session) setOpenSession(note.session);
  };

  return (
    <div className="ap-screen" data-screen={screen} data-theme={dark ? "dark" : undefined} inert={inert}>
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
        key={nIdx}
        data-show={nShow ? "true" : undefined}
        data-tone={note.tone}
        tabIndex={nShow ? 0 : -1}
        aria-hidden={!nShow}
        onClick={openNote}
        onMouseEnter={() => setNHold(true)}
        onMouseLeave={() => setNHold(false)}
      >
        <span className="ap-notif-icon">{note.icon}</span>
        <span className="ap-notif-text">
          <span className="ap-notif-top">
            <strong>{note.app}</strong>
            <small>agora</small>
          </span>
          <b>{note.title}</b>
          <span>{note.text}</span>
        </span>
      </button>

      <div className="ap-view" key={screen}>
        {screen === "hoje" ? (
          <TodayView ctx={ctx} onScreen={onScreen} onOpen={(id) => { onScreen("agenda"); setOpenSession(id); }} onDone={(id) => setSession(id, "realizada")} onToast={setToast} />
        ) : null}
        {screen === "agenda" ? <AgendaView ctx={ctx} onOpen={setOpenSession} /> : null}
        {screen === "lancar" ? (
          <LaunchView
            onLaunch={(l) => setLaunches((list) => [l, ...list])}
            onScreen={onScreen}
          />
        ) : null}
        {screen === "financas" ? <FinanceView ctx={ctx} launches={launches} /> : null}
        {screen === "perfil" ? <ProfileView ctx={ctx} dark={dark} onDark={setDark} onToast={setToast} /> : null}
      </div>

      {openSession ? (
        <SessionSheet
          session={SESSIONS.find((s) => s.id === openSession)!}
          status={status[openSession]!}
          onClose={() => setOpenSession(null)}
          onSet={(st) => setSession(openSession, st)}
          onToast={(msg) => {
            setOpenSession(null);
            setToast(msg);
          }}
        />
      ) : null}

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
            <button key={tab.id} type="button" className="ap-tab-plus" data-active={screen === "lancar" ? "true" : undefined} aria-label="Lançar" onClick={() => onScreen("lancar")}>
              ＋
            </button>
          ),
        )}
      </nav>
      <span className="ap-home-bar" aria-hidden="true" />
    </div>
  );
}

type Note = { app: string; icon: string; tone: "green" | "blue" | "gold" | "coral" | "violet"; title: string; text: string; go: Screen; session?: string };

/* As notificações da prévia. Usam o que o app já sabe: a próxima sessão,
   as pendências e o mês do Financeiro; o resto é exemplo. */
function notificationsFor(ctx: Ctx): Note[] {
  const { next, L } = ctx;
  const pending = pendingFor(L);
  const t = monthTotals(L.entries, L.todayYm);
  const list: Note[] = [];
  if (next)
    list.push({
      app: "Agenda",
      icon: "✓",
      tone: "blue",
      title: `${next.name.split(" ")[0]} confirmou`,
      text: `Sessão ${next.mode.toLowerCase()} hoje às ${next.time}.`,
      go: "agenda",
      session: next.id,
    });
  list.push({ app: "Financeiro", icon: "R$", tone: "green", title: "Pix recebido · R$ 300", text: "Camila Duarte pagou a sessão de hoje.", go: "financas" });
  list.push({ app: "Site", icon: "✉", tone: "violet", title: "Novo contato pelo site", text: "Mariana quer agendar uma primeira consulta.", go: "perfil" });
  if (next && next.mode === "Online")
    list.push({ app: "Agenda", icon: "▶", tone: "blue", title: "Sessão em 15 minutos", text: `Online com ${next.name.split(" ")[0]}. Toque para ver o link.`, go: "agenda", session: next.id });
  if (pending[0]) list.push({ app: "MindCare", icon: "!", tone: "gold", title: pending[0].title, text: pending[0].detail, go: "hoje" });
  list.push({ app: "Agenda", icon: "⏰", tone: "blue", title: "Lembretes enviados", text: "4 pacientes de amanhã receberam o lembrete.", go: "agenda" });
  list.push({ app: "Financeiro", icon: "↗", tone: "green", title: `${monthName(L.todayYm).replace(/^./, (c) => c.toUpperCase())} fechou`, text: `${brl(t.net)} ficaram com você.`, go: "financas" });
  list.push({ app: "Agenda", icon: "↺", tone: "coral", title: "Pedido para remarcar", text: "Bruno Teixeira pediu para mudar a sessão das 14:00.", go: "agenda", session: "s4" });
  if (pending[1]) list.push({ app: "MindCare", icon: "!", tone: "gold", title: pending[1].title, text: pending[1].detail, go: "hoje" });
  list.push({ app: "Site", icon: "✎", tone: "violet", title: "Que tal um artigo novo?", text: "Faz 2 semanas do último. Toque para escrever.", go: "perfil" });
  return list;
}

type Ctx = {
  L: ReturnType<typeof useLedger>;
  status: Record<string, Status>;
  next: Session | undefined;
  firstName: string;
  name: string;
  photoUrl: string | null;
  specialty: string | null;
  siteHost: string | null;
  hour: number;
  y: number;
  m: number;
  d: number;
  dow: number;
};

function Avatar({ name, photoUrl, size = "md" }: { name: string; photoUrl: string | null; size?: "md" | "lg" }) {
  return (
    <span className="ap-avatar" data-size={size}>
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- foto da própria profissional, já servida pelo storage
        <img src={photoUrl} alt="" />
      ) : (
        initials(name)
      )}
    </span>
  );
}

function Ring({ value, total, children }: { value: number; total: number; children?: ReactNode }) {
  const pct = total ? Math.min(1, value / total) : 0;
  const r = 20;
  const c = 2 * Math.PI * r;
  return (
    <span className="ap-ring">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={r} className="ap-ring-track" />
        <circle cx="24" cy="24" r={r} className="ap-ring-fill" strokeDasharray={`${c * pct} ${c}`} />
      </svg>
      <span>{children}</span>
    </span>
  );
}

/* --------------------------------------------------------------------------
   Hoje
   -------------------------------------------------------------------------- */
function TodayView({
  ctx,
  onScreen,
  onOpen,
  onDone,
  onToast,
}: {
  ctx: Ctx;
  onScreen: (s: Screen) => void;
  onOpen: (id: string) => void;
  onDone: (id: string) => void;
  onToast: (msg: string) => void;
}) {
  const { L, status, next } = ctx;
  const t = monthTotals(L.entries, L.todayYm);
  const bars = [-4, -3, -2, -1, 0].map((n) => monthTotals(L.entries, addMonths(L.todayYm, n)).net);
  const maxNet = Math.max(1, ...bars);
  const done = SESSIONS.filter((s) => status[s.id] === "realizada");
  const earned = done.reduce((s, x) => s + x.value, 0);
  const pending = pendingFor(L);
  const hello = ctx.hour < 5 ? "Boa noite" : ctx.hour < 12 ? "Bom dia" : ctx.hour < 18 ? "Boa tarde" : "Boa noite";
  const dateLabel = new Date(ctx.y, ctx.m, ctx.d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <>
      <header className="ap-hello">
        <Avatar name={ctx.name} photoUrl={ctx.photoUrl} />
        <span className="ap-hello-text">
          <small>{dateLabel}</small>
          <strong>
            {hello}, {ctx.firstName}
          </strong>
        </span>
        <button type="button" className="ap-bell" aria-label={`${pending.length} avisos`} onClick={() => onToast(pending.length ? `${pending.length} coisas para resolver hoje` : "Nenhum aviso agora")}>
          <IconMessageCircle size={15} />
          {pending.length ? <b>{pending.length}</b> : null}
        </button>
      </header>

      {next ? (
        <div className="ap-next">
          <span className="ap-next-head">
            <small>Próxima sessão · {next.time}</small>
            <em data-mode={next.mode}>{next.mode}</em>
          </span>
          <strong>{next.name}</strong>
          <span className="ap-next-meta">
            {next.kind} · {brl(next.value)} · {STATUS_LABEL[status[next.id]!]}
          </span>
          <span className="ap-next-actions">
            <button type="button" className="ap-pill ap-pill-light" onClick={() => onDone(next.id)}>
              <IconCheck size={12} /> Realizada
            </button>
            <button type="button" className="ap-pill" onClick={() => onOpen(next.id)}>
              Detalhes
            </button>
          </span>
        </div>
      ) : (
        <div className="ap-next ap-next-done">
          <strong>Dia encerrado</strong>
          <span className="ap-next-meta">Todas as sessões de hoje foram registradas.</span>
        </div>
      )}

      <div className="ap-row2">
        <button type="button" className="ap-card ap-day" onClick={() => onScreen("agenda")}>
          <Ring value={done.length} total={SESSIONS.length}>
            {done.length}/{SESSIONS.length}
          </Ring>
          <span>
            <small>Sessões hoje</small>
            <strong>{brl(earned)}</strong>
          </span>
        </button>
        <button type="button" className="ap-card ap-card-dark ap-net" onClick={() => onScreen("financas")}>
          <small>No mês</small>
          <strong>{brl(t.net)}</strong>
          <span className="ap-mini-bars" aria-hidden="true">
            {bars.map((b, i) => (
              <i key={i} data-now={i === bars.length - 1 ? "true" : undefined} style={{ height: `${Math.max(8, (Math.max(0, b) / maxNet) * 100)}%` }} />
            ))}
          </span>
        </button>
      </div>

      <div className="ap-quick">
        {[
          { label: "Lançar", icon: IconWallet, go: () => onScreen("lancar") },
          { label: "Recibo", icon: IconFileText, go: () => onToast("Recibo de Camila Duarte pronto para enviar") },
          { label: "Lembrete", icon: IconClock, go: () => onToast("Lembretes de amanhã enviados por WhatsApp") },
          { label: "Site", icon: IconGlobe, go: () => onScreen("perfil") },
        ].map((q) => (
          <button key={q.label} type="button" onClick={q.go}>
            <span>
              <q.icon size={16} />
            </span>
            {q.label}
          </button>
        ))}
      </div>

      <p className="ap-section">Para resolver</p>
      {pending.length ? (
        pending.map((p) => (
          <button key={p.id} type="button" className="ap-list-item" onClick={() => onToast(`${p.cta}: no app de verdade abre direto aqui`)}>
            <i className="ap-dot" data-id={p.id} />
            <span>
              <strong>{p.title}</strong>
              <small>{p.detail}</small>
            </span>
            <IconArrowRight size={12} />
          </button>
        ))
      ) : (
        <p className="ap-empty">
          <IconCheck size={13} /> Tudo em dia.
        </p>
      )}
    </>
  );
}

/* --------------------------------------------------------------------------
   Agenda: semana, resumo do dia e sessões com situação
   -------------------------------------------------------------------------- */
function AgendaView({ ctx, onOpen }: { ctx: Ctx; onOpen: (id: string) => void }) {
  const [offset, setOffset] = useState(0);
  const base = new Date(ctx.y, ctx.m, ctx.d - ctx.dow);
  const days = Array.from({ length: 7 }, (_, i) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + i));
  const selected = days[ctx.dow + offset] ?? days[ctx.dow]!;
  const isToday = offset === 0;
  const weekend = selected.getDay() === 0 || selected.getDay() === 6;
  // Outros dias: lista de exemplo a partir das mesmas pessoas, só para mostrar a ideia.
  const list = isToday ? SESSIONS : weekend ? [] : SESSIONS.slice(0, 2 + (selected.getDate() % 3));
  const st = (id: string): Status => (isToday ? ctx.status[id]! : offset < 0 ? "realizada" : "agendada");
  const confirmed = list.filter((s) => st(s.id) === "confirmada").length;
  const done = list.filter((s) => st(s.id) === "realizada");
  const monthLabel = selected.toLocaleDateString("pt-BR", { month: "long" });

  return (
    <>
      <header className="ap-title ap-title-row">
        <span>
          <small>{selected.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric" })}</small>
          <strong>{monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}</strong>
        </span>
        {!isToday ? (
          <button type="button" className="ap-pill" onClick={() => setOffset(0)}>
            Hoje
          </button>
        ) : null}
      </header>

      <div className="ap-week" role="tablist" aria-label="Dias da semana">
        {days.map((day, i) => {
          const off = i - ctx.dow;
          const busy = !(day.getDay() === 0 || day.getDay() === 6);
          return (
            <button key={i} type="button" role="tab" aria-selected={off === offset} data-today={off === 0 ? "true" : undefined} onClick={() => setOffset(off)}>
              <small>{WEEK[day.getDay()]}</small>
              <strong>{day.getDate()}</strong>
              <i data-busy={busy ? "true" : undefined} />
            </button>
          );
        })}
      </div>

      {list.length ? (
        <>
          <div className="ap-agenda-sum">
            <span>
              <b>{list.length}</b> sessões
            </span>
            <span>
              <b>{confirmed}</b> confirmadas
            </span>
            <span>
              <b>{brl(done.reduce((s, x) => s + x.value, 0))}</b> recebido
            </span>
          </div>
          <ul className="ap-sessions">
            {list.map((s) => {
              const state = st(s.id);
              return (
                <li key={s.id}>
                  <button type="button" data-status={state} onClick={() => (isToday ? onOpen(s.id) : undefined)}>
                    <span className="ap-time">
                      {s.time}
                      <small>50 min</small>
                    </span>
                    <span className="ap-who">
                      <strong>{s.name}</strong>
                      <small>
                        {s.kind} · {s.mode}
                      </small>
                    </span>
                    <span className="ap-status-chip" data-status={state}>
                      {STATUS_LABEL[state]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {isToday ? <p className="ap-hint">Toque numa sessão para registrar presença.</p> : null}
        </>
      ) : (
        <div className="ap-free">
          <IconSparkles size={20} />
          <strong>Dia livre</strong>
          <small>Nenhuma sessão marcada.</small>
        </div>
      )}
    </>
  );
}

function SessionSheet({
  session,
  status,
  onClose,
  onSet,
  onToast,
}: {
  session: Session;
  status: Status;
  onClose: () => void;
  onSet: (s: Status) => void;
  onToast: (msg: string) => void;
}) {
  return (
    <div className="ap-sheet-backdrop" onClick={onClose}>
      <div className="ap-sheet" role="dialog" aria-label={`Sessão com ${session.name}`} onClick={(e) => e.stopPropagation()}>
        <span className="ap-sheet-grip" aria-hidden="true" />
        <span className="ap-sheet-head">
          <span className="ap-avatar" data-size="md">
            {initials(session.name)}
          </span>
          <span>
            <strong>{session.name}</strong>
            <small>
              Hoje · {session.time} · {session.mode}
            </small>
          </span>
          <span className="ap-status-chip" data-status={status}>
            {STATUS_LABEL[status]}
          </span>
        </span>
        <span className="ap-sheet-info">
          <span>
            <small>Tipo</small>
            <b>{session.kind}</b>
          </span>
          <span>
            <small>Valor</small>
            <b>{brl(session.value)}</b>
          </span>
          <span>
            <small>Duração</small>
            <b>50 min</b>
          </span>
        </span>
        <span className="ap-sheet-actions">
          <button type="button" className="ap-btn ap-btn-primary" onClick={() => onSet("realizada")}>
            <IconCheck size={13} /> Sessão realizada
          </button>
          <span className="ap-sheet-row">
            <button type="button" className="ap-btn" onClick={() => onSet("falta")}>
              Faltou
            </button>
            <button type="button" className="ap-btn" onClick={() => onToast(`Link para remarcar enviado a ${session.name.split(" ")[0]}`)}>
              Remarcar
            </button>
            <button type="button" className="ap-btn" onClick={() => onToast("Lembrete enviado por WhatsApp")}>
              Lembrete
            </button>
          </span>
        </span>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Lançar: entrou ou saiu, categoria, descrição, teclado e confirmação
   -------------------------------------------------------------------------- */
function LaunchView({ onLaunch, onScreen }: { onLaunch: (l: Launch) => void; onScreen: (s: Screen) => void }) {
  const [kind, setKind] = useState<"in" | "out">("in");
  const [cat, setCat] = useState(IN_CATS[0]!);
  const [label, setLabel] = useState(IN_HINTS[0]!);
  const [digits, setDigits] = useState("300");
  // O valor de exemplo some no primeiro toque, como num campo já selecionado.
  const [fresh, setFresh] = useState(true);
  const [done, setDone] = useState<Launch | null>(null);
  const value = Number(digits || "0");
  const cats = kind === "in" ? IN_CATS : OUT_CATS;
  const hints = kind === "in" ? IN_HINTS : OUT_HINTS;
  const press = (k: string) => {
    const was = fresh;
    setFresh(false);
    if (k === "⌫") setDigits((d) => (was ? "" : d.slice(0, -1)));
    else setDigits((d) => {
      const cur = was || d === "0" ? "" : d;
      return cur.length >= 6 ? cur : (cur + k).replace(/^0+/, "");
    });
  };
  const switchKind = (k: "in" | "out") => {
    setKind(k);
    setCat((k === "in" ? IN_CATS : OUT_CATS)[0]!);
    setLabel((k === "in" ? IN_HINTS : OUT_HINTS)[0]!);
  };

  if (done) {
    return (
      <div className="ap-success">
        <span className="ap-success-check">
          <IconCheck size={30} />
        </span>
        <strong>{done.kind === "in" ? "Entrada lançada" : "Saída lançada"}</strong>
        <span className="ap-success-value" data-kind={done.kind}>
          {done.kind === "in" ? "+" : "−"} {brl(done.value)}
        </span>
        <small>
          {done.label} · {done.cat}
        </small>
        <button type="button" className="ap-btn ap-btn-primary" onClick={() => onScreen("financas")}>
          Ver em Finanças
        </button>
        <button
          type="button"
          className="ap-btn"
          onClick={() => {
            setDone(null);
            setDigits("");
            setFresh(false);
          }}
        >
          Lançar outro
        </button>
        <p className="ap-hint">Prévia: nada foi salvo no seu Financeiro.</p>
      </div>
    );
  }

  return (
    <>
      <div className="ap-seg" role="radiogroup" aria-label="Entrou ou saiu">
        <button type="button" role="radio" aria-checked={kind === "in"} onClick={() => switchKind("in")}>
          ↓ Entrou
        </button>
        <button type="button" role="radio" aria-checked={kind === "out"} onClick={() => switchKind("out")}>
          ↑ Saiu
        </button>
      </div>
      <p className="ap-amount" data-kind={kind} data-fresh={fresh ? "true" : undefined}>
        {brl(value)}
        <i aria-hidden="true" />
      </p>
      <div className="ap-chip-row" role="radiogroup" aria-label="Categoria">
        {cats.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={cat === c} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="ap-chip-row ap-chip-row-soft" role="radiogroup" aria-label="Descrição">
        {hints.map((h) => (
          <button key={h} type="button" role="radio" aria-checked={label === h} onClick={() => setLabel(h)}>
            {h}
          </button>
        ))}
      </div>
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
          const l: Launch = { id: `l${value}${label}${cat}`, label, value, kind, cat };
          onLaunch(l);
          setDone(l);
        }}
      >
        Lançar {kind === "in" ? "entrada" : "saída"} de {brl(value)}
      </button>
    </>
  );
}

/* --------------------------------------------------------------------------
   Finanças: mês ou ano, meta, distribuição e últimos lançamentos
   -------------------------------------------------------------------------- */
function FinanceView({ ctx, launches }: { ctx: Ctx; launches: Launch[] }) {
  const { L } = ctx;
  const [range, setRange] = useState<"mes" | "ano">("mes");
  const [focus, setFocus] = useState<string | null>(null);
  const months = range === "mes" ? [L.todayYm] : periodMonths(L.todayYm, "ano");
  const t = sumTotals(L.entries, months);
  const goal = L.data.goal * months.length;
  const goalPct = goal ? Math.round((t.net / goal) * 100) : 0;
  const margin = t.gross ? Math.round((t.net / t.gross) * 100) : 0;
  const parts = [
    { id: "liquido", label: "Ficou com você", value: Math.max(0, t.net), c: "#2f9a6b" },
    { id: "impostos", label: "Impostos", value: t.cats.impostos, c: "#e0a458" },
    { id: "funcionarios", label: "Equipe", value: t.cats.funcionarios, c: "#7fa6d6" },
    { id: "manutencao", label: "Clínica", value: t.cats.manutencao, c: "#d98b6a" },
    { id: "carreira", label: "Carreira", value: t.cats.carreira, c: "#b896d6" },
    { id: "outros", label: "Outras", value: t.cats.outros, c: "#d2b36f" },
  ].filter((p) => p.value > 0);
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const recent = [...L.entries]
    .filter((e) => ymOf(e.date) <= L.todayYm)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);
  const label = range === "mes" ? monthName(L.todayYm) : `${L.todayYm.slice(0, 4)} até ${monthShort(L.todayYm).toLowerCase()}`;

  return (
    <>
      <header className="ap-title ap-title-row">
        <span>
          <small>{label}</small>
          <strong>Finanças</strong>
        </span>
      </header>
      <div className="ap-seg ap-seg-sm" role="radiogroup" aria-label="Período">
        <button type="button" role="radio" aria-checked={range === "mes"} onClick={() => setRange("mes")}>
          Mês
        </button>
        <button type="button" role="radio" aria-checked={range === "ano"} onClick={() => setRange("ano")}>
          Ano
        </button>
      </div>

      <div className="ap-card ap-card-dark ap-fin-hero" key={range}>
        <small>Ficou com você</small>
        <strong>{brl(t.net)}</strong>
        <span className="ap-fin-hero-row">
          <span>
            Entrou <b>{brl(t.gross)}</b>
          </span>
          <span>
            Margem <b>{margin}%</b>
          </span>
        </span>
        <span className="ap-goal">
          <span>
            Meta {brl(goal)} <b>{goalPct}%</b>
          </span>
          <i>
            <em style={{ width: `${Math.min(100, Math.max(0, goalPct))}%` }} />
          </i>
        </span>
      </div>

      <p className="ap-section">Para onde foi cada real</p>
      <div className="ap-stack" aria-hidden="true">
        {parts.map((p) => (
          <i key={p.id} data-dim={focus && focus !== p.id ? "true" : undefined} style={{ flexGrow: p.value / total, background: p.c }} />
        ))}
      </div>
      <ul className="ap-cats">
        {parts.map((p) => (
          <li key={p.id}>
            <button type="button" data-focus={focus === p.id ? "true" : undefined} onClick={() => setFocus((f) => (f === p.id ? null : p.id))}>
              <i style={{ background: p.c }} />
              <span>{p.label}</span>
              <small>{Math.round((p.value / total) * 100)}%</small>
              <b>{brl(p.value)}</b>
            </button>
          </li>
        ))}
      </ul>

      <p className="ap-section">Últimos lançamentos</p>
      <ul className="ap-entries">
        {launches.map((l) => (
          <li key={l.id} data-new="true">
            <span>
              <strong>{l.label}</strong>
              <small>agora · prévia</small>
            </span>
            <b data-kind={l.kind}>
              {l.kind === "in" ? "+" : "−"} {brl(l.value)}
            </b>
          </li>
        ))}
        {recent.map((e) => (
          <li key={e.id}>
            <span>
              <strong>{e.label}</strong>
              <small>{dayMonth(e.date)}</small>
            </span>
            <b data-kind={e.kind === "receita" ? "in" : "out"}>
              {e.kind === "receita" ? "+" : "−"} {brl(e.value)}
            </b>
          </li>
        ))}
      </ul>
    </>
  );
}

/* --------------------------------------------------------------------------
   Perfil: foto, site e ajustes do app (o tema escuro muda a tela de verdade)
   -------------------------------------------------------------------------- */
function ProfileView({
  ctx,
  dark,
  onDark,
  onToast,
}: {
  ctx: Ctx;
  dark: boolean;
  onDark: (v: boolean) => void;
  onToast: (msg: string) => void;
}) {
  const [opts, setOpts] = useState({ lembretes: true, resumo: true, bio: false });
  const toggles: { id: keyof typeof opts | "dark"; label: string; hint: string }[] = [
    { id: "lembretes", label: "Lembrar pacientes", hint: "WhatsApp 24h antes" },
    { id: "resumo", label: "Resumo do dia", hint: "Todo dia às 7h" },
    { id: "bio", label: "Entrar com biometria", hint: "Rosto ou digital" },
    { id: "dark", label: "Tema escuro", hint: "Mais confortável à noite" },
  ];

  return (
    <>
      <div className="ap-profile">
        <span className="ap-profile-photo">
          <Avatar name={ctx.name} photoUrl={ctx.photoUrl} size="lg" />
          <i aria-hidden="true">
            <IconCheck size={10} />
          </i>
        </span>
        <strong>{ctx.name}</strong>
        {ctx.specialty ? <small>{ctx.specialty}</small> : null}
      </div>

      <div className="ap-card ap-site">
        <span className="ap-site-head">
          <IconGlobe size={14} />
          <small>Seu site</small>
          <em>Em preparação</em>
        </span>
        <strong className="ap-host">{ctx.siteHost ?? "ainda não publicado"}</strong>
        <span className="ap-sheet-row">
          <button type="button" className="ap-btn ap-btn-primary" onClick={() => onToast("Novo artigo: no app de verdade abre o editor")}>
            ＋ Novo artigo
          </button>
          <button type="button" className="ap-btn" onClick={() => onToast("Abre o seu site no navegador do celular")}>
            Ver site
          </button>
        </span>
      </div>

      <p className="ap-section">Ajustes do app</p>
      <ul className="ap-settings">
        {toggles.map((o) => {
          const on = o.id === "dark" ? dark : opts[o.id];
          return (
            <li key={o.id}>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => (o.id === "dark" ? onDark(!dark) : setOpts((cur) => ({ ...cur, [o.id]: !on })))}
              >
                <span>
                  <strong>{o.label}</strong>
                  <small>{o.hint}</small>
                </span>
                <i className="ap-switch" data-on={on ? "true" : undefined} />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="ap-hint">Versão de prévia · MindCare para celular</p>
    </>
  );
}
