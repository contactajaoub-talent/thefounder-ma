// Server/build-only mode, never a client-side switch or a query parameter.
export function comingSoonMode(value){if(value===undefined||value==='false')return false;if(value==='true')return true;throw Error('COMING_SOON_MODE doit valoir exactement true ou false.');}
export const comingSoonPages=['index.html','mentions-legales.html','confidentialite.html','404.html'];
export const publicComingAssets=assets=>assets.filter(file=>file.startsWith('assets/preloader/')||file.startsWith('assets/coming-soon')||['assets/favicon-32.png','assets/apple-touch-icon.png','assets/og-thefounder.png'].includes(file));
const footer='<footer class="cs-footer"><div class="cs-legal-links"><a href="/">Accueil</a><a href="/mentions-legales">Mentions légales</a><a href="/confidentialite">Confidentialité</a><a href="mailto:contactajaoub@gmail.com">Nous écrire</a></div></footer>';
export function comingLegalDocument(html,file){
 const head=html.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g,'');
 let main=html.match(/<main\b[\s\S]*?<\/main>/)[0];
 if(file==='confidentialite.html'){
  const responsible=html.match(/<h2>Responsable du traitement<\/h2><p>[\s\S]*?<\/p>/)[0];
  main=`<main id="contenu"><div class="eyebrow">TheFounder · Confidentialité</div><h1>Votre intérêt, en toute confiance.</h1><p>Liste d’attente Coming Soon — version du 7 décembre 2026.</p>${responsible}
  <h2>Pourquoi ces coordonnées ?</h2><p>Avec votre consentement explicite, TheFounder recueille votre prénom, votre nom, votre adresse e-mail et votre numéro de téléphone pour gérer votre inscription et vous informer de son lancement. Ces champs sont obligatoires. L’inscription n’emporte aucun accord de démarchage commercial.</p>
  <h2>Enregistrement et accès</h2><p>La confirmation s’affiche uniquement après l’enregistrement réussi dans la base Supabase dédiée à TheFounder, située en Irlande. La date d’inscription, le consentement, sa date, sa version et le statut de l’inscription sont également enregistrés. Les coordonnées ne sont pas publiées et leur gestion est réservée au responsable autorisé du CRM.</p><p>Vercel intervient pour l’hébergement et la transmission. Supabase assure le stockage. Cloudflare Turnstile protège le formulaire contre les robots et peut traiter des informations techniques concernant votre appareil et votre connexion. Une empreinte salée de l’adresse IP limite les soumissions répétées ; vos réponses ne sont pas transmises à Turnstile. Ces prestataires peuvent traiter des données techniques hors du Maroc.</p>
  <h2>Conservation</h2><p>Les données de la liste sont conservées jusqu’au lancement, puis pendant 30 jours, sans jamais dépasser 12 mois après l’inscription. Une conversion manuelle vers le pipeline ne vaut pas consentement à la prospection. Les éventuels dossiers commerciaux sont distincts et restent soumis aux finalités et obligations applicables à cette relation.</p>
  <h2>Votre choix et vos droits</h2><p>Vous pouvez retirer votre consentement ou demander l’accès, la rectification ou la suppression de votre inscription en écrivant à <a href="mailto:contactajaoub@gmail.com">contactajaoub@gmail.com</a>. L’inscription à la liste est facultative : vous pouvez aussi choisir de nous contacter directement par e-mail.</p><p>Les messages envoyés à cette adresse sont acheminés et stockés par Gmail selon les règles de Google. Aucun outil de suivi publicitaire n’est ajouté pour cette page. La protection Turnstile reste un mécanisme technique de sécurité.</p>
  <h2>Informations complémentaires</h2><p>Cette notice décrit les traitements et ne constitue pas une attestation de conformité ou d’exemption de formalités. Autorité de référence : <a href="https://www.cndp.ma/">CNDP</a>. Informations des prestataires : <a href="https://supabase.com/privacy">Supabase</a>, <a href="https://vercel.com/legal/privacy-notice">Vercel</a>, <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a> et <a href="https://policies.google.com/privacy?hl=fr">Google</a>.</p></main>`;
 }
 return '<!doctype html><html lang="fr"><head>'+head+'<link rel="stylesheet" href="/assets/coming-soon.css"></head><body><div class="cs-shell cs-document"><header class="cs-header"><a class="cs-brand" href="/" aria-label="TheFounder — Accueil"><img src="/assets/preloader/thefounder-wordmark.png" width="1063" height="160" alt="TheFounder"></a></header>'+main+footer+'</div></body></html>';
}
export function comingNotFound(html){return comingLegalDocument(html,'404.html').replace(/<main\b[\s\S]*?<\/main>/,'<main><h1>Cette page est introuvable.</h1><p><a href="/">Retrouver TheFounder</a></p></main>');}
export function comingRoutes(routedPages,cleanUrlForPage){
 const legal=new Set(['mentions-legales.html','confidentialite.html']);
 return [{src:'^/crm(?:/.*)?$',status:307,headers:{Location:'https://thefounder-crm.vercel.app/','X-Robots-Tag':'noindex, nofollow, noarchive'}},...routedPages.filter(file=>!legal.has(file)).flatMap(file=>[
  {src:'^'+cleanUrlForPage(file)+'/?$',status:302,headers:{Location:'/','X-Robots-Tag':'noindex, nofollow, noarchive'}},
  {src:'^/'+file.replace('.','\\.')+'$',status:302,headers:{Location:'/','X-Robots-Tag':'noindex, nofollow, noarchive'}}
 ])];
}
