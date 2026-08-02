"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { startOrResumeAttemptAction } from "./actions";

export function StartAttemptButton({ assessmentId }: { assessmentId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col items-center gap-3">
      {error && <Alert tone="error">{error}</Alert>}
      <Button
        size="lg"
        variant="coral"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const result = await startOrResumeAttemptAction(assessmentId);
            if (result.error || !result.attemptId) {
              setError(result.error ?? "Impossible de démarrer l'évaluation.");
              return;
            }
            router.push(`/assessment/attempt/${result.attemptId}`);
          })
        }
      >
        {isPending ? "Préparation…" : "Commencer l'évaluation"}
      </Button>
    </div>
  );
}
