import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPracticeSetIntro, getPracticeQuestions } from "@/lib/practice";
import { Badge } from "@/components/ui/badge";
import { Mascot } from "@/components/ui/mascot";
import { PracticeRunner } from "./practice-runner";

export async function generateMetadata({ params }: { params: Promise<{ practiceSetId: string }> }): Promise<Metadata> {
  const { practiceSetId } = await params;
  const intro = await getPracticeSetIntro(practiceSetId);
  return { title: intro?.title ?? "Entraînement ciblé" };
}

export default async function PracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ practiceSetId: string }>;
  searchParams: Promise<{ remediation?: string }>;
}) {
  const { practiceSetId } = await params;
  const { remediation } = await searchParams;
  const intro = await getPracticeSetIntro(practiceSetId);
  if (!intro) notFound();

  const questions = await getPracticeQuestions(practiceSetId);

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <Mascot mood="practice" size={56} />
        <Badge tone="coral" className="mt-3">
          {intro.objectiveTitle}
        </Badge>
        <h1 className="mt-2 font-heading text-2xl font-extrabold text-navy-500">{intro.title}</h1>
        {intro.description && <p className="mt-2 text-sm text-navy-400">{intro.description}</p>}
      </div>

      <PracticeRunner practiceSetId={practiceSetId} remediationId={remediation ?? null} questions={questions} />
    </div>
  );
}
