import type { Metadata } from "next";
import { messages } from "@/messages/pt-AO";
import { OnlineLobby } from "./OnlineLobby";

export const metadata: Metadata = { title: messages.online.title };

export default function OnlinePage() {
  return (
    <div className="page">
      <OnlineLobby />
    </div>
  );
}
