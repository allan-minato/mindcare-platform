"use client";

import { useEffect, useRef, useState } from "react";

import { IconUser } from "@/components/portal/icons";

/**
 * Foto de perfil com fallback: se o endereço estiver vazio ou a imagem não
 * carregar (link expirado, arquivo removido), mostra um ícone neutro.
 */
export function AvatarImage({
  src,
  className,
  emptyClassName,
}: {
  src: string | null | undefined;
  className: string;
  emptyClassName: string;
}) {
  const [failed, setFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  // A imagem pode falhar antes da hidratação, quando o onError ainda não
  // existe: confere o estado dela assim que o componente monta.
  useEffect(() => {
    const image = imageRef.current;
    if (image && image.complete && image.naturalWidth === 0) {
      setFailed(true);
    }
  }, [src]);

  if (!src || failed) {
    return (
      <span className={`${className} ${emptyClassName}`} aria-hidden="true">
        <IconUser size={20} />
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
      onError={() => setFailed(true)}
    />
  );
}
