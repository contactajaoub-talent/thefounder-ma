# Coming Soon — publication autorisée le 12 décembre 2026

Le client autorise explicitement la validation `comingSoonApproved`, la réutilisation du CAPTCHA réel, l'activation de la liste d'attente dans le CRM existant et la publication sur les deux domaines. Cette autorisation remplace la consigne antérieure interdisant ces corrections ciblées. Les autres validations ne sont pas modifiées.

Les 134 fichiers de départ correspondent octet pour octet aux fichiers sources du déploiement du 7 décembre `dpl_9ijC6jFUyyzuJGdW2MGSQnwCBaTq`. Aucun code local plus récent du site vitrine n'est incorporé. Les six sections, ressources originales du preloader, styles et comportements du site complet restent conservés.

## Configuration du projet Vercel existant

- Projet : `thefounder-ma-pcwy` ; framework statique ; Node 24 ; `npm run build` ; sortie `dist/`.
- Production : `COMING_SOON_MODE=true`.
- `THEFOUNDER_WAITLIST_URL=https://crm.thefounder.ma/api/waitlist`.
- `THEFOUNDER_WAITLIST_SITE_KEY` : clé publique réelle du widget existant, autorisant les domaines du site. Aucune clé de test en production.
- La clé privée CAPTCHA reste dans Supabase. Le secret HMAC dédié est conservé uniquement dans Vercel CRM et Supabase.
- La protection Vercel des déploiements techniques reste active ; aucun accès anonyme aux données CRM n'est accordé.

## Retour au site complet sans modifier le code

1. Fermer les nouvelles inscriptions avec `WAITLIST_INTAKE_ENABLED=false` dans les environnements serveur Vercel CRM et Supabase, puis redéployer le CRM pour appliquer sa variable.
2. Passer **uniquement** `COMING_SOON_MODE=false` dans l'environnement Production du projet public.
3. Redéployer la source du dernier déploiement public validé avec les variables Production. Ce build restaure les pages et ressources du site complet. Aucun changement HTML/CSS/JavaScript ni suppression de données n'est nécessaire.
4. À la date réelle du lancement, utiliser l'action propriétaire « Enregistrer le lancement » dans la liste d'attente pour appliquer lancement +30 jours, avec un maximum de 12 mois après inscription. Cette action n'envoie aucun message.

Pour réactiver le pré-lancement, rouvrir la collecte validée et repasser `COMING_SOON_MODE=true`, puis redéployer. Ne pas promouvoir une ancienne Preview `noindex` ni réactiver un ancien build en oubliant ses variables.

Pendant Coming Soon, seules l'accueil, les mentions légales, la confidentialité et la page 404 sont exportés. Les anciennes routes sont redirigées vers l'accueil ; les ressources du site complet et du diagnostic ne sont pas publiées. Le CRM demeure séparé, avec sa session Supabase et ses droits propriétaire.
