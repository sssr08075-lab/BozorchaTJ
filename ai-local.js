(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const panel=$("#localAiPanel"), openBtn=$("#aiToggle"), closeBtn=$("#aiClose");
  const log=$("#localAiMessages"), form=$("#localAiForm"), status=$("#localAiStatus");
  if(!panel||!openBtn||!form||!log)return;
  const norm=s=>String(s||"").toLocaleLowerCase("tg").replace(/[ё]/g,"е").replace(/[^\\p{L}\\p{N}\\s.-]/gu," ").replace(/\\s+/g," ").trim();
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money=n=>Number(n||0).toLocaleString("tg-TJ")+" сомонӣ";
  const data=()=>window.BozorchaLocalData||null;
  const products=()=>data()?.getProducts?.()||[];
  const categories=()=>data()?.getCategories?.()||[];
  const add=(text,who="bot",html=false)=>{
    const node=document.createElement("div");node.className="ai-bubble "+(who==="user"?"ai-user":"ai-bot");
    if(html)node.innerHTML=text;else node.textContent=text;
    log.append(node);log.scrollTop=log.scrollHeight;
  };
  const has=(s,words)=>words.some(w=>s.includes(w));
  function reply(q){
    const s=norm(q), list=products(), cats=categories();
    if(!s)return "Саволро нависед, ман кӯмак мекунам.";
    if(has(s,["салом","ассалом","субҳ","рӯз ба хайр","салом алейк"]))return "Салом! Хуш омадед ба BOZORCHA TJ. Чӣ маҳсулот меҷӯед?";
    if(has(s,["категория","бахш","каталог","навъ"]))return "Дар каталог ин категорияҳо ҳастанд: "+cats.join(", ")+". Барои дидан тугмаи «Каталог»-ро зер кунед.";
    if(has(s,["чӣ тавр фармоиш","чи тавр фармоиш","фармоиш диҳам","харид кунам","чӣ хел харам","чи хел харам"]))return "Маҳсулотро дар каталог интихоб кунед, тафсилот ва маълумоти фурӯшандаро бинед, баъд «Фармоиш»-ро пахш кунед. Барои сабти фармоиш бояд ба аккаунт ворид шуда бошед.";
    if(has(s,["фурӯшанда","мағоза куш","мол гузор","маҳсулот нашр","эълон гузор"]))return "Барои фурӯш тугмаи «Фурӯш + Чат»-ро кушоед, ворид шавед ва маълумоти мағозаро сабт кунед. Баъд аз тасдиқи мағоза метавонед маҳсулот нашр кунед.";
    if(has(s,["чат","паём","бо фурӯшанда","тамос"]))return "Чати хусусӣ дар қисми «Фармоишҳо» дастрас аст. Фармоишро кушоед ва «Кушодани чат»-ро интихоб кунед.";
    if(has(s,["пардохт","корт","visa","mastercard","мир"]))return "Маълумоти усулҳои пардохтро танҳо аз саҳифаи маҳсулот ё фурӯшанда тасдиқ кунед. Ман дар ин версия пардохтро иҷро намекунам ва маълумоти кортро қабул намекунам.";
    if(has(s,["арзонтарин","арзон","камнарх","нархи паст"])) {
      const cheapest=[...list].filter(p=>Number.isFinite(Number(p.price))).sort((a,b)=>Number(a.price)-Number(b.price)).slice(0,5);
      if(!cheapest.length)return "Ҳоло маълумоти маҳсулот дастрас нест. Интернетро пайваст карда, каталогро нав кунед.";
      return "Маҳсулоти арзонтарин:\\n"+cheapest.map((p,i)=>(i+1)+". "+p.name+" — "+money(p.price)+" ("+(p.category||"Дигар")+")").join("\\n");
    }
    if(has(s,["гаронтарин","қиматтарин"])) {
      const costly=[...list].filter(p=>Number.isFinite(Number(p.price))).sort((a,b)=>Number(b.price)-Number(a.price)).slice(0,5);
      return costly.length?"Маҳсулоти гаронтар:\\n"+costly.map((p,i)=>(i+1)+". "+p.name+" — "+money(p.price)).join("\\n"):"Маълумоти маҳсулот ҳоло дастрас нест.";
    }
    const matches=list.filter(p=>norm([p.name,p.category,p.description,p.stores?.name].join(" ")).includes(s)||s.split(" ").filter(w=>w.length>2).some(w=>norm([p.name,p.category,p.description,p.stores?.name].join(" ")).includes(w)));
    if(matches.length){
      const found=matches.slice(0,5);
      return "Ин маҳсулотҳоро ёфтам:\\n"+found.map((p,i)=>(i+1)+". "+p.name+" — "+money(p.price)+" · "+(p.category||"Дигар")).join("\\n")+"\\nМаҳсулотро кушоед, то маълумоти фурӯшанда ва тавсифро бинед.";
    }
    if(has(s,["маълумот","ёрӣ","кӯмак","чи кор","чӣ кор"]))return "Ман метавонам маҳсулот ва нархҳоро ҷустуҷӯ кунам, категорияҳоро фаҳмонам ва тарзи фармоиш ё фурӯшро нишон диҳам. Саволро мушаххастар нависед.";
    return "Дар маълумоти ҳозираи барнома ҷавоби дақиқ наёфтам. Номи маҳсулот, категория ё саволи худро дигар хел нависед. Маълумоти онлайн танҳо баъди боргирии каталог дастрас мешавад.";
  }
  function send(q){
    const value=String(q||"").trim();if(!value)return;
    add(value,"user");const answer=reply(value);add(answer);
  }
  function show(open){
    panel.hidden=!open;openBtn.setAttribute("aria-expanded",String(open));
    if(open){setTimeout(()=>form.elements.prompt?.focus(),80);status.textContent=(data()?.getCatalogCount?.()||0)+" маҳсулот дар маълумоти дастрас";}
  }
  openBtn.addEventListener("click",()=>show(panel.hidden));
  closeBtn?.addEventListener("click",()=>show(false));
  form.addEventListener("submit",e=>{e.preventDefault();const input=form.elements.prompt;send(input.value);input.value="";});
  panel.addEventListener("click",e=>{const b=e.target.closest("[data-ai-prompt]");if(b)send(b.dataset.aiPrompt);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)show(false);});
  window.addEventListener("bozorcha:catalog-updated",()=>{if(!panel.hidden)status.textContent=(data()?.getCatalogCount?.()||0)+" маҳсулот бор · маълумот нав шуд";});
  window.addEventListener("bozorcha:open-catalog",()=>{document.querySelector('[data-view="catalog"]')?.click();});
  status.textContent="Омода · интизори маълумоти каталог";
})();