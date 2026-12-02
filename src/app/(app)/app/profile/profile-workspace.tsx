"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { ProfessionalForm } from "@/app/(admin)/admin/professionals/professional-form";
import type { ProfessionalActionState } from "@/app/(admin)/admin/professionals/actions";
import { AvatarImage } from "@/components/portal/avatar-image";
import {
  IconCheckCircle,
  IconMessageCircle,
} from "@/components/portal/icons";
import type { Professional } from "@/lib/professionals/schema";

type ProfileWorkspaceProps = {
  professional: Professional;
  action: (
    state: ProfessionalActionState,
    formData: FormData,
  ) => Promise<ProfessionalActionState>;
  /** Campo para focar ao abrir (vindo do checklist de publicação). */
  initialField?: string;
};

type ProfileValues = {
  fullName: string;
  professionalName: string;
  council: string;
  registration: string;
  specialty: string;
  photoUrl: string;
  whatsapp: string;
  bio: string;
  education: string;
  modes: string[];
  city: string;
  state: string;
  instagram: string;
};

function initialValues(professional: Professional): ProfileValues {
  const office = (professional.office_address ?? {}) as Record<string, string | undefined>;
  const social = (professional.social_links ?? {}) as Record<string, string | undefined>;
  return {
    fullName: professional.full_name ?? "",
    professionalName: professional.professional_name ?? "",
    council: professional.council ?? "",
    registration: professional.registration_number ?? "",
    specialty: professional.specialty ?? "",
    photoUrl: professional.photo_url ?? "",
    whatsapp: professional.whatsapp ?? "",
    bio: professional.bio ?? "",
    education: (professional.education ?? []).join("\n"),
    modes: professional.attendance_modes ?? [],
    city: office.city ?? "",
    state: office.state ?? "",
    instagram: social.instagram ?? "",
  };
}

function valuesFromForm(data: FormData): ProfileValues {
  const text = (name: string) => String(data.get(name) ?? "");
  return {
    fullName: text("full_name"),
    professionalName: text("professional_name"),
    council: text("council"),
    registration: text("registration_number"),
    specialty: text("specialty"),
    photoUrl: text("photo_url"),
    whatsapp: text("whatsapp"),
    bio: text("bio"),
    education: text("education"),
    modes: data.getAll("attendance_modes").map(String),
    city: text("city"),
    state: text("state"),
    instagram: text("instagram"),
  };
}

/** Leva o foco até o campo do formulário (usado pela lista do que falta). */
function focusField(name: string) {
  const field = document.querySelector<HTMLElement>(`[name="${name}"]`);
  if (!field) {
    return;
  }
  const container =
    field.closest<HTMLElement>(".portal-label, .portal-section") ?? field;
  container.scrollIntoView({ behavior: "smooth", block: "center" });
  if (field.getAttribute("type") !== "hidden") {
    window.setTimeout(() => field.focus({ preventScroll: true }), 350);
  }
  field.classList.add("mc-field-attention");
  window.setTimeout(() => field.classList.remove("mc-field-attention"), 4500);
}

export function ProfileWorkspace({ professional, action, initialField }: ProfileWorkspaceProps) {
  // Veio de "Resolver" no checklist de publicação: vai direto ao campo.
  useEffect(() => {
    if (!initialField || !/^[a-z_]+$/.test(initialField)) return;
    const timer = window.setTimeout(() => focusField(initialField), 300);
    return () => window.clearTimeout(timer);
  }, [initialField]);
  const [values, setValues] = useState<ProfileValues>(() =>
    initialValues(professional),
  );
  const handleValuesChange = useCallback((data: FormData) => {
    setValues(valuesFromForm(data));
  }, []);

  const checks = useMemo(
    () => [
      {
        field: "professional_name",
        label: "Nome profissional",
        ok: Boolean(values.professionalName.trim() || values.fullName.trim()),
      },
      {
        field: "registration_number",
        label: "Registro (CRP / CRM)",
        ok: Boolean(values.council && values.registration.trim()),
      },
      { field: "photo_url", label: "Foto", ok: Boolean(values.photoUrl.trim()) },
      { field: "whatsapp", label: "WhatsApp", ok: Boolean(values.whatsapp.trim()) },
      { field: "bio", label: "Bio", ok: Boolean(values.bio.trim()) },
      {
        field: "education",
        label: "Formação",
        ok: Boolean(values.education.trim()),
      },
      {
        field: "attendance_modes",
        label: "Modalidade de atendimento",
        ok: values.modes.length > 0,
      },
    ],
    [values],
  );
  const done = checks.filter((check) => check.ok).length;
  const percent = Math.round((done / checks.length) * 100);

  const displayName =
    values.professionalName.trim() || values.fullName.trim() || "Seu nome";
  const registration =
    values.council && values.registration.trim()
      ? `${values.council.toUpperCase()} ${values.registration.trim()}`
      : null;
  const credential = [values.specialty.trim(), registration].filter(Boolean).join(" · ");
  const place = [values.city.trim(), values.state.trim()].filter(Boolean).join(" · ");
  const modeLabels = values.modes.map((mode) =>
    mode === "online" ? "Online" : mode === "in_person" ? "Presencial" : mode,
  );

  return (
    <div className="profile-workspace">
      <div className="profile-workspace-form">
        <ProfessionalForm
          professional={professional}
          portalMode
          action={action}
          onValuesChange={handleValuesChange}
        />
      </div>

      <aside className="profile-aside" aria-label="Prévia do seu cartão">
        <section className="profile-card">
          <span className="bento-eyebrow">Como aparece no seu site</span>
          <div className="profile-card-identity">
            <AvatarImage
              src={values.photoUrl}
              className="profile-card-avatar"
              emptyClassName="profile-card-avatar-empty"
            />
            <div className="profile-card-names">
              <p className="profile-card-name">{displayName}</p>
              <p className="profile-card-credential">
                {credential || "Especialidade e registro"}
              </p>
            </div>
          </div>

          {modeLabels.length > 0 || place ? (
            <div className="profile-card-tags">
              {modeLabels.map((label) => (
                <span key={label} className="profile-card-tag">
                  {label}
                </span>
              ))}
              {place ? <span className="profile-card-tag">{place}</span> : null}
            </div>
          ) : null}

          <p className="profile-card-bio" data-empty={values.bio.trim() ? undefined : "true"}>
            {values.bio.trim() || "Sua bio aparece aqui: quem você é e como trabalha."}
          </p>

          <div className="profile-card-buttons" aria-hidden="true">
            <span className="profile-card-button" data-disabled={values.whatsapp.trim() ? undefined : "true"}>
              <IconMessageCircle size={14} />
              Agendar pelo WhatsApp
            </span>
            {values.instagram.trim() ? (
              <span className="profile-card-button profile-card-button-ghost">Instagram</span>
            ) : null}
          </div>
          <p className="profile-card-note">
            Prévia ao vivo. No site, aparece após salvar e a equipe publicar.
          </p>
        </section>

        <section className="profile-progress">
          <div className="profile-progress-head">
            <span className="profile-progress-title">Perfil {percent}% completo</span>
            <span className="profile-progress-count">
              {done}/{checks.length}
            </span>
          </div>
          <div className="mc-progress-track">
            <div className="mc-progress-fill" style={{ width: `${percent}%` }} />
          </div>
          {done === checks.length ? (
            <p className="profile-card-note">
              Tudo preenchido. Revise quando algo mudar no seu atendimento.
            </p>
          ) : (
          <ul className="profile-checks">
            {checks.map((check) => (
              <li key={check.field}>
                <button
                  type="button"
                  className="profile-check"
                  data-ok={check.ok ? "true" : "false"}
                  onClick={() => focusField(check.field)}
                >
                  <span className="profile-check-mark" aria-hidden="true">
                    {check.ok ? <IconCheckCircle size={15} /> : null}
                  </span>
                  <span>{check.label}</span>
                  {check.ok ? null : <span className="profile-check-cta">Preencher</span>}
                </button>
              </li>
            ))}
          </ul>
          )}
        </section>
      </aside>
    </div>
  );
}
