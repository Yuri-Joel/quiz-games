import type { Metadata } from "next";
import { Suspense } from "react";
import { messages } from "@/messages/pt-AO";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: messages.login.title };

export default function LoginPage() {
  return (
    <div className="page">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
