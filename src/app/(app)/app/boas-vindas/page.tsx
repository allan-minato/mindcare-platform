import { redirect } from "next/navigation";

export const instant = false;

/** Compatibilidade: o cadastro agora vive em /app/onboarding/cadastro. */
export default function WelcomeRedirectPage() {
  redirect("/app/onboarding/cadastro");
}
