import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Mascot } from "@/components/ui/mascot";
import { getFreebieBySlug } from "@/lib/content";
import { freebieTypeLabel } from "@/lib/labels";
import { LeadCaptureForm } from "./lead-capture-form";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const freebie = await getFreebieBySlug(slug);
  return { title: freebie?.title ?? "Ressource gratuite" };
}

export default async function FreebiePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const search = await searchParams;
  const freebie = await getFreebieBySlug(slug);

  if (!freebie) notFound();

  const single = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Badge tone="sunlit">{freebieTypeLabel(freebie.type)}</Badge>
          <h1 className="mt-4 font-heading text-3xl font-extrabold text-navy-500 sm:text-4xl">{freebie.title}</h1>
          {freebie.subtitle && <p className="mt-3 text-lg text-navy-400">{freebie.subtitle}</p>}
          {freebie.description && <p className="mt-4 text-navy-400">{freebie.description}</p>}

          <div className="mt-8 flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
            <Mascot mood="study" size={48} />
            <p className="text-sm text-navy-400">
              Reçois cette ressource gratuitement, puis crée un compte pour obtenir des recommandations
              personnalisées basées sur ton niveau et tes objectifs.
            </p>
          </div>
        </div>

        <LeadCaptureForm
          slug={slug}
          utm={{
            campaign: single(search.campaign),
            utm_source: single(search.utm_source),
            utm_medium: single(search.utm_medium),
            utm_campaign: single(search.utm_campaign),
            utm_content: single(search.utm_content),
            utm_term: single(search.utm_term),
          }}
        />
      </div>
    </div>
  );
}
