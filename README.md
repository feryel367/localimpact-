# LocalImpact

Plateforme de signalement et de suivi des problèmes d’un campus : matériel, accessibilité, éclairage, propreté, informatique.

Démo : https://localimpact-five.vercel.app

## Fonctionnalités

- Comptes par email ou Google, trois rôles : utilisateur, responsable, administrateur
- Signalements avec photo, recherche, filtres et soutien
- Suivi nouveau → pris en charge → en cours → résolu, avec historique et commentaires
- Tableau de bord, notifications et signalements en retard mis en évidence
- Score d’impact et détection des doublons pendant la saisie

## Stack

Next.js 16, React 19, TypeScript, PostgreSQL, Drizzle ORM, Zod, Tailwind CSS, shadcn/ui, Clerk, Vitest.

## Installation

Prérequis : Node.js 20.19+ et PostgreSQL.

```bash
docker run -d --name localimpact-db -p 5433:5432 \
  -e POSTGRES_USER=localimpact -e POSTGRES_PASSWORD=localimpact -e POSTGRES_DB=localimpact \
  postgres:17

npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run dev
```

## Variables d’environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Connexion PostgreSQL (obligatoire) |
| `DATABASE_URL_UNPOOLED` | Connexion directe pour les migrations, avec un pooler comme Neon |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Connexion Google ; sans elles, seul l’email est proposé |

## Comptes de démonstration

Mot de passe : `Demo2026!`

| Rôle | Email |
| --- | --- |
| Administrateur | `admin@localimpact.tn` |
| Responsable | `responsable@localimpact.tn` |
| Utilisateur | `etudiant@localimpact.tn` |

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production (base migrée requise) |
| `npm test` | Tests |
| `npm run lint` | Lint, dont le respect des couches |
| `npm run typecheck` | Vérification TypeScript |
