import json,sys
# (2 Dec 2026) the four new winter buildings' items (Audrey: "Bug, price missing"; her "Now, at my computer"): same steps as the 14 Nov items
T=1561957805
D="/home/claude/iap4/"
NW='In the game, open the Shop (left side of the screen) and its "Seasonal coops" tab (in winter, 1 December to 28 February). Each winter building shows its coin price and this price; it can be bought once its breed\'s coop is on the farm, and is then moved into from the coop\'s card. "Restore purchases" is in Settings. The building can also be bought with in-game coins.'
EW="A winter building for your coop, yours for good."; FW="Un bâtiment d’hiver pour votre poulailler, à vous."
P=[("Village Post Office","winter.sus","NON_CONSUMABLE","1.99","Village Post Office",EW,"Bureau de poste du village",FW,NW,"winter_sus.png"),
("Pâtisserie","winter.mar","NON_CONSUMABLE","1.99","Pâtisserie",EW,"Pâtisserie",FW,NW,"winter_mar.png"),
("Star Observatory","winter.ara","NON_CONSUMABLE","1.99","Star Observatory",EW,"Observatoire des étoiles",FW,NW,"winter_ara.png"),
("Lantern Pavilion","winter.coc","NON_CONSUMABLE","1.99","Lantern Pavilion",EW,"Pavillon des lanternes",FW,NW,"winter_coc.png")]
for x in P: assert len(x[4])<=35 and len(x[5])<=55 and len(x[6])<=35 and len(x[7])<=55,(x[1],len(x[4]),len(x[5]),len(x[6]),len(x[7]))
HDEF="window.N=x=>x.replace(/\\s+/g,' ').trim();window.B=(t,r)=>{const e=[...(r||document).querySelectorAll('button')].filter(b=>N(b.textContent)===N(t)&&!b.disabled&&b.offsetParent);if(!e.length)throw new Error('no button '+t);e[e.length-1].click();return 'clicked '+t};window.D=()=>document.querySelector('[role=dialog]');window.SEL=(v)=>{const s=D().querySelector('select');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,v);s.dispatchEvent(new Event('change',{bubbles:true}));return s.value};window.GONE=()=>new Promise((r,j)=>{let n=0;const i=setInterval(()=>{if(!D()){clearInterval(i);r()}else if(++n>110){clearInterval(i);j(new Error('dialog still open: '+D().innerText.slice(-150)))}},300)});"
def js(code): return {"name":"javascript_tool","input":{"action":"javascript_exec","tabId":T,"text":code}}
def c(a,**k): return {"name":"computer","input":dict(action=a,tabId=T,**k)}
def typ(t,s): return c("type",text=t,action_summary=s)
def wait(n): return c("wait",duration=n)
def upload(ref,i): return [{"name":"file_upload","input":{"tabId":T,"ref":ref,"paths":[D+P[i][9]]}},wait(10),js("const m=document.querySelector('main').innerText;(m.match(/com\\.featherandfield[\\w.]+/)||[''])[0]+' | img '+!!document.querySelector('img[alt=SOURCE]')+' | '+(m.match(/Capture d’écran[\\s\\S]{0,40}/)||[''])[0].replace(/\\s+/g,' ')")]
def product(i):
    ref,code,typ_,price,en,end,fr,frd,note,img=P[i]; pc=price.replace(".",",")+" £"; pid="com.featherandfield.game."+code
    plus="[...document.querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||b.title||b.textContent).trim()==='Créer un achat intégré')"
    def names(loc,nm,ds,lab):
        return [js("SEL('%s');D().querySelector('#name').focus();'lang set'"%loc),typ(nm,"Types the %s display name"%lab),js("D().querySelector('#description').focus();'ok'"),typ(ds,"Types the %s description"%lab),
                js("const v=[D().querySelector('select').value,D().querySelector('#name').value,D().querySelector('#description').value];B('Enregistrer',D());JSON.stringify(v)"),js("await GONE();'names saved'"),wait(2)]
    return [{"name":"navigate","input":{"tabId":T,"url":"https://appstoreconnect.apple.com/apps/6831354761/distribution/iaps"}},
      js("await new Promise((r,j)=>{let n=0;const i=setInterval(()=>{if("+plus+"){clearInterval(i);r()}else if(++n>130){clearInterval(i);j(new Error('list not loaded'))}},300)});"+HDEF+plus+".click();'clicked +'"),wait(2),
      js("SEL('%s');D().querySelector('#name').focus();'type set'"%typ_),typ(ref,"Types the reference name "+ref),js("D().querySelector('#productId').focus();'ok'"),typ(pid,"Types the product ID"),
      js("const v=[D().querySelector('select').value,D().querySelector('#name').value,D().querySelector('#productId').value];if(v.join('|')!=='%s|%s|%s')throw new Error('fields wrong '+v);B('Créer',D());JSON.stringify(v)"%(typ_,ref,pid)),
      js("await new Promise((r,j)=>{let n=0;const i=setInterval(()=>{const m=document.querySelector('main');if(document.querySelector('#iap-or-subscription-review-notes')&&m&&m.innerText.includes('%s')&&!D()){clearInterval(i);r()}else if(++n>130){clearInterval(i);j(new Error('product page not loaded'))}},300)});location.href"%pid),wait(2),
      js("const t=document.querySelector('#iap-or-subscription-review-notes');t.scrollIntoView({block:'center'});t.focus();'notes focused'"),typ(note,"Types a note for Apple's reviewers saying where the purchase is in the game"),
      js("B('Ajouter la tarification')"),wait(2),
      js("const b=[...D().querySelectorAll('button')].find(b=>/\\(USD\\)/.test(b.textContent));if(!b)throw new Error('no country');b.click();'country list'"),wait(1),typ("Royaume","Searches the country list for Royaume-Uni"),wait(2),
      js("B('Royaume-Uni (GBP)')"),wait(1),js("B('Choisir',D())"),wait(1),typ(price,"Searches the price list for "+price),wait(2),
      js("B('%s')"%pc),wait(1),js("const t=N(D().innerText);if(!/Royaume-Uni \\(GBP\\)/.test(t)||!/(^| )%s/.test(t))throw new Error('price not set: '+t.slice(-200));B('Suivant',D())"%pc.replace(" "," ")),wait(4),
      js("B('Suivant',D())"),wait(4),js("const t=N(D().innerText);if(!t.includes(N('Royaume-Uni (GBP) %s')))throw new Error('confirm page wrong: '+t.slice(0,300));B('Confirmer',D())"%pc),js("await GONE();'price confirmed'"),wait(2),
      js("B('Configurer la disponibilité')"),wait(4),js("const t=D().innerText.slice(0,40);B('Terminé',D());t"),wait(2),
      js("B('Enregistrer')"),wait(8),js("const e=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Enregistrer'&&!b.disabled&&b.offsetParent);e?(e.click(),'saved again'):'already saved'"),wait(5),
      js("B('Ajouter')"),wait(2)]+names("en-GB",en,end,"English")+[
      js("const h=[...document.querySelectorAll('h2,h3')].find(e=>e.textContent.trim().startsWith('Nom d’affichage et description'));const b=h&&(h.querySelector('button')||h.parentElement.querySelector('button'));if(!b)throw new Error('no plus');b.click();'plus'"),wait(2)]+names("fr-FR",fr,frd,"French")+[
      js("const m=document.querySelector('main').innerText;document.querySelector('#iap-or-subscription-review-notes').scrollIntoView({block:'center'});JSON.stringify({names:(m.match(/LANGUES[\\s\\S]{0,200}/)||[''])[0].replace(/\\s+/g,' '),type:(m.match(/Consommable|Non consommable/)||[''])[0],price:/Prix actuel/.test(m),avail:/Tous les pays ou régions sélectionnés/.test(m),id:(m.match(/com\\.featherandfield[\\w.]+/)||[''])[0],notes:document.querySelector('#iap-or-subscription-review-notes').value.length,save:[...document.querySelectorAll('button')].filter(b=>/^Enregistr/.test(b.textContent.trim())&&b.offsetParent).map(b=>b.textContent.trim())})"),
      wait(2),{"name":"find","input":{"tabId":T,"query":"review screenshot file input (Capture d’écran)"}}]
a=sys.argv[1:]
acts=[]
if a[0]=='up': acts+=upload(a[1],int(a[2])); a=a[3:]
if a: acts+=product(int(a[0]))
print(json.dumps(acts,ensure_ascii=False))
