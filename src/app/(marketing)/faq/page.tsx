import type { Metadata } from "next";

export const metadata: Metadata = { title: "FAQ" };

const FAQS = [
  {
    q: "Comment EtudiaLab choisit-il ce que je dois étudier ?",
    a: "Pendant l'inscription, tu indiques ton niveau, ta filière, tes matières et tes objectifs. EtudiaLab associe ces informations au bon programme et recommande le premier module en tenant compte des prérequis. Après chaque évaluation, tes recommandations s'ajustent selon tes résultats.",
  },
  {
    q: "Qu'est-ce que la « maîtrise » ?",
    a: "La maîtrise, c'est la preuve que tu as réellement compris une notion — pas seulement que tu as ouvert la leçon. Elle est validée par une évaluation ciblée sur les objectifs du module, avec un seuil par défaut de 80%.",
  },
  {
    q: "Que se passe-t-il si je ne réussis pas une évaluation ?",
    a: "Tu vois un résumé de tes résultats, la correction détaillée de chaque erreur (méthode correcte, pourquoi ta réponse était incorrecte, référence à la leçon), puis un exercice ciblé sur la compétence concernée. Tu repasses ensuite l'évaluation, jusqu'à la maîtrise ou la limite de tentatives fixée par l'équipe pédagogique.",
  },
  {
    q: "EtudiaLab est-il gratuit ?",
    a: "Oui, pendant la phase de lancement. Une offre payante plus complète (EtudiaLab+) arrivera plus tard — voir la page Tarifs.",
  },
  {
    q: "Un parent peut-il suivre la progression de son enfant ?",
    a: "Oui. Un compte parent peut être lié explicitement à un compte élève pour consulter sa progression, une fois le lien établi par l'équipe EtudiaLab.",
  },
  {
    q: "Mes données sont-elles protégées ?",
    a: "Toutes les données sont hébergées sur Supabase avec des règles de sécurité au niveau des lignes (Row Level Security) : chaque élève n'accède qu'à ses propres données, et l'accès administrateur est strictement contrôlé.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-heading text-4xl font-extrabold text-navy-500">Questions fréquentes</h1>
      <dl className="mt-10 space-y-8">
        {FAQS.map((item) => (
          <div key={item.q} className="border-b border-navy-100 pb-8">
            <dt className="font-heading text-lg font-bold text-navy-500">{item.q}</dt>
            <dd className="mt-2 text-sm text-navy-400">{item.a}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
