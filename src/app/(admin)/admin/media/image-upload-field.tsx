"use client";

import { useState, useTransition } from "react";

import {
  uploadProfessionalImage,
  uploadSiteImage,
  type MediaUploadState,
} from "@/app/(admin)/admin/media/actions";
import { AvatarImage } from "@/components/portal/avatar-image";
import { IconImage, IconTrash, IconUpload } from "@/components/portal/icons";
import { ALLOWED_IMAGE_TYPES } from "@/lib/media/constants";
import { prepareImageForUpload } from "@/lib/media/prepare-image";

type ImageUploadFieldProps = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
  target:
    | { kind: "site"; siteId: string }
    | { kind: "professional"; professionalId: string };
};

export function ImageUploadField({
  label,
  value,
  onChange,
  disabled = false,
  target,
}: ImageUploadFieldProps) {
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleFileChange(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) {
      return;
    }

    setError(null);
    setNote(null);
    startTransition(async () => {
      // Fotos grandes são reduzidas aqui mesmo, antes de enviar.
      const prepared = await prepareImageForUpload(file);
      if (!prepared.ok) {
        setError(prepared.error);
        return;
      }
      const formData = new FormData();
      formData.set("file", prepared.file);
      const initial: MediaUploadState = {};
      const result =
        target.kind === "site"
          ? await uploadSiteImage(target.siteId, initial, formData)
          : await uploadProfessionalImage(
              target.professionalId,
              initial,
              formData,
            );

      if (result.error) {
        setError(result.error);
        return;
      }

      if (result.url) {
        onChange(result.url);
        if (prepared.reduced) {
          setNote(
            `Foto ajustada para a web: ${(file.size / 1024 / 1024).toFixed(1)} MB → ${(prepared.file.size / 1024 / 1024).toFixed(1)} MB.`,
          );
        }
      }
    });
  }

  return (
    <div className="portal-label">
      <span>{label}</span>
      <div className="mc-upload-box">
        <div className="mc-upload-preview">
          <AvatarImage
            src={value}
            className="mc-upload-thumb"
            emptyClassName="flex items-center justify-center text-[var(--portal-subtle)]"
            fallback={<IconImage size={22} />}
          />

          <div className="grid flex-1 gap-2 min-w-[160px]">
            <div className="flex flex-wrap items-center gap-2">
              <label className="portal-btn portal-btn-ghost portal-btn-sm cursor-pointer">
                <IconUpload size={14} />
                <span>
                  {pending
                    ? "Preparando e enviando…"
                    : value
                      ? "Trocar imagem"
                      : "Enviar imagem"}
                </span>
                <input
                  type="file"
                  accept={[...ALLOWED_IMAGE_TYPES, "image/heic", "image/heif"].join(",")}
                  className="sr-only"
                  disabled={disabled || pending}
                  onChange={(event) => {
                    handleFileChange(event.target.files);
                    event.target.value = "";
                  }}
                />
              </label>

              {value ? (
                <button
                  type="button"
                  className="portal-btn portal-btn-danger portal-btn-sm"
                  disabled={disabled || pending}
                  onClick={() => {
                    setError(null);
                    onChange("");
                  }}
                >
                  <IconTrash size={13} />
                  <span>Remover</span>
                </button>
              ) : null}
            </div>
            <p className="portal-hint">
              JPEG, PNG ou WebP · fotos grandes são reduzidas sozinhas
            </p>
          </div>
        </div>

        {value ? (
          <input
            className="portal-input text-xs text-[var(--portal-muted)]"
            value={value}
            readOnly
            aria-label="URL da imagem"
          />
        ) : null}

        {note && !error ? <p className="portal-hint">{note}</p> : null}

        {error ? (
          <p role="alert" className="portal-error">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
