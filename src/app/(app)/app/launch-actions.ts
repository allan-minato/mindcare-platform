"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

import { LAUNCH_SEEN_COOKIE } from "@/app/(app)/app/launch-cookie";
import { requireProfessionalProfile } from "@/lib/auth/professional";

/** Fecha a comemoração de site no ar (vale para este pedido publicado). */
export async function dismissLaunchCelebration(requestId: string) {
  await requireProfessionalProfile();
  const store = await cookies();
  store.set(LAUNCH_SEEN_COOKIE, requestId.slice(0, 64), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/app");
  revalidatePath("/app/meu-site");
}
