"use client";
import { useRouter } from "next/navigation";
import CalendarioAuris from "@/components/CalendarioAuris";

/** Escolha da data do PDF do dia (calendário do Auris). */
export default function SeletorData({ data }: { data: string }) {
  const router = useRouter();
  return <CalendarioAuris valor={data} rotulo="Escolher a data dos atendimentos" aoEscolher={(d) => { if (d !== data) router.push(`/dia?data=${d}`); }} />;
}
