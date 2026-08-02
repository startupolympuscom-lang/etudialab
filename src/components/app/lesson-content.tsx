function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderInline(text: string): string {
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

/** Minimal Markdown-subset renderer (headings, numbered/bulleted lists, bold, paragraphs). Escapes HTML before applying the bold transform, so source text can never inject markup. */
export function LessonContent({ markdown }: { markdown: string }) {
  const blocks = markdown.trim().split(/\n{2,}/);

  return (
    <div className="prose-etudia flex flex-col gap-4 text-sm leading-relaxed text-navy-500">
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter(Boolean);
        if (lines.every((l) => /^\d+\.\s/.test(l.trim()))) {
          return (
            <ol key={i} className="list-decimal space-y-1.5 pl-5">
              {lines.map((l, j) => (
                <li key={j} dangerouslySetInnerHTML={{ __html: renderInline(l.replace(/^\d+\.\s/, "")) }} />
              ))}
            </ol>
          );
        }
        if (lines.every((l) => l.trim().startsWith("- "))) {
          return (
            <ul key={i} className="list-disc space-y-1.5 pl-5">
              {lines.map((l, j) => (
                <li key={j} dangerouslySetInnerHTML={{ __html: renderInline(l.replace(/^- /, "")) }} />
              ))}
            </ul>
          );
        }
        if (block.startsWith("### ")) {
          return (
            <h4 key={i} className="font-heading text-base font-bold text-navy-500">
              {block.replace(/^### /, "")}
            </h4>
          );
        }
        if (block.startsWith("## ")) {
          return (
            <h3 key={i} className="font-heading text-lg font-bold text-navy-500">
              {block.replace(/^## /, "")}
            </h3>
          );
        }
        return <p key={i} dangerouslySetInnerHTML={{ __html: renderInline(block) }} />;
      })}
    </div>
  );
}
