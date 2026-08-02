"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setCurriculumStatusAction, setModuleStatusAction } from "../actions";
import type { ContentStatus } from "@/lib/database.types";

export function CurriculumStatusControls({ curriculumId, status }: { curriculumId: string; status: ContentStatus }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (status === "published") {
    return (
      <Button
        size="sm"
        variant="danger"
        disabled={isPending}
        onClick={() => {
          if (!confirm("Dépublier ce programme ? Les élèves ne pourront plus recevoir de nouveaux parcours basés dessus.")) return;
          startTransition(async () => {
            await setCurriculumStatusAction(curriculumId, "unpublished");
            router.refresh();
          });
        }}
      >
        Dépublier
      </Button>
    );
  }

  return (
    <Button
      size="sm"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await setCurriculumStatusAction(curriculumId, "published");
          router.refresh();
        })
      }
    >
      Publier
    </Button>
  );
}

export function ModuleStatusToggle({ curriculumId, moduleId, status }: { curriculumId: string; moduleId: string; status: ContentStatus }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const nextStatus = status === "published" ? "unpublished" : "published";

  return (
    <Button
      size="sm"
      variant={status === "published" ? "outline" : "primary"}
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await setModuleStatusAction(curriculumId, moduleId, nextStatus);
          router.refresh();
        })
      }
    >
      {status === "published" ? "Dépublier" : "Publier"}
    </Button>
  );
}
