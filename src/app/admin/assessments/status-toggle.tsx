"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setAssessmentStatusAction } from "./actions";
import type { ContentStatus } from "@/lib/database.types";

export function AssessmentStatusToggle({ id, status }: { id: string; status: ContentStatus }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const next: ContentStatus = status === "published" ? "unpublished" : "published";

  return (
    <Button
      size="sm"
      variant={status === "published" ? "outline" : "primary"}
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await setAssessmentStatusAction(id, next);
          router.refresh();
        })
      }
    >
      {status === "published" ? "Dépublier" : "Publier"}
    </Button>
  );
}
