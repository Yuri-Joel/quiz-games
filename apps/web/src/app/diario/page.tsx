import type { Metadata } from "next";
import { messages } from "@/messages/pt-AO";
import { DailyChallenge } from "./DailyChallenge";

export const metadata: Metadata = { title: messages.daily.title };

export default function DailyPage() {
  return (
    <div className="page">
      <DailyChallenge />
    </div>
  );
}
