import { roomCodeSchema } from "@kamba/shared";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoomClient } from "./RoomClient";

interface Props {
  params: Promise<{ code: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Sala ${(await params).code.toUpperCase()}` };
}

export default async function RoomPage({ params }: Props) {
  const code = roomCodeSchema.safeParse((await params).code);
  if (!code.success) notFound();
  return (
    <div className="page">
      <RoomClient code={code.data} />
    </div>
  );
}
