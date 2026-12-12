import { redirect } from "next/navigation";

/* A agenda ainda não abriu: aparece no menu como "Em breve" e o
   endereço volta para o Início. A demonstração continua nas BETA. */
export default function Page() {
  redirect("/app");
}
