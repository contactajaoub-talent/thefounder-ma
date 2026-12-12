/* No personal data in storage. A success is displayed only after confirmed persistence. */
(() => {
  'use strict';
  const form=document.getElementById('cs-form');if(!form)return;
  const cfg=window.TF_COMING_SOON_CONFIG||{},button=document.getElementById('cs-submit'),feedback=document.getElementById('cs-feedback'),success=document.getElementById('cs-success');
  let token='',widget=null,sending=false,requestId='',loadTimer,captchaSize='',resizeTimer;
  const uuid=()=>crypto.randomUUID?crypto.randomUUID():([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
  const message=text=>{feedback.textContent=text;feedback.hidden=false;};
  const resetCaptcha=()=>{token='';if(widget!==null&&window.turnstile)window.turnstile.reset(widget);};
  const unavailable='Les inscriptions sont momentanément indisponibles. Vous pouvez nous écrire par e-mail.';
  if(!cfg.waitlistEndpoint||!cfg.turnstileSiteKey){message(unavailable);button.disabled=true;return;}
  const allowedEndpoint=()=>{try{const u=new URL(cfg.waitlistEndpoint,window.location.origin);return u.protocol==='https:'||(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)&&['localhost','127.0.0.1'].includes(window.location.hostname));}catch{return false;}};
  if(!allowedEndpoint()){message(unavailable);return;}
  function mount(){
    if(!window.turnstile||widget!==null)return;
    clearTimeout(loadTimer);
    captchaSize=document.getElementById('cs-captcha').clientWidth<300?'compact':'flexible';
    widget=window.turnstile.render('#cs-captcha',{sitekey:cfg.turnstileSiteKey,action:'waitlist',theme:'light',size:captchaSize,appearance:'interaction-only',callback:value=>{token=value;feedback.hidden=true;},'expired-callback':()=>{token='';},'error-callback':()=>{token='';message('La vérification de sécurité est indisponible. Réessayez dans un instant.');}});
    button.disabled=false;
  }
  if(window.turnstile)mount();else{
    window.tfComingSoonTurnstileReady=mount;
    const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?onload=tfComingSoonTurnstileReady&render=explicit';script.async=true;script.defer=true;script.onerror=()=>message('La vérification de sécurité n’a pas pu être chargée. Vérifiez votre connexion, puis rechargez la page.');document.head.append(script);
    loadTimer=setTimeout(()=>{if(!window.turnstile)message('La vérification de sécurité prend plus de temps que prévu. Vérifiez votre connexion ou rechargez la page.');},15000);
  }
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{const size=document.getElementById('cs-captcha').clientWidth<300?'compact':'flexible';if(widget!==null&&window.turnstile&&size!==captchaSize){window.turnstile.remove(widget);widget=null;token='';mount();}},150);});
  form.addEventListener('input',()=>{if(!sending)requestId='';});
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(sending||!form.reportValidity())return;
    const data=new FormData(form),phone=String(data.get('phone')||'').trim().replace(/[\s().-]/g,'').replace(/^00/,'+');
    if(String(data.get('first_name')).trim().length+String(data.get('last_name')).trim().length>159){message('Vos nom et prénom sont trop longs pour ce formulaire. Vous pouvez nous contacter par e-mail.');return;}
    if(!/^\+[1-9]\d{7,14}$/.test(phone)){message('Indiquez un numéro de téléphone valide avec son indicatif international.');document.getElementById('cs-phone').focus();return;}
    if(!token){message('Veuillez terminer la vérification de sécurité avant de vous inscrire.');return;}
    requestId=requestId||uuid();sending=true;button.disabled=true;button.setAttribute('aria-busy','true');button.querySelector('span').textContent='Inscription en cours…';feedback.hidden=true;
    const controller=new AbortController(),requestTimeout=setTimeout(()=>controller.abort(),20000);
    try{
      const response=await fetch(cfg.waitlistEndpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({submissionId:requestId,first_name:String(data.get('first_name')||'').trim(),last_name:String(data.get('last_name')||'').trim(),email:String(data.get('email')||'').trim().toLowerCase(),phone,consent:data.get('consent')==='on',website:String(data.get('website')||''),turnstileToken:token}),signal:controller.signal});
      const result=await response.json().catch(()=>({}));
      if(!response.ok||result.ok!==true||result.stored!==true||!['registered','already_registered'].includes(result.status)){
        const errors={rate_limited:'Trop de demandes ont été envoyées. Réessayez un peu plus tard.',captcha_rejected:'La vérification de sécurité a expiré. Veuillez la refaire.',invalid_payload:'Vérifiez vos coordonnées et votre consentement avant de réessayer.',submission_conflict:'La demande a changé. Vérifiez vos coordonnées, puis réessayez.'};
        if(result.error==='submission_conflict')requestId='';throw Error(errors[result.error]||unavailable);
      }
      if(result.status==='already_registered')success.querySelector('p').textContent='Ces coordonnées figurent déjà sur notre liste. Vous serez informé du lancement.';
      form.hidden=true;success.hidden=false;success.focus();document.dispatchEvent(new Event('thefounder:waitlist-saved'));
    }catch(error){message(error.name==='TypeError'||error.name==='TimeoutError'||error.name==='AbortError'?'Nous n’avons pas pu confirmer votre inscription. Vérifiez votre connexion, puis réessayez.':error.message);resetCaptcha();}
    finally{clearTimeout(requestTimeout);sending=false;button.disabled=false;button.removeAttribute('aria-busy');button.querySelector('span').textContent='Être informé du lancement';}
  });
})();
