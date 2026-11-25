# LocalImpact

Plateforme de signalement et de suivi des problèmes du quotidien sur un campus : matériel défectueux, accessibilité, éclairage, propreté, informatique.

Projet réalisé avec React à travers Next.js.

## Fonctionnalités

- Inscription et connexion par email, ou avec Google
- Trois rôles : utilisateur, responsable, administrateur
- Création d’un signalement avec photo facultative
- Recherche et filtres par catégorie, lieu et statut
- Soutien d’un signalement, une seule fois par personne
- Attribution à un responsable et suivi : nouveau → pris en charge → en cours → résolu
- Historique daté et signé, commentaires
- Tableau de bord par statut, catégorie et délai de résolution
- **Fonctionnalités originales :**
  - score d’impact expliqué et détection des doublons pendant la saisie ;
  - notifications dans l’application : chacun est prévenu de ce qui le concerne (changement de statut, attribution, commentaire, résolution d’un problème soutenu, nouveau signalement pour les administrateurs) ;
  - escalade automatique : un signalement resté plus de 48 h « nouveau », 3 jours « pris en charge » ou 7 jours « en cours » passe « en retard », est signalé sur les cartes et au tableau de bord, et les administrateurs ainsi que le responsable attribué en sont avertis.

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

- La connexion Google a été testée en local avec des clés Clerk de développement, pas encore sur l’application déployée.
- Les emails des comptes classiques ne sont pas vérifiés. Une connexion Google sur le même email rejoint le compte existant.
- Pas de limitation du nombre de tentatives de connexion.
- La recherche classe au maximum 500 résultats, le score d’impact étant calculé par l’application.
- Les photos sont limitées à 2 Mo et stockées dans PostgreSQL.
- L’accueil public affiche le titre et le lieu des derniers signalements ouverts.
- Les notifications restent dans l’application, sans email : la cloche se met à jour toutes les 20 secondes, sans temps réel.
- Les délais d’escalade sont fixés dans le code (`src/domain/report/escalation.ts`), pas configurables depuis l’interface.

## Utilisation d’outils d’IA

Conformément au sujet, l’utilisation de l’IA est déclarée : ce projet a été développé avec l’assistance de Claude Code (Anthropic), pour la conception, le code, les tests et la documentation.
