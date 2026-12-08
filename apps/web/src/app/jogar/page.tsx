import type { Metadata } from "next";
import { messages } from "@/messages/pt-AO";
import { StartGame } from "./StartGame";

export const metadata: Metadata = { title: messages.play.title };

export default function PlayPage() {
  return (
    <div className="page">
      <StartGame />
    </div>
  );
}
