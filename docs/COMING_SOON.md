# Mode pré-lancement TheFounder

Le site vitrine et son preloader restent conservés. La publication et les corrections ciblées sont explicitement autorisées le 12 décembre 2026 : voir [la configuration Production et la procédure de retour](COMING_SOON_PRODUCTION.md).

## Fonctionnement

`COMING_SOON_MODE` est lu au build, exclusivement côté serveur. Valeurs acceptées : `true`, `false` ; absent équivaut à `false`. Un redéploiement est nécessaire pour changer de mode.

- `true` : export de Coming Soon, mentions légales, confidentialité et 404 seulement. Les anciennes routes connues sont redirigées temporairement vers `/` ; leurs fichiers HTML, CSS, JS et les ressources de diagnostic ne sont pas exportés. `/crm` redirige vers le CRM existant. Aucun paramètre d’URL ne permet de réactiver le site complet.
- `false` : export du site vitrine existant, sans modification de ses sources. Les données et l’onglet CRM de liste d’attente restent conservés.

L’accès au site complet pendant le pré-lancement se fait par un déploiement Preview distinct avec `COMING_SOON_MODE=false`, derrière Vercel Authentication. Ne pas supprimer la protection `all_except_custom_domains`, ne pas créer de domaine public pour cette Preview, ne pas diffuser de secret de contournement.

## Variables du build public

| Variable | Usage |
| --- | --- |
| `COMING_SOON_MODE` | `true` pour Coming Soon, `false` pour le site complet |
| `THEFOUNDER_WAITLIST_URL` | URL HTTPS du gateway du CRM existant, se terminant par `/api/waitlist` |
| `THEFOUNDER_WAITLIST_SITE_KEY` | Clé **publique** Cloudflare Turnstile, avec domaines autorisés adaptés |

La clé privée Turnstile, le secret HMAC et la clé Supabase privilégiée restent exclusivement dans les environnements serveur du CRM/Supabase. Le navigateur ne reçoit que l’URL et la clé publique.

## Activation après validation du résultat

1. Valider la page, les textes, la collecte et la notice de confidentialité. Les formalités CNDP restent à traiter par l’éditeur ; aucune conformité ou exemption n’est présumée.
2. Suivre `docs/COMING_SOON_WAITLIST.md` dans le dépôt local du CRM : migration additive, Edge Function, secrets serveur, purge et Preview CRM. Garder la collecte fermée durant la préparation.
3. Faire une recette du parcours complet avec une origine Preview explicitement autorisée, une vraie clé Turnstile et un environnement de test autorisé. Les tests locaux fournis ont déjà réalisé le parcours avec Supabase local ; ils ne prouvent pas un enregistrement depuis le domaine de production.
4. Après accord explicite de publication, enregistrer la validation dans `config/release.json` (`comingSoonApproved`). L'accord du 12 décembre 2026 permet désormais de la positionner à `true`. Ne pas la contourner avec une valeur d’environnement ou une commande alternative.
5. Configurer les trois variables ci-dessus dans l’environnement Production du **projet existant** `thefounder-ma-pcwy`. Ouvrir le gateway et l’Edge Function uniquement lorsque les contrôles sont terminés.
6. Exécuter `npm ci`, `npm run lint`, `npm test`, puis `npm run build:production`. Contrôler les 17 fichiers publics et le manifeste, les redirections, le sitemap et l’absence de secrets.
7. Publier après autorisation, puis vérifier `https://thefounder.ma` et `https://www.thefounder.ma`, et une inscription réelle expressément autorisée, son apparition dans le CRM et son nettoyage.

## Désactivation / lancement

1. Fermer les nouvelles inscriptions (`WAITLIST_INTAKE_ENABLED=false` sur le gateway et l’Edge Function).
2. Dans le CRM, utiliser **Enregistrer le lancement** une fois à la date réelle du lancement. Cette action limite la conservation à cette date +30 jours, dans la limite des 12 mois initiaux. Elle n’envoie aucun e-mail. Pour une date passée vérifiée, la RPC propriétaire accepte `p_launched_at`.
3. Passer `COMING_SOON_MODE=false`, reconstruire et redéployer le projet public existant. Le site complet revient ; aucune inscription n’est supprimée lors de ce changement.
4. Garder la purge programmée active pour respecter les échéances. Exporter uniquement pour l’annonce consentie. Tout envoi collectif demande une action explicite de l’administrateur et un dispositif d’envoi autorisé.

En cas de défaut technique après activation, fermer d’abord la collecte et restaurer le déploiement antérieur validé. Ne jamais supprimer les tables de liste d’attente pour restaurer le site.

## Vérification locale

`npm test` vérifie notamment l’activation, la désactivation, les protections de build et de routes, la whitelist d’export et l’identité du preloader. `npm run lint` couvre les nouveaux modules. Le serveur HTTP local retire uniquement la directive CSP `upgrade-insecure-requests` de ses réponses loopback pour permettre WebKit en HTTP ; les fichiers générés et les en-têtes Vercel HTTPS conservent cette directive.

Les tests connectés et les captures multi-navigateurs sont produits par le projet CRM, qui orchestre aussi le build public et le gateway local.
