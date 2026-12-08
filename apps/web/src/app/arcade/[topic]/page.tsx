import { levelSchema, topicSchema } from "@kamba/shared";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { messages } from "@/messages/pt-AO";
import { ArcadeGame } from "./ArcadeGame";

interface Props {
  params: Promise<{ topic: string }>;
  searchParams: Promise<{ nivel?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = topicSchema.safeParse((await params).topic);
  return { title: topic.success ? messages.topics[topic.data].name : messages.arcade.title };
}

export default async function ArcadeTopicPage({ params, searchParams }: Props) {
  const topic = topicSchema.safeParse((await params).topic);
  if (!topic.success) notFound();
  const level = levelSchema.safeParse((await searchParams).nivel);

  return (
    <div className="page">
      <ArcadeGame topic={topic.data} level={level.success ? level.data : undefined} />
    </div>
  );
}
