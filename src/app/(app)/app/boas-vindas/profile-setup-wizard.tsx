"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";

import type { PortalProfessionalActionState } from "@/app/(app)/app/actions";
import { SegmentedControl } from "@/components/portal/segmented-tabs";
import { useNarrowScreen } from "@/components/portal/use-narrow-screen";

type SetupValues = {
  fullName: string;
  professionalName: string;
  council: string;
  registration: string;
  specialtyRegistration: string;
  specialty: string;
  modes: string[];
  city: string;
  state: string;
  whatsapp: string;
  instagram: string;
  linkedin: string;
};

type Props = {
  action: (
    state: PortalProfessionalActionState,
    formData: FormData,
  ) => Promise<PortalProfessionalActionState>;
  initial: SetupValues;
  /** Endereço provisório, só para a prévia: texto antes e depois do slug. */
  address: { before: string; after: string };
  photoUrl?: string | null;
  /** Veio de "Resolver": abre no passo deste campo e põe o foco nele. */
  initialField?: string;
};

const STEPS = [
  {
    key: "voce",
    title: "Você",
    fields: ["full_name", "professional_name"],
    tip: "O nome no site é o que o paciente lê primeiro, no topo da página e no resultado do Google.",
  },
  {
    key: "registro",
    title: "Registro",
    fields: ["council", "registration_number", "specialty_registration", "specialty"],
    tip: "Registro à mostra passa confiança e segue as regras do seu conselho. A especialidade aparece logo acima do seu nome.",
  },
  {
    key: "atendimento",
    title: "Atendimento",
    fields: ["attendance_modes", "city", "state", "whatsapp", "instagram", "linkedin"],
    tip: "Com o WhatsApp, o site ganha um botão de agendamento em cada seção. A cidade ajuda quem procura atendimento perto de casa.",
  },
] as const;

/** Só ideias: o campo é livre e cada sugestão tocada entra junto ao texto. */
const SPECIALTY_HINTS: Record<string, string[]> = {
  crp: [
    "Psicologia Clínica",
    "Terapia Cognitivo-Comportamental",
    "Psicanálise",
    "Neuropsicologia",
    "Psicologia Infantil",
    "Terapia de Casal",
  ],
  crm: [
    "Psiquiatria",
    "Psiquiatria da Infância e Adolescência",
    "Psicogeriatria",
    "Psiquiatria Forense",
  ],
};

const SPECIALTY_SEPARATOR = ", ";

function specialtyParts(value: string): string[] {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Junta a sugestão ao que já está escrito, ou tira se já estiver lá. */
function toggleSpecialty(value: string, hint: string): string {
  const parts = specialtyParts(value);
  const has = parts.some((part) => part.toLowerCase() === hint.toLowerCase());
  const next = has
    ? parts.filter((part) => part.toLowerCase() !== hint.toLowerCase())
    : [...parts, hint];
  return next.join(SPECIALTY_SEPARATOR);
}

const initialState: PortalProfessionalActionState = {};

function stepErrors(step: number, v: SetupValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (step === 0) {
    if (v.fullName.trim().length < 3) errors.full_name = "Informe o seu nome completo.";
  }
  if (step === 1) {
    if (!v.council) errors.council = "Escolha CRP ou CRM.";
    if (!v.registration.trim()) errors.registration_number = "Informe o número do registro.";
    if (v.specialty.trim().length < 2) errors.specialty = "Informe a sua área ou especialidade.";
  }
  if (step === 2) {
    if (v.modes.length === 0) errors.attendance_modes = "Escolha pelo menos uma forma de atendimento.";
    if (v.modes.includes("in_person") && !v.city.trim()) errors.city = "Informe a cidade do consultório.";
    if (v.state.trim() && !/^[a-zA-Z]{2}$/.test(v.state.trim())) errors.state = "Use a sigla do estado, como SP.";
    const digits = v.whatsapp.replace(/\D/g, "");
    if (digits && (digits.length < 10 || digits.length > 15)) {
      errors.whatsapp = "Use DDD e número, como 41 99999-0000.";
    }
  }
  return errors;
}

/** Variações curtas do nome completo para o "nome no site". */
function nameSuggestions(fullName: string): string[] {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return [];
  const connectors = new Set(["da", "de", "do", "das", "dos", "e"]);
  const meaningful = parts.filter((part) => !connectors.has(part.toLowerCase()));
  const first = parts[0]!;
  const last = meaningful[meaningful.length - 1]!;
  const options = new Set<string>();
  options.add(`${first} ${last}`);
  if (meaningful.length >= 3) {
    options.add(`${first} ${meaningful[1]} ${last}`);
    options.add(`${first} ${meaningful[meaningful.length - 2]}`);
  }
  options.delete(fullName.trim());
  return [...options].slice(0, 3);
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

function formatWhatsapp(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return value;
}

/** Passo do assistente que tem o campo (ou 0). */
function stepOfField(field: string | undefined) {
  if (!field) return 0;
  const index = STEPS.findIndex((s) => (s.fields as readonly string[]).includes(field));
  return index >= 0 ? index : 0;
}

export function ProfileSetupWizard({
  action,
  initial,
  address,
  photoUrl = null,
  initialField,
}: Props) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [values, setValues] = useState<SetupValues>(initial);
  const [step, setStep] = useState(() => stepOfField(initialField));
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const panelRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  // Erro do servidor: volta para o primeiro passo que tem campo com problema.
  useEffect(() => {
    if (!state.fieldErrors) return;
    const firstWithError = STEPS.findIndex((s) =>
      s.fields.some((field) => state.fieldErrors?.[field]?.length),
    );
    if (firstWithError >= 0) {
      const timer = window.setTimeout(() => setStep(firstWithError), 0);
      return () => window.clearTimeout(timer);
    }
  }, [state.fieldErrors]);

  // "Resolver" do checklist: leva o foco e um destaque até o campo pedido.
  useEffect(() => {
    if (!initialField || !/^[a-z_]+$/.test(initialField)) return;
    const timer = window.setTimeout(() => {
      const field = panelRef.current?.querySelector<HTMLElement>(
        `fieldset:not([hidden]) [name="${initialField}"]:not([type=hidden])`,
      );
      if (!field) return;
      field.scrollIntoView({ behavior: "smooth", block: "center" });
      field.focus({ preventScroll: true });
      field.classList.add("mc-field-attention");
      window.setTimeout(() => field.classList.remove("mc-field-attention"), 4500);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [initialField]);

  useEffect(() => {
    // Não rouba o foco na primeira pintura da página.
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    panelRef.current
      ?.querySelector<HTMLElement>("fieldset:not([hidden]) input:not([type=hidden]), fieldset:not([hidden]) button[role=radio]")
      ?.focus();
  }, [step]);

  const set = <K extends keyof SetupValues>(key: K, value: SetupValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const errorFor = (name: string) => localErrors[name] ?? state.fieldErrors?.[name]?.[0];

  const goNext = () => {
    const errors = stepErrors(step, values);
    setLocalErrors(errors);
    if (Object.keys(errors).length === 0) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    for (let index = 0; index < STEPS.length; index += 1) {
      const errors = stepErrors(index, values);
      if (Object.keys(errors).length > 0) {
        event.preventDefault();
        setLocalErrors(errors);
        setStep(index);
        return;
      }
    }
    setLocalErrors({});
  };

  const isLast = step === STEPS.length - 1;
  const councilLabel = (values.council || "crp").toUpperCase();
  const suggestions = useMemo(() => nameSuggestions(values.fullName), [values.fullName]);
  const specialtyHints = SPECIALTY_HINTS[values.council || "crp"] ?? [];

  return (
    <div className="setup-layout">
      <form action={formAction} onSubmit={onSubmit} className="setup-wizard mc-card-rise">
        <ol className="setup-steps" aria-label="Passos do cadastro">
          {STEPS.map((s, index) => (
            <li
              key={s.key}
              data-state={index === step ? "current" : index < step ? "done" : "todo"}
              aria-current={index === step ? "step" : undefined}
            >
              <span className="setup-step-dot">{index < step ? "✓" : index + 1}</span>
              {s.title}
            </li>
          ))}
        </ol>
        <div className="setup-progress" aria-hidden="true">
          <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>

        {/* Todos os campos ficam no formulário; só o passo atual aparece. */}
        <div ref={panelRef} className="setup-panel">
          <fieldset hidden={step !== 0} className="setup-fieldset">
            <legend className="setup-legend">Como você se apresenta</legend>
            <Field label="Nome completo" name="full_name" error={errorFor("full_name")}>
              <input
                id="full_name"
                name="full_name"
                className="portal-input"
                autoComplete="name"
                value={values.fullName}
                onChange={(e) => set("fullName", e.target.value)}
              />
            </Field>
            <Field
              label="Nome no site"
              name="professional_name"
              hint="Opcional. Se ficar vazio, usamos o nome completo."
              error={errorFor("professional_name")}
            >
              <input
                id="professional_name"
                name="professional_name"
                className="portal-input"
                placeholder={values.fullName.trim() || "Como os pacientes conhecem você"}
                value={values.professionalName}
                onChange={(e) => set("professionalName", e.target.value)}
              />
              {suggestions.length > 0 ? (
                <div className="setup-chips" aria-label="Sugestões de nome">
                  <span className="setup-chips-label">Sugestões</span>
                  {suggestions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className="setup-chip"
                      aria-pressed={values.professionalName === option}
                      onClick={() => set("professionalName", option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ) : null}
            </Field>
          </fieldset>

          <fieldset hidden={step !== 1} className="setup-fieldset">
            <legend className="setup-legend">Registro profissional</legend>
            <div className="portal-label">
              <span>Conselho</span>
              <SegmentedControl
                label="Conselho"
                value={(values.council || "crp") as "crp" | "crm"}
                onChange={(value) => set("council", value)}
                options={[
                  { value: "crp", label: "CRP · Psicologia" },
                  { value: "crm", label: "CRM · Medicina" },
                ]}
              />
              <input type="hidden" name="council" value={values.council} />
              {errorFor("council") ? <p className="portal-error">{errorFor("council")}</p> : null}
            </div>
            <Field
              label={`Número do ${councilLabel}`}
              name="registration_number"
              hint={values.council === "crm" ? "Ex.: 12345/PR" : "Ex.: 08/12345"}
              error={errorFor("registration_number")}
            >
              <input
                id="registration_number"
                name="registration_number"
                className="portal-input"
                value={values.registration}
                onChange={(e) => set("registration", e.target.value)}
              />
            </Field>
            {values.council === "crm" ? (
              <Field
                label="RQE"
                name="specialty_registration"
                hint="Opcional. Registro de Qualificação de Especialista, se você tiver."
                error={errorFor("specialty_registration")}
              >
                <input
                  id="specialty_registration"
                  name="specialty_registration"
                  className="portal-input"
                  value={values.specialtyRegistration}
                  onChange={(e) => set("specialtyRegistration", e.target.value)}
                />
              </Field>
            ) : (
              <input type="hidden" name="specialty_registration" value="" />
            )}
            <Field label="Área ou especialidade" name="specialty" error={errorFor("specialty")}>
              <input
                id="specialty"
                name="specialty"
                className="portal-input"
                placeholder={
                  values.council === "crm"
                    ? "Ex.: Psiquiatria, com foco em ansiedade e depressão"
                    : "Ex.: Psicologia clínica, com foco em ansiedade"
                }
                maxLength={200}
                value={values.specialty}
                onChange={(e) => set("specialty", e.target.value)}
              />
              <p className="portal-hint">
                Escreva com as suas palavras, do jeito que quer aparecer no site. Se ajudar, toque
                numa ideia abaixo para juntar ao texto.
              </p>
              <div className="setup-chips" aria-label="Ideias de especialidade">
                {specialtyHints.map((hint) => {
                  const included = specialtyParts(values.specialty).some(
                    (part) => part.toLowerCase() === hint.toLowerCase(),
                  );
                  return (
                    <button
                      key={hint}
                      type="button"
                      className="setup-chip"
                      aria-pressed={included}
                      onClick={() => set("specialty", toggleSpecialty(values.specialty, hint))}
                    >
                      {included ? "✓ " : "+ "}
                      {hint}
                    </button>
                  );
                })}
              </div>
            </Field>
          </fieldset>

          <fieldset hidden={step !== 2} className="setup-fieldset">
            <legend className="setup-legend">Atendimento e contato</legend>
            <div className="portal-label">
              <span>Como você atende</span>
              <div className="setup-checks">
                {[
                  { value: "online", label: "Online", sub: "Por vídeo, de qualquer lugar" },
                  { value: "in_person", label: "Presencial", sub: "No consultório" },
                ].map((mode) => (
                  <label key={mode.value} className="setup-check">
                    <input
                      type="checkbox"
                      name="attendance_modes"
                      value={mode.value}
                      checked={values.modes.includes(mode.value)}
                      onChange={(e) =>
                        set(
                          "modes",
                          e.target.checked
                            ? [...values.modes, mode.value]
                            : values.modes.filter((m) => m !== mode.value),
                        )
                      }
                    />
                    <span>
                      {mode.label}
                      <small>{mode.sub}</small>
                    </span>
                  </label>
                ))}
              </div>
              {errorFor("attendance_modes") ? (
                <p className="portal-error">{errorFor("attendance_modes")}</p>
              ) : null}
            </div>
            <div className="setup-row">
              <Field
                label={values.modes.includes("in_person") ? "Cidade do consultório" : "Cidade (opcional)"}
                name="city"
                error={errorFor("city")}
              >
                <input
                  id="city"
                  name="city"
                  className="portal-input"
                  autoComplete="address-level2"
                  value={values.city}
                  onChange={(e) => set("city", e.target.value)}
                />
              </Field>
              <Field label="UF" name="state" error={errorFor("state")}>
                <input
                  id="state"
                  name="state"
                  className="portal-input"
                  maxLength={2}
                  autoComplete="address-level1"
                  value={values.state}
                  onChange={(e) => set("state", e.target.value.toUpperCase())}
                />
              </Field>
            </div>
            <Field
              label="WhatsApp para agendamento"
              name="whatsapp"
              hint="Opcional, mas recomendado. Com DDD."
              error={errorFor("whatsapp")}
            >
              <input
                id="whatsapp"
                name="whatsapp"
                className="portal-input"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(41) 99999-0000"
                value={values.whatsapp}
                onChange={(e) => set("whatsapp", e.target.value)}
                onBlur={(e) => set("whatsapp", formatWhatsapp(e.target.value))}
              />
            </Field>
            <div className="setup-row setup-row-even">
              <Field
                label="Instagram"
                name="instagram"
                hint="Opcional. Ajuda o Google a confirmar quem você é."
                error={errorFor("instagram")}
              >
                <input
                  id="instagram"
                  name="instagram"
                  className="portal-input"
                  autoComplete="off"
                  placeholder="@seuperfil"
                  value={values.instagram}
                  onChange={(e) => set("instagram", e.target.value)}
                />
              </Field>
              <Field label="LinkedIn" name="linkedin" hint="Opcional." error={errorFor("linkedin")}>
                <input
                  id="linkedin"
                  name="linkedin"
                  className="portal-input"
                  autoComplete="off"
                  placeholder="linkedin.com/in/seuperfil"
                  value={values.linkedin}
                  onChange={(e) => set("linkedin", e.target.value)}
                />
              </Field>
            </div>
          </fieldset>
        </div>

        {state.error && !state.fieldErrors ? (
          <p role="alert" className="portal-error">
            {state.error}
          </p>
        ) : null}

        <div className="setup-actions">
          {step > 0 ? (
            <button
              type="button"
              className="portal-btn portal-btn-ghost"
              onClick={() => {
                setLocalErrors({});
                setStep((s) => s - 1);
              }}
            >
              Voltar
            </button>
          ) : (
            <span className="portal-hint">Leva cerca de 2 minutos.</span>
          )}
          {isLast ? (
            // Chaves diferentes: o React não reaproveita o botão "Continuar"
            // como "Concluir" no meio do clique (isso enviava o formulário).
            <button key="submit" type="submit" disabled={pending} className="portal-btn portal-btn-primary">
              {pending ? "Salvando…" : "Concluir e ir para o meu site"}
            </button>
          ) : (
            <button key="next" type="button" className="portal-btn portal-btn-primary" onClick={goNext}>
              Continuar
            </button>
          )}
        </div>
      </form>

      <SetupPreview values={values} step={step} address={address} photoUrl={photoUrl} />
    </div>
  );
}

/** Destaca por um instante o trecho que acabou de mudar na prévia. */
function Flash({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <span key={value} className="setup-flash">
      {children}
    </span>
  );
}

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

/** Prévia ao vivo do topo do site, montada com o que a pessoa digita. */
function SetupPreview({
  values,
  step,
  address,
  photoUrl,
}: {
  values: SetupValues;
  step: number;
  address: { before: string; after: string };
  photoUrl: string | null;
}) {
  const [chosenDevice, setDevice] = useState<"desktop" | "mobile" | null>(null);
  const narrow = useNarrowScreen();
  const device = chosenDevice ?? (narrow ? "mobile" : "desktop");
  const name = values.professionalName.trim() || values.fullName.trim();
  const council = (values.council || "crp").toUpperCase();
  const registration = values.registration.trim();
  const specialty = values.specialty.trim();
  const city = values.city.trim();
  const uf = values.state.trim().toUpperCase();
  const place = city ? (uf ? `${city}/${uf}` : city) : "";
  const online = values.modes.includes("online");
  const inPerson = values.modes.includes("in_person");
  const hasWhatsapp = values.whatsapp.replace(/\D/g, "").length >= 10;
  const slug = slugify(name) || "seu-nome";
  const initials = initialsOf(name);

  let attendance = "";
  if (online && inPerson) attendance = place ? `Online e presencial em ${place}` : "Online e presencial";
  else if (online) attendance = "Atendimento online";
  else if (inPerson) attendance = place ? `Presencial em ${place}` : "Atendimento presencial";

  const registrationText = registration ? `${council} ${registration}` : `${council} 00/00000`;
  const ctaText = hasWhatsapp ? "Agendar pelo WhatsApp" : "Agendar consulta";

  return (
    <aside className="setup-preview" aria-label="Prévia do seu site">
      <div className="setup-preview-head">
        <span className="setup-preview-eyebrow">
          <span className="setup-preview-live" aria-hidden="true" />
          Seu site, ao vivo
        </span>
        <SegmentedControl
          size="sm"
          label="Ver a prévia como"
          value={device}
          onChange={setDevice}
          options={[
            { value: "desktop", label: "Computador" },
            { value: "mobile", label: "Celular" },
          ]}
        />
      </div>

      <div className="setup-device" data-device={device} data-step={step}>
        <div className="setup-browser">
          <div className="setup-browser-bar" aria-hidden="true">
            <i />
            <i />
            <i />
            <span className="setup-browser-url">
              {address.before}
              <strong>
                <Flash value={slug}>{slug}</Flash>
              </strong>
              {address.after}
            </span>
          </div>
          <div className="setup-site">
            <div className="setup-site-nav" aria-hidden="true">
              <span className="setup-site-brand">
                <Flash value={name}>{name || "Seu nome"}</Flash>
              </span>
              <span className="setup-site-links">
                <i />
                <i />
                <i />
              </span>
              <span className="setup-site-menu">
                <i />
                <i />
              </span>
            </div>
            <div className="setup-site-hero">
              <div className="setup-site-copy">
                <p className="setup-site-kicker" data-empty={!specialty} data-area="registro">
                  <Flash value={specialty}>{specialty || "Sua especialidade"}</Flash>
                </p>
                <p className="setup-site-name" data-empty={!name} data-area="voce">
                  <Flash value={name}>{name || "Seu nome aqui"}</Flash>
                </p>
                <p className="setup-site-lead">
                  Um texto de boas-vindas no seu tom, escrito pela IA a partir dos
                  seus documentos.
                </p>
                <div className="setup-site-badges">
                  <span data-empty={!registration} data-area="registro">
                    <Flash value={registrationText}>{registrationText}</Flash>
                  </span>
                  {attendance ? (
                    <span data-area="atendimento">
                      <Flash value={attendance}>{attendance}</Flash>
                    </span>
                  ) : null}
                </div>
                <span className="setup-site-cta" data-empty={!hasWhatsapp} data-area="atendimento">
                  <Flash value={ctaText}>{ctaText}</Flash>
                </span>
              </div>
              <div className="setup-site-photo" aria-hidden="true">
                {photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl} alt="" />
                ) : (
                  <span>{initials || "Foto"}</span>
                )}
              </div>
            </div>
            <div className="setup-site-more" aria-hidden="true">
              {["Sobre", "Abordagem", "Como funciona"].map((label) => (
                <div key={label} className="setup-site-block">
                  <span className="setup-site-block-label">{label}</span>
                  <i />
                  <i />
                </div>
              ))}
            </div>
            <p className="setup-site-ai">✦ A IA escreve estas seções com os seus documentos</p>
          </div>
        </div>
      </div>

      <p className="setup-preview-tip" key={step}>
        {STEPS[step]?.tip}
      </p>
    </aside>
  );
}

function Field({
  label,
  name,
  hint,
  error,
  children,
}: {
  label: string;
  name: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="portal-label">
      <label htmlFor={name}>{label}</label>
      {children}
      {error ? (
        <p className="portal-error">{error}</p>
      ) : hint ? (
        <p className="portal-hint">{hint}</p>
      ) : null}
    </div>
  );
}
