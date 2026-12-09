"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import {
  deleteSiteAiDocument,
  generateSiteContent,
  uploadSiteAiDocument,
  type AiContentActionState,
} from "@/app/(admin)/admin/sites/ai-content-actions";
import { AiProgressPanel } from "@/app/(admin)/admin/sites/ai-progress-panel";
import { StatusChip } from "@/components/portal";
import {
  IconAlertCircle,
  IconCheckCircle,
  IconFileText,
  IconSparkles,
  IconTrash,
  IconUpload,
} from "@/components/portal/icons";
import {
  AI_DOCUMENT_ACCEPT,
  AI_DOCUMENT_TYPE_LABELS,
  aiDocumentFormatFromName,
  aiDocumentTypes,
  type AiDocumentType,
} from "@/lib/ai-content/constants";
import type { ActiveDocumentsByType } from "@/lib/ai-content/types";
import type { ContentPortal } from "@/lib/onboarding/portal";
import { useActionToast } from "@/components/portal/toast";

const initialState: AiContentActionState = {};

type AiDocumentsPanelProps = {
  siteId: string;
  portal: ContentPortal;
  documents: ActiveDocumentsByType;
  readyToGenerate: boolean;
  missingLabels: string[];
  /** Gerações feitas hoje e o limite diário (completas e refinamentos). */
  usage?: { used: number; limit: number };
  /** Já existe alguma geração completa: aí o convite fica discreto. */
  hasGenerated?: boolean;
  /** Geração pausada (ex.: site com a equipe): mostra o motivo, sem botão. */
  generateLockedReason?: string;
};

const DOC_HINTS: Record<AiDocumentType, { step: string; desc: string }> = {
  brand_dossier: {
    step: "01",
    desc: "Define tom de voz, posicionamento, paleta verbal e diferenciais da marca.",
  },
  professional_identity: {
    step: "03",
    desc: "Traz trajetória clínica, abordagem terapêutica, valores e forma de atuar.",
  },
  ideal_patient: {
    step: "02",
    desc: "Orienta dores, dúvidas frequentes e linguagem empática para o paciente.",
  },
};

function statusMeta(status: string | undefined) {
  switch (status) {
    case "extracted":
      return { label: "Pronto", live: true, pending: false };
    case "extraction_failed":
      return { label: "Falha na leitura", live: false, pending: true };
    case "uploaded":
      return { label: "Enviado", live: false, pending: true };
    default:
      return { label: "Pendente", live: false, pending: false };
  }
}

/** Palavras que costumam aparecer no nome de cada PDF da mentoria. */
const FILENAME_HINTS: Record<AiDocumentType, readonly string[]> = {
  brand_dossier: ["dossie", "marca", "posicionamento"],
  professional_identity: ["mapa", "identidade"],
  ideal_patient: ["paciente", "ficha"],
};

/**
 * Pelo nome do arquivo, diz se o PDF parece ser de outro campo (ex.: a ficha
 * do paciente enviada no campo do Mapa de Identidade).
 */
function misplacedAs(
  type: AiDocumentType,
  filename: string | null | undefined,
): AiDocumentType | null {
  const name = (filename ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (!name) {
    return null;
  }
  const matches = (candidate: AiDocumentType) =>
    FILENAME_HINTS[candidate].some((word) => name.includes(word));
  if (matches(type)) {
    return null;
  }
  return aiDocumentTypes.find((other) => other !== type && matches(other)) ?? null;
}

export function AiDocumentsPanel({
  siteId,
  portal,
  documents,
  readyToGenerate,
  missingLabels,
  usage,
  hasGenerated = false,
  generateLockedReason,
}: AiDocumentsPanelProps) {
  const uploadAction = uploadSiteAiDocument.bind(null, siteId, portal);
  const generateAction = generateSiteContent.bind(null, siteId, portal);
  const [uploadState, uploadFormAction, uploadPending] = useActionState(
    uploadAction,
    initialState,
  );
  const [generateState, generateFormAction, generatePending] = useActionState(
    generateAction,
    initialState,
  );
  useActionToast(uploadPending, uploadState, (s) => (s as { success?: string }).success ?? "Documento enviado");
  useActionToast(generatePending, generateState, (s) => (s as { success?: string }).success ?? "Proposta gerada");
  // Com os 3 PDFs prontos, os cards ficam recolhidos até o usuário pedir.
  const [managing, setManaging] = useState(false);

  const readyCount = aiDocumentTypes.filter(
    (type) => documents[type]?.status === "extracted",
  ).length;
  const pct = Math.round((readyCount / aiDocumentTypes.length) * 100);
  const remaining = usage ? Math.max(0, usage.limit - usage.used) : null;
  const limitReached = remaining === 0;
  const showCards = !readyToGenerate || managing;
  // Primeira geração: o convite para gerar vira o destaque da tela.
  const firstLaunch = readyToGenerate && !hasGenerated;

  // O 3º PDF acabou de ficar pronto nesta visita: comemora e leva até o botão.
  const [wasReady, setWasReady] = useState(readyToGenerate);
  const [justReady, setJustReady] = useState(false);
  if (wasReady !== readyToGenerate) {
    setWasReady(readyToGenerate);
    if (readyToGenerate) setJustReady(true);
  }
  const launchRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!justReady) return;
    launchRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [justReady]);

  const launchBlock = (
    <div
      ref={launchRef}
      data-tour="gerar"
      className="ai-launch"
      data-just-ready={justReady ? "true" : undefined}
      data-busy={generatePending ? "true" : undefined}
    >
      <div className="ai-launch-copy">
        <span className="ai-launch-eyebrow">
          <IconCheckCircle size={14} />
          Documentos prontos
        </span>
        <h3 className="ai-launch-title">Tudo pronto para criar o seu site</h3>
        <p className="ai-launch-desc">
          A IA lê os 3 documentos e escreve todas as seções no seu tom. Leva
          cerca de 1 minuto, e nada entra no site sem a sua revisão.
        </p>
        <ul className="ai-launch-docs" aria-label="Documentos recebidos">
          {aiDocumentTypes.map((type, index) => (
            <li key={type} style={{ animationDelay: `${0.15 + index * 0.12}s` }}>
              <IconCheckCircle size={14} />
              {AI_DOCUMENT_TYPE_LABELS[type]
                .replace(" e Posicionamento", "")
                .replace(" Profissional", "")}
            </li>
          ))}
        </ul>
      </div>
      <form action={generateFormAction} className="ai-launch-action">
        <button
          type="submit"
          className="ai-launch-btn"
          disabled={generatePending || limitReached}
        >
          <span className="ai-launch-btn-halo" aria-hidden="true" />
          <span className="ai-launch-btn-shine" aria-hidden="true" />
          <IconSparkles size={18} className="ai-launch-btn-icon" />
          <span>{generatePending ? "Criando o seu site…" : "Gerar o meu site com IA"}</span>
        </button>
        {usage ? (
          <span className="ai-usage" data-low={remaining !== null && remaining <= 2 ? "true" : undefined}>
            {limitReached
              ? `Limite de ${usage.limit} gerações de hoje atingido`
              : `Você pode gerar ${remaining} ${remaining === 1 ? "vez" : "vezes"} hoje`}
          </span>
        ) : null}
      </form>
      <div className="ai-launch-progress">
        <AiProgressPanel active={generatePending} mode="generate" />
      </div>
    </div>
  );

  const generateBlock = generateLockedReason ? (
    <div className="ai-generate ai-generate-paused" data-tour="gerar">
      <div className="grid gap-1 max-w-2xl">
        <h3 className="m-0 text-base font-semibold text-[var(--portal-ink)]">
          Geração com IA pausada
        </h3>
        <p className="portal-hint">{generateLockedReason}</p>
      </div>
    </div>
  ) : firstLaunch ? launchBlock : (
    <div className="ai-generate" data-tour="gerar">
      <div className="ai-generate-head">
        <div className="grid gap-1 max-w-2xl">
          <h3 className="m-0 text-base font-semibold text-[var(--portal-ink)]">
            {readyToGenerate
              ? "Tudo pronto para gerar"
              : "Gerar proposta completa"}
          </h3>
          <p className="portal-hint">
            {readyToGenerate
              ? "A IA propõe títulos, textos, perguntas frequentes e como o site aparece no Google. Leva cerca de 1 minuto."
              : `Envie os três documentos para liberar a geração. Ainda faltam: ${missingLabels.join(", ") || "documentos válidos"}.`}
          </p>
        </div>
        <form action={generateFormAction} className="ai-generate-action">
          <button
            type="submit"
            className="portal-btn portal-btn-primary"
            disabled={!readyToGenerate || generatePending || limitReached}
          >
            <IconSparkles size={15} />
            <span>
              {generatePending ? "Gerando sugestões…" : "Gerar conteúdos com IA"}
            </span>
          </button>
          {usage ? (
            <span className="ai-usage" data-low={remaining !== null && remaining <= 2 ? "true" : undefined}>
              {limitReached
                ? `Limite de ${usage.limit} gerações de hoje atingido`
                : `${usage.used} de ${usage.limit} gerações hoje`}
            </span>
          ) : null}
        </form>
      </div>

      <AiProgressPanel active={generatePending} mode="generate" />
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      {(uploadState.error || generateState.error) && (
        <p className="portal-error" role="alert">
          {uploadState.error ?? generateState.error}
        </p>
      )}

      {readyToGenerate ? generateBlock : null}

      {readyToGenerate ? (
        <div className="grid gap-2" data-tour="documentos">
          <span className="mc-group-title">Documentos da mentoria</span>
          <div className="mc-group">
            {aiDocumentTypes.map((type, index) => {
              const document = documents[type];
              return (
                <div key={type} className="mc-row">
                  <span className="mc-row-badge" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div className="mc-row-text">
                    <span className="mc-row-title">{AI_DOCUMENT_TYPE_LABELS[type]}</span>
                    <span className="mc-row-sub">
                      {document?.original_filename ?? "Documento enviado"}
                      {document?.extracted_char_count
                        ? ` · ${Math.round(document.extracted_char_count / 1000)} mil caracteres`
                        : ""}
                    </span>
                  </div>
                  <IconCheckCircle size={17} className="mc-row-check" />
                </div>
              );
            })}
            <button
              type="button"
              className="mc-row mc-row-link mc-row-action"
              onClick={() => setManaging((value) => !value)}
              aria-expanded={managing}
              disabled={generatePending}
            >
              <span className="mc-row-text">
                <span className="mc-row-title">
                  {managing ? "Fechar documentos" : "Trocar ou remover documentos"}
                </span>
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mc-ai-hero-strip">
          <div className="grid gap-1 flex-1 min-w-[220px]">
            <div className="flex items-center gap-2">
              <IconFileText size={16} className="text-[var(--portal-sage)]" />
              <span className="text-sm font-semibold text-[var(--portal-ink)]">
                Documentos da mentoria ({readyCount}/3)
              </span>
            </div>
            <p className="portal-hint">
              PDF (com texto selecionável) ou Word (.docx ou .doc), até 10 MB
              cada. Cada um vai no seu campo: a IA lê cada documento pelo papel
              que ele tem.
            </p>
          </div>
          <div className="w-full sm:w-44 grid gap-1.5">
            <div className="mc-progress-track">
              <div className="mc-progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-right text-xs font-semibold tabular-nums text-[var(--portal-sage)]">
              {readyCount} de 3 prontos
            </span>
          </div>
        </div>
      )}

      {showCards ? (
        <div className="mc-ai-docs-grid" data-tour="documentos">
          {aiDocumentTypes.map((type) => (
            <DocumentSlot
              key={type}
              siteId={siteId}
              portal={portal}
              type={type}
              document={documents[type]}
              uploadFormAction={uploadFormAction}
              uploadPending={uploadPending}
              locked={generatePending}
            />
          ))}
        </div>
      ) : null}

      {readyToGenerate ? null : generateBlock}
    </div>
  );
}

function DocumentSlot({
  siteId,
  portal,
  type,
  document,
  uploadFormAction,
  uploadPending,
  locked,
}: {
  siteId: string;
  portal: ContentPortal;
  type: AiDocumentType;
  document: ActiveDocumentsByType[AiDocumentType];
  uploadFormAction: (payload: FormData) => void;
  uploadPending: boolean;
  /** Geração em andamento: não deixa trocar PDFs no meio. */
  locked: boolean;
}) {
  const hint = DOC_HINTS[type];
  const looksLike = document ? misplacedAs(type, document.original_filename) : null;
  const st = statusMeta(document?.status);
  const extracted = document?.status === "extracted";

  return (
    <div
      className="mc-ai-doc-card"
      data-status={document?.status ?? "pending"}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-grid h-7 w-7 place-items-center rounded-lg text-xs font-bold ${
              extracted
                ? "bg-[var(--portal-sage-soft)] text-[var(--portal-sage)]"
                : "bg-[var(--portal-paper-subtle)] text-[var(--portal-muted)]"
            }`}
          >
            {extracted ? <IconCheckCircle size={15} /> : hint.step}
          </span>
          <StatusChip live={st.live} pending={st.pending} label={st.label} />
        </div>

        {document ? (
          <form
            action={async () => {
              await deleteSiteAiDocument(siteId, portal, type);
            }}
          >
            <button
              type="submit"
              className="mc-icon-btn"
              title="Remover documento"
              aria-label={`Remover ${AI_DOCUMENT_TYPE_LABELS[type]}`}
            >
              <IconTrash size={14} />
            </button>
          </form>
        ) : null}
      </div>

      <div className="grid gap-1">
        <h3 className="m-0 text-sm font-semibold text-[var(--portal-ink)]">
          {AI_DOCUMENT_TYPE_LABELS[type]}
        </h3>
        <p className="portal-hint">{hint.desc}</p>
      </div>

      {document ? (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--portal-line)] bg-[var(--portal-surface-tint)] px-3 py-2 text-xs">
          <IconFileText
            size={14}
            className="shrink-0 text-[var(--portal-sage)]"
          />
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate font-semibold text-[var(--portal-ink)]">
              {document.original_filename ?? "Documento enviado"}
            </p>
            {document.extracted_char_count ? (
              <p className="m-0 text-[var(--portal-muted)]">
                {document.extracted_char_count.toLocaleString("pt-BR")}{" "}
                caracteres extraídos
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {looksLike ? (
        <p className="mc-ai-doc-warning" role="alert">
          <IconAlertCircle size={14} />
          <span>
            Pelo nome, este arquivo parece ser a{" "}
            <strong>{AI_DOCUMENT_TYPE_LABELS[looksLike]}</strong>. Confira se
            está no campo certo antes de gerar.
          </span>
        </p>
      ) : null}

      {document?.extraction_error ? (
        <p className="portal-error text-xs">{document.extraction_error}</p>
      ) : null}

      <PdfDropzone
        type={type}
        hasDocument={Boolean(document)}
        uploadFormAction={uploadFormAction}
        uploadPending={uploadPending}
        locked={locked}
      />
    </div>
  );
}

const MAX_PDF_BYTES = 10 * 1024 * 1024;

/**
 * Área de arrastar e soltar (ou clicar) que envia o PDF assim que ele é
 * escolhido — sem o campo de arquivo nativo do navegador.
 */
function PdfDropzone({
  type,
  hasDocument,
  uploadFormAction,
  uploadPending,
  locked,
}: {
  type: AiDocumentType;
  hasDocument: boolean;
  uploadFormAction: (payload: FormData) => void;
  uploadPending: boolean;
  locked: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState<string | null>(null);
  const inputId = `pdf-${type}`;

  // Quando o envio termina, esquece o nome do arquivo deste campo; assim o
  // "Enviando…" não reaparece em outro envio ou durante a geração.
  const [wasPending, setWasPending] = useState(uploadPending);
  if (wasPending !== uploadPending) {
    setWasPending(uploadPending);
    if (!uploadPending) {
      setSending(null);
    }
  }

  function submitFile(file: File | undefined) {
    if (!file || !inputRef.current) {
      return;
    }
    if (!aiDocumentFormatFromName(file.name)) {
      setError("Envie um arquivo PDF ou Word (.docx ou .doc).");
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setError("O arquivo deve ter no máximo 10 MB.");
      return;
    }
    setError(null);
    setSending(file.name);
    const transfer = new DataTransfer();
    transfer.items.add(file);
    inputRef.current.files = transfer.files;
    formRef.current?.requestSubmit();
  }

  const busy = uploadPending && sending !== null;

  return (
    <form
      ref={formRef}
      action={uploadFormAction}
      className="mt-auto grid gap-2 border-t border-[var(--portal-line)] pt-3"
    >
      <input type="hidden" name="document_type" value={type} />
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        name="file"
        accept={AI_DOCUMENT_ACCEPT}
        className="sr-only"
        disabled={uploadPending || locked}
        onChange={(event) => submitFile(event.target.files?.[0])}
      />
      <label
        htmlFor={inputId}
        className={`mc-dropzone${hasDocument ? " mc-dropzone-compact" : ""}`}
        data-dragging={dragging ? "true" : undefined}
        data-busy={busy ? "true" : undefined}
        data-locked={locked ? "true" : undefined}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!locked && !uploadPending) {
            submitFile(event.dataTransfer.files?.[0]);
          }
        }}
      >
        <IconUpload size={hasDocument ? 14 : 18} />
        {busy ? (
          <span className="mc-dropzone-title">Enviando {sending}…</span>
        ) : locked ? (
          <span className="mc-dropzone-title">Aguarde a geração terminar</span>
        ) : hasDocument ? (
          <span className="mc-dropzone-title">
            <span className="mc-on-pointer">Substituir: arraste outro arquivo ou clique</span>
            <span className="mc-on-touch">Toque para trocar o arquivo</span>
          </span>
        ) : (
          <>
            <span className="mc-dropzone-title">
              <span className="mc-on-pointer">Arraste o PDF ou Word aqui</span>
              <span className="mc-on-touch">Toque para escolher o PDF ou Word</span>
            </span>
            <span className="mc-dropzone-hint">
              <span className="mc-on-pointer">ou clique para escolher · </span>até 10 MB
            </span>
          </>
        )}
      </label>
      {error ? (
        <p className="portal-error text-xs" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
