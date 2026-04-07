# Manuel technique développeur

## 1) Objectif du projet
TodoList est une application web de gestion de tâches personnelles avec authentification, tableau de bord, sous-tâches, favoris, recommandations et suivi de progression utilisateur.

## 2) Architecture générale
- **Frontend** : Next.js App Router + React (pages dans `src/app`).
- **Backend API** : routes Next.js dans `src/app/api`.
- **Couche métier** : services dans `src/lib` (`task.service.ts`, `task.factory.ts`, `auth.ts`).
- **Persistance** : PostgreSQL via Prisma ORM.
- **Auth** : NextAuth (provider Credentials, JWT session).

## 3) Arborescence utile
- `src/app` : pages UI (home, login, register, dashboard, profile).
- `src/app/api` : endpoints REST pour auth, profil, tâches.
- `src/components` : composants UI (Sidebar, TodoList, TaskCard, TaskModal, TaskCalendar).
- `src/lib` : logique technique et métier.
- `src/types` : types TypeScript partagés.
- `prisma/schema.prisma` : modèle de données.

## 4) Modèle de données (résumé)
- **User** : compte utilisateur, profil, mot de passe hashé.
- **Task** : tâche principale ou sous-tâche via relation auto-référencée (`parentId`).
- Champs clés d’une tâche : `title`, `description`, `status`, `favorite`, `deadLine`, `estimatedTime`, `category`, `userId`.

## 5) Flux techniques principaux
### Inscription
1. `POST /api/register`
2. Vérification utilisateur existant.
3. Hash mot de passe (`bcrypt`).
4. Création user en base.

### Connexion
1. Formulaire login -> `signIn("credentials")`.
2. NextAuth vérifie email + mot de passe hashé.
3. Session JWT créée avec `user.id` dans le token.

### Gestion des tâches
- `GET /api/tasks?filter=...` : liste filtrée.
- `POST /api/tasks` : création.
- `PATCH /api/tasks/[id]` : édition.
- `DELETE /api/tasks/[id]` : suppression (sous-tâches incluses côté service).
- `GET /api/tasks/recommendations` : priorisation des tâches à faire.
- `GET /api/tasks/progress` : points, niveau, progression.

## 6) Sécurité et règles de gestion
- Toutes les routes métier exigent une session valide (`getServerSession`).
- Contrôle de propriété : une tâche ne peut être modifiée/supprimée que par son propriétaire (`userId`).
- Mots de passe stockés hashés uniquement.

## 7) Installation et démarrage (dev)
1. Installer les dépendances : `npm install`.
2. Configurer les variables d’environnement (`DATABASE_URL`, `NEXTAUTH_SECRET`, etc.).
3. Générer Prisma : `npx prisma generate`.
4. Appliquer le schéma : `npx prisma db push`.
5. Lancer : `npm run dev`.

## 8) Maintenance courante
- **Ajouter un champ tâche** :
  1) modifier `prisma/schema.prisma`,
  2) appliquer migration/push,
  3) mettre à jour types + factory + UI.
- **Ajouter un endpoint** : créer route dans `src/app/api`, déléguer logique à `src/lib`.
- **Débug auth** : vérifier `NEXTAUTH_SECRET`, session, et présence de `id` dans token/session.

## 9) Limites connues / dette technique
- Pas de tests automatiques présents dans le dépôt.
- Pas de validation schéma centralisée (ex: Zod) côté API.
- I18N non implémentée (UI mixte anglais/français).