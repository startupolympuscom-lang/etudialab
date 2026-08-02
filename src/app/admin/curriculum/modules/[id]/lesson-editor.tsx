"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { textareaClass } from "@/components/ui/form-field";
import { updateLessonContentAction } from "../../curricula/actions";

export function LessonEditor({ moduleId, lessonId, initialContent }: { moduleId: string; lessonId: string; initialContent: string }) {
  const [content, setContent] = useState(initialContent);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      <textarea
        rows={10}
        className={textareaClass}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="## Titre&#10;&#10;Contenu en Markdown simplifié (## titres, listes -, gras **texte**)"
      />
      <Button
        size="sm"
        disabled={isSaving}
        className="self-start"
        onClick={async () => {
          setIsSaving(true);
          setMessage(null);
          const result = await updateLessonContentAction(moduleId, lessonId, content);
          setIsSaving(false);
          setMessage(result.error ? { tone: "error", text: result.error } : { tone: "success", text: "Leçon enregistrée." });
        }}
      >
        {isSaving ? "Enregistrement…" : "Enregistrer la leçon"}
      </Button>
    </div>
  );
}
