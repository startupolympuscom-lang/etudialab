"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/button";
import { startModuleAction, completeModuleContentAction } from "./actions";

export function StartModuleTracker({ moduleId }: { moduleId: string }) {
  useEffect(() => {
    void startModuleAction(moduleId);
  }, [moduleId]);
  return null;
}

export function ModuleCompletionActions({
  moduleId,
  subjectCode,
  moduleSlug,
  initiallyCompleted,
  assessmentId,
}: {
  moduleId: string;
  subjectCode: string;
  moduleSlug: string;
  initiallyCompleted: boolean;
  assessmentId: string | null;
}) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initiallyCompleted);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {!completed ? (
        <Button
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await completeModuleContentAction(moduleId, subjectCode, moduleSlug);
              setCompleted(true);
              router.refresh();
            })
          }
        >
          {isPending ? "…" : "J'ai terminé cette leçon"}
        </Button>
      ) : (
        <span className="text-sm font-semibold text-cyan-700">✓ Contenu terminé</span>
      )}
      {assessmentId && (
        <ButtonLink href={`/assessment/${assessmentId}`} variant={completed ? "coral" : "outline"} size="md">
          Passer à l&apos;évaluation
        </ButtonLink>
      )}
    </div>
  );
}
