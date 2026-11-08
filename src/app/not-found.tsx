import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="font-mono text-sm text-signal-ink">Erreur 404</p>
      <h1 className="mt-2 text-4xl font-extrabold">Rien à signaler ici.</h1>
      <p className="mt-2 text-muted-foreground">Cette page n’existe pas ou a été déplacée.</p>
      <Button className="mt-6" nativeButton={false} render={<Link href="/" />}>
        Retour à l’accueil
      </Button>
    </div>
  );
}
