# LocalImpact

Plateforme de signalement et de suivi des problèmes du quotidien sur un campus : matériel défectueux, accessibilité, éclairage, propreté, informatique.

Projet réalisé avec React à travers Next.js. Les choix techniques sont justifiés dans [ARCHITECTURE.md](ARCHITECTURE.md).

## Fonctionnalités

- Inscription et connexion par email, ou avec Google
- Trois rôles : utilisateur, responsable, administrateur
- Création d’un signalement avec photo facultative
- Recherche et filtres par catégorie, lieu et statut
- Soutien d’un signalement, une seule fois par personne
- Attribution à un responsable et suivi : nouveau → pris en charge → en cours → résolu
- Historique daté et signé, commentaires
- Tableau de bord par statut, catégorie et délai de résolution
- **Fonctionnalité originale :** score d’impact expliqué et détection des doublons pendant la saisie

## Stack

Next.js 16, React 19, TypeScript, Zod, Drizzle ORM, PostgreSQL, shadcn/ui, Tailwind CSS, Lucide, Recharts, Clerk, Vitest.

## Installation

Prérequis : Node.js 20.19 ou plus récent, et une base PostgreSQL.

```bash
npm install
cp .env.example .env     # puis renseigner DATABASE_URL
npm run db:migrate       # crée les tables
npm run db:seed          # ajoute les comptes et données de démonstration
npm run dev
```

L’application est disponible sur http://localhost:3000.

Pour lancer PostgreSQL localement avec Docker, avec la valeur par défaut de `.env.example` :

```bash
docker run -d --name localimpact-db -p 5433:5432 \
  -e POSTGRES_USER=localimpact -e POSTGRES_PASSWORD=localimpact -e POSTGRES_DB=localimpact \
  postgres:17
```

## Configuration

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `DATABASE_URL` | Oui | Connexion à PostgreSQL |
| `DATABASE_URL_UNPOOLED` | Avec un pooler | Connexion directe utilisée par les migrations |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Pour Google | Clé publique Clerk |
| `CLERK_SECRET_KEY` | Pour Google | Clé secrète Clerk |

Sans les clés Clerk, le bouton Google n’apparaît pas et l’application fonctionne par email et mot de passe. Pour activer Google, créer une application sur [clerk.com](https://clerk.com) et y activer le fournisseur Google.

`npm run build` a besoin d’une base déjà migrée, car l’accueil pré-rend le plan du campus.

## Comptes de démonstration

Mot de passe commun : `Demo2026!`

| Rôle | Email |
| --- | --- |
| Administrateur | `admin@localimpact.tn` |
| Responsable | `responsable@localimpact.tn` |
| Responsable | `karim@localimpact.tn` |
| Utilisateur | `etudiant@localimpact.tn` |

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm test` | Tests du domaine et des cas d’usage |
| `npm run lint` | ESLint, dont le respect des couches |
| `npm run typecheck` | Vérification TypeScript |
| `npm run db:generate` | Génère une migration après un changement de schéma |

## Limites connues

- La connexion Google n’a pas encore été testée de bout en bout : elle nécessite de vraies clés Clerk.
- Les emails des comptes classiques ne sont pas vérifiés. Une connexion Google sur le même email rejoint le compte existant.
- Pas de limitation du nombre de tentatives de connexion.
- La recherche classe au maximum 500 résultats, le score d’impact étant calculé par l’application.
- Les photos sont limitées à 2 Mo et stockées dans PostgreSQL.
- L’accueil public affiche le titre et le lieu des derniers signalements ouverts.
- Pas de notifications par email.

## Utilisation d’outils d’IA

Conformément au sujet, l’utilisation de l’IA est déclarée : ce projet a été développé avec l’assistance de Claude Code (Anthropic), pour la conception, le code, les tests et la documentation. Les commits concernés portent la mention `Co-Authored-By`.
