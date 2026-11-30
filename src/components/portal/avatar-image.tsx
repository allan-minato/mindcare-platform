"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { IconUser } from "@/components/portal/icons";

/**
 * Imagem com fallback: se o endereço estiver vazio ou a imagem não carregar
 * (link expirado, arquivo removido), mostra um ícone neutro no lugar.
 */
export function AvatarImage({
  src,
  className,
  emptyClassName,
  fallback,
}: {
  src: string | null | undefined;
  className: string;
  emptyClassName: string;
  /** Ícone do fallback (padrão: pessoa). */
  fallback?: ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const failed = Boolean(src) && failedSrc === src;

  // A imagem pode falhar antes da hidratação, quando o onError ainda não
  // existe: confere o estado dela assim que o componente monta.
  useEffect(() => {
    const image = imageRef.current;
    if (src && image && image.complete && image.naturalWidth === 0) {
      setFailedSrc(src);
    }
  }, [src]);

  if (!src || failed) {
    return (
      <span className={`${className} ${emptyClassName}`} aria-hidden="true">
        {fallback ?? <IconUser size={20} />}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imageRef}
      src={src}
      alt=""
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
