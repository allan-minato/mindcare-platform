"use client";

import { useState, useTransition } from "react";

import {
  uploadProfessionalImage,
  uploadSiteImage,
  type MediaUploadState,
} from "@/app/(admin)/admin/media/actions";
import { IconImage, IconTrash, IconUpload } from "@/components/portal/icons";
import {
  ALLOWED_IMAGE_TYPES,
  isAllowedImageType,
  MAX_IMAGE_BYTES,
} from "@/lib/media/constants";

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
  const [pending, startTransition] = useTransition();

  function handleFileChange(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) {
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError("A imagem deve ter no máximo 5 MB.");
      return;
    }

    if (!isAllowedImageType(file.type)) {
      setError("Use JPEG, PNG ou WebP.");
      return;
    }

    setError(null);
    const formData = new FormData();
    formData.set("file", file);

    startTransition(async () => {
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
      }
    });
  }

  return (
    <div className="portal-label">
      <span>{label}</span>
      <div className="mc-upload-box">
        <div className="mc-upload-preview">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="mc-upload-thumb" />
          ) : (
            <div className="mc-upload-thumb flex items-center justify-center text-[var(--portal-subtle)]">
              <IconImage size={22} />
            </div>
          )}

          <div className="grid flex-1 gap-2 min-w-[160px]">
            <div className="flex flex-wrap items-center gap-2">
              <label className="portal-btn portal-btn-ghost portal-btn-sm cursor-pointer">
                <IconUpload size={14} />
                <span>
                  {pending
                    ? "Enviando…"
                    : value
                      ? "Trocar imagem"
                      : "Enviar imagem"}
                </span>
                <input
                  type="file"
                  accept={ALLOWED_IMAGE_TYPES.join(",")}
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
            <p className="portal-hint">JPEG, PNG ou WebP · até 5 MB</p>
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

        {error ? (
          <p role="alert" className="portal-error">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
