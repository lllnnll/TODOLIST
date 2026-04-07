# Description technique du projet

## Langage principal
- **TypeScript** (frontend + backend).

## Frameworks et librairies principales
- **Next.js 16** : framework fullstack React (routing, API routes, rendu).
- **React 19** : interface utilisateur.
- **NextAuth** : authentification (Credentials, session JWT).
- **Prisma** : ORM / accès base de données.
- **PostgreSQL** : SGBD relationnel.
- **bcrypt** : hash/validation des mots de passe.
- **Tailwind** : styling.

## Dépendances externes
- **Base PostgreSQL** (service externe local ou cloud).
- **Variables d’environnement** requises pour la connexion DB et la sécurité auth.

## Outils de développement
- **TypeScript** : typage statique.
- **Prisma** : génération et synchronisation du schéma.

## Commandes utiles
- `npm run dev` : lancement local.
- `npx prisma generate` / `npx prisma db push` : gestion du schéma Prisma.