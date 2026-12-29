# LAUREY SOULIERS

Boutique de chaussures femme à Meiganga (Adamaoua, Cameroun). PWA installable, commandes sur WhatsApp (+237 699 48 31 38), espace d'administration mobile.

## Structure

```
app/                  pages et routes API (Next.js, App Router)
  page.tsx            catalogue
  produit/[slug]/     fiche : vue multi-angles / 360° et zoom
  admin/              connexion et tableau de bord
  api/                commandes, statistiques, images, administration
components/           Shell (panier), Catalogue, Viewer, ProductPanel, admin/
lib/                  Neon (db), session (auth), lecture des données, WhatsApp
db/schema.sql         schéma Neon
public/               manifest.json, sw.js, offline.html, icônes, monogramme
scripts/              migration et génération des icônes
```

## Routes API

| Route | Méthodes | Accès |
|---|---|---|
| `/api/orders` | POST : enregistre la commande, renvoie le lien wa.me | public |
| `/api/events` | POST : visite, vue, rotation, zoom, panier, clic WhatsApp | public |
| `/api/images/[id]` | GET : photo WebP (`?t=1` pour la vignette) | public |
| `/api/admin/login`, `logout` | POST | mot de passe |
| `/api/admin/overview` | GET : indicateurs, commandes, palmarès, modèles | admin |
| `/api/admin/images` | POST : une photo, convertie en WebP | admin |
| `/api/admin/products`, `/[id]` | POST, PATCH, DELETE | admin |
| `/api/admin/orders/[id]` | PATCH : statut | admin |
| `/api/admin/categories` | POST, PATCH, DELETE | admin |

## Déploiement sur Vercel

1. Importer ce dépôt dans Vercel (framework Next.js détecté).
2. Onglet **Storage** du projet : créer ou relier une base **Neon** (`DATABASE_URL` est ajoutée automatiquement).
3. **Settings → Environment Variables** : `ADMIN_PASSWORD` (10 caractères minimum), `SESSION_SECRET` (`openssl rand -hex 32`), `NEXT_PUBLIC_SITE_URL`.
4. **Redéployer** : le build crée les tables (`scripts/migrate.mjs`).
5. Ouvrir `/admin`, créer les familles puis publier les premiers modèles.

Installer l'application : Android (Chrome) « Installer l'application » ; iPhone (Safari) Partager puis « Sur l'écran d'accueil ».

## En local

```
cp .env.example .env.local   # remplir les valeurs
npm install
node --env-file=.env.local scripts/migrate.mjs
npm run dev
```

## À savoir

- Le monogramme (`components/Logo.tsx`, `public/brand/monogram.svg`) est à remplacer par le fichier officiel ; relancer ensuite `npm run icons`.
- Les photos sont stockées dans Neon : environ quelques milliers de photos tiennent dans l'offre gratuite de 1 Go.
- « Ventes estimées » additionne les commandes marquées « Confirmée et livrée » sur 30 jours.
