import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { RailDivider } from "@/components/ui/rails";

export function MarketingFooter() {
  return (
    <footer className="border-t border-navy-100 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-navy-400">Sais quoi étudier ensuite.</p>
          <RailDivider className="mt-4" />
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-navy-400">Produit</h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li><Link href="/how-it-works" className="focus-ring rounded text-navy-500 hover:text-violet-600">Comment ça marche</Link></li>
              <li><Link href="/subjects" className="focus-ring rounded text-navy-500 hover:text-violet-600">Matières</Link></li>
              <li><Link href="/pricing" className="focus-ring rounded text-navy-500 hover:text-violet-600">Tarifs</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-navy-400">Ressources</h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li><Link href="/freebies" className="focus-ring rounded text-navy-500 hover:text-violet-600">Ressources gratuites</Link></li>
              <li><Link href="/faq" className="focus-ring rounded text-navy-500 hover:text-violet-600">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-navy-400">Compte</h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li><Link href="/login" className="focus-ring rounded text-navy-500 hover:text-violet-600">Connexion</Link></li>
              <li><Link href="/signup" className="focus-ring rounded text-navy-500 hover:text-violet-600">Créer un compte</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-navy-100 px-4 py-4 text-center text-xs text-navy-400 sm:px-6">
        © {new Date().getFullYear()} EtudiaLab. Tous droits réservés.
      </div>
    </footer>
  );
}
