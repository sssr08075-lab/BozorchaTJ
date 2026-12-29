(() => {
  "use strict";
  const SUPABASE_URL = "https://ylcuaeqrvimwxfzwlepd.supabase.co";
  const SUPABASE_KEY = "sb_publishable_O3NrCbhyO-n6k1sweUk1Gg_0-aVM_2X";
  const BUCKET = "product-photos";
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const digits = v => String(v || "").replace(/\D/g, "");
  const tgHandle = v => String(v || "").trim().replace(/^@/, "");
  const money = v => Number(v || 0).toLocaleString("tg-TJ");
  const STATUS = {new:"Нав",accepted:"Қабул шуд",processing:"Дар иҷро",completed:"Иҷро шуд",cancelled:"Бекор шуд"};
  const STORE_STATUS = {pending:"Интизор",approved:"Тасдиқшуда",rejected:"Радшуда",inactive:"Ғайрифаъол"};
  const ADMIN_ACTIONS = {
    pending:[["approved","Тасдиқ"],["rejected","Рад"]],
    approved:[["inactive","Ғайрифаъол"],["rejected","Рад"]],
    inactive:[["approved","Фаъол кардан"],["rejected","Рад"]],
    rejected:[["approved","Тасдиқ"]]
  };
  const AUTH_ERRORS = [
    ["Invalid login credentials","Почта ё парол нодуруст аст."],
    ["User already registered","Ин почта аллакай сабт шудааст."],
    ["Password should be at least","Парол бояд на кам аз 6 аломат бошад."],
    ["Email not confirmed","Аввал почтаи худро тасдиқ кунед."],
    ["Unable to validate email address","Суроғаи почта нодуруст аст."],
    ["Too many requests","Дархостҳо зиёд шуданд. Каме интизор шавед."]
  ];
  let authMode = "login";
  let authListeners = [];
  let geo = null;
  let storeGeo = null;
  let editingProductId = null;
  let chatChannel = null;
  let buyerChatChannel = null;
  let sellerChatChannel = null;

  function messageFromError(error, fallback) {
    const raw = String(error?.message || "");
    const found = AUTH_ERRORS.find(x => raw.includes(x[0]));
    return found ? found[1] : (raw || fallback || "Хатогӣ рух дод. Дубора кӯшед.");
  }
  async function getUser() {
    const {data,error} = await sb.auth.getUser();
    if (error) console.warn("Auth:", error.message);
    return data?.user || null;
  }
  function showAuthUI(user) {
    const auth=$("#authBox"),logout=$("#logoutBar"),email=$("#userEmail"),profile=$("#profilePanel"),sellerPrompt=$("#sellerAuthPrompt");
    if(auth)auth.hidden=!!user;if(logout)logout.hidden=!user;if(profile)profile.hidden=!user;if(sellerPrompt)sellerPrompt.hidden=!!user;
    if(email)email.textContent=user?.email||"";
    if(user){const meta=user.user_metadata||{},name=String(meta.full_name||meta.name||"").trim();
      if($("#profileDisplayName"))$("#profileDisplayName").textContent=name||"Истифодабаранда";
      if($("#profileDisplayEmail"))$("#profileDisplayEmail").textContent=user.email||"";
      if($("#profileEmail"))$("#profileEmail").value=user.email||"";
      const form=$("#profileForm");if(form){form.elements.full_name.value=name;form.elements.phone.value=meta.phone||"";}
    }
  }
  async function refreshAccountUI(){const user=await getUser();showAuthUI(user);}
  function notifyAuth() { authListeners.forEach(fn => { try { fn(); } catch(e) { console.error(e); } }); }
  sb.auth.onAuthStateChange(() => setTimeout(notifyAuth, 0));

  function setAuthMode(mode) {
    authMode = mode;
    const login = mode === "login";
    if ($("#authTitle")) $("#authTitle").textContent = login ? "Ворид" : "Сабти нав";
    if ($("#authSubmit")) $("#authSubmit").textContent = login ? "Ворид" : "Сабт шудан";
    if ($("#authToggle")) $("#authToggle").textContent = login ? "Ҳисоб надорам — сабт шавам" : "Ҳисоб дорам — ворид шавам";
    if ($("#authError")) $("#authError").hidden = true;
    const pass = $('#authForm [name="password"]');
    if (pass) pass.autocomplete = login ? "current-password" : "new-password";
    $(".signup-only").forEach(node=>node.hidden=login);
    const name=$("#authForm [name=full_name]");if(name)name.required=!login;
  }
  function wireAuth() {
    const form = $("#authForm");
    if (!form) return;
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const f = new FormData(form), email = String(f.get("email") || "").trim(), password = String(f.get("password") || "");
      const btn = $("#authSubmit"), err = $("#authError");
      btn.disabled = true; if (err) err.hidden = true;
      try {
        const full_name=String(f.get("full_name")||"").trim(),phone=String(f.get("phone")||"").trim();
        if(authMode==="signup"){
          const res=await sb.auth.signUp({email,password,options:{data:{full_name,phone}}});
          if(res.error)throw res.error;
          if(res.data.session){
            form.reset();notifyAuth();window.dispatchEvent(new CustomEvent("bozorcha:auth-success"));
          }else{
            window.__bozorchaPendingSignup={email,password,full_name,phone};
            form.hidden=true;$("#googleSignIn").hidden=true;$(".auth-divider").forEach(x=>x.hidden=true);$("#authToggle").hidden=true;
            $("#emailOtpPanel").hidden=false;$("#otpSentTo").textContent="Рамзи 6-рақама ба "+email+" фиристода шуд. Почтаи воридотӣ ва папкаи Spam-ро санҷед.";
            $("#otpError").hidden=true;$("#emailOtpPanel [name=token]").focus();
          }
        }else{
          const res=await sb.auth.signInWithPassword({email,password});
          if(res.error)throw res.error;
          form.reset();notifyAuth();window.dispatchEvent(new CustomEvent("bozorcha:auth-success"));
        }
      } catch(error) {
        if (err) { err.textContent = messageFromError(error); err.hidden = false; }
      } finally { btn.disabled = false; }
    });
    $("#authToggle")?.addEventListener("click", () => setAuthMode(authMode === "login" ? "signup" : "login"));
    $("#emailOtpForm")?.addEventListener("submit",async e=>{
      e.preventDefault();const pending=window.__bozorchaPendingSignup,token=String(new FormData(e.currentTarget).get("token")||"").trim(),button=$("#verifyEmailOtp"),error=$("#otpError");
      if(!pending){if(error){error.textContent="Маълумоти регистрация ёфт нашуд. Аз нав регистрация кунед.";error.hidden=false;}return;}
      button.disabled=true;if(error)error.hidden=true;
      try{
        const {data,error:verifyError}=await sb.auth.verifyOtp({email:pending.email,token,type:"signup"});
        if(verifyError)throw verifyError;
        if(!data.session)throw new Error("Почта тасдиқ шуд, аммо сессия оғоз нашуд. Ба аккаунт ворид шавед.");
        delete window.__bozorchaPendingSignup;$("#authForm").reset();$("#emailOtpForm").reset();
        $("#emailOtpPanel").hidden=true;$("#authForm").hidden=false;$("#googleSignIn").hidden=false;$(".auth-divider").forEach(x=>x.hidden=false);$("#authToggle").hidden=false;
        notifyAuth();window.dispatchEvent(new CustomEvent("bozorcha:auth-success"));
      }catch(errObj){const errorBox=$("#otpError");if(errorBox){errorBox.textContent=messageFromError(errObj,"Рамз нодуруст ё муҳлати он гузаштааст.");errorBox.hidden=false;}}
      finally{button.disabled=false;}
    });
    $("#resendEmailOtp")?.addEventListener("click",async()=>{
      const pending=window.__bozorchaPendingSignup,error=$("#otpError"),button=$("#resendEmailOtp");
      if(!pending)return;button.disabled=true;if(error)error.hidden=true;
      try{const {error:sendError}=await sb.auth.resend({type:"signup",email:pending.email});if(sendError)throw sendError;
        if(error){error.textContent="Рамзи нав фиристода шуд.";error.hidden=false;error.classList.remove("error");}
      }catch(e){if(error){error.classList.add("error");error.textContent=messageFromError(e,"Рамз фиристода нашуд.");error.hidden=false;}}
      finally{button.disabled=false;}
    });
    $("#backToAuth")?.addEventListener("click",()=>{
      $("#emailOtpPanel").hidden=true;$("#authForm").hidden=false;$("#googleSignIn").hidden=false;$(".auth-divider").forEach(x=>x.hidden=false);$("#authToggle").hidden=false;
      $("#otpError").hidden=true;
    });

    $("#googleSignIn")?.addEventListener("click",async()=>{
      const button=$("#googleSignIn"),err=$("#authError");button.disabled=true;if(err)err.hidden=true;
      try{
        const {error}=await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin+window.location.pathname}});
        if(error)throw error;
      }catch(error){if(err){err.textContent=messageFromError(error,"Воридшавӣ бо Google иҷро нашуд.");err.hidden=false;}button.disabled=false;}
    });
    $("#profileForm")?.addEventListener("submit",async e=>{
      e.preventDefault();const form=e.currentTarget,button=$("#profileSave"),status=$("#profileStatus"),user=await getUser();
      if(!user){if(status)status.textContent="Аввал ворид шавед.";return;}
      const full_name=String(form.elements.full_name.value||"").trim(),phone=String(form.elements.phone.value||"").trim();
      if(!full_name){if(status)status.textContent="Ному насабро ворид кунед.";return;}
      button.disabled=true;if(status)status.textContent="Сабт шуда истодааст…";
      const {data,error}=await sb.auth.updateUser({data:{full_name,phone}});button.disabled=false;
      if(error){if(status)status.textContent="Хато: "+messageFromError(error);return;}
      showAuthUI(data.user||user);if(status)status.textContent="Маълумоти профил нав шуд ✓";
    });
    $("#clearProfileData")?.addEventListener("click",async()=>{
      if(!confirm("Ному насаб ва рақами телефони профил пок карда шаванд? Аккаунт ва почтаи воридшавӣ нигоҳ дошта мешаванд."))return;
      const user=await getUser();if(!user)return;
      const {data,error}=await sb.auth.updateUser({data:{full_name:null,phone:null,name:null}});
      if(error){alert("Маълумот пок карда нашуд: "+messageFromError(error));return;}
      showAuthUI(data.user||user);const status=$("#profileStatus");if(status)status.textContent="Маълумоти шахсӣ пок карда шуд.";
    });
    $("#logoutBtn")?.addEventListener("click", async () => {
      const {error} = await sb.auth.signOut();
      if (error) alert(messageFromError(error,"Баромадан нашуд."));
      else notifyAuth();
    });
    setAuthMode("login");
  }

  function compressImage(file) {
    return new Promise((resolve,reject) => {
      if (!file || !file.size) return resolve(null);
      if (!file.type.startsWith("image/")) return reject(new Error("Файл бояд акс бошад."));
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1400 / Math.max(img.width,img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width*scale); canvas.height = Math.round(img.height*scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) { URL.revokeObjectURL(url); reject(new Error("Коркарди акс имкон надорад.")); return; }
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Акс коркард нашуд.")),"image/jpeg",0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Акс кушода нашуд.")); };
      img.src = url;
    });
  }
  async function uploadPhoto(file,userId) {
    const blob = await compressImage(file);
    if (!blob) return null;
    const path = userId + "/" + Date.now() + "-" + Math.random().toString(36).slice(2,8) + ".jpg";
    const {error} = await sb.storage.from(BUCKET).upload(path,blob,{contentType:"image/jpeg",upsert:false});
    if (error) throw error;
    return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  function initIndex() {
    const grid=$("#grid"), search=$("#search"), modal=$("#modal"), detail=$("#detail");
    if (!grid || !search || !modal || !detail) return;
    let catalog=[], activeCategory="all";
    let cart={};try{cart=JSON.parse(localStorage.getItem("bozor-cart")||"{}")}catch{}
    const saveCart=()=>{try{localStorage.setItem("bozor-cart",JSON.stringify(cart))}catch{}};
    function drawCart(){
      const box=$("#cartItems");if(!box)return;
      const items=Object.entries(cart).map(([id,q])=>[catalog.find(p=>String(p.id)===id),q]).filter(([p])=>p);
      box.innerHTML=items.length?items.map(([p,q])=>'<div class="cart-row"><b>'+esc(p.name)+'</b><p>'+money(p.price*q)+' сомонӣ</p><button data-minus="'+esc(p.id)+'">−</button> '+q+' <button data-plus="'+esc(p.id)+'">＋</button> <button data-buy="'+esc(p.id)+'">Фармоиш</button></div>').join(""):'<p>Сабад холӣ аст.</p>';
    }
    window.bozorCart={render:drawCart};
    window.BozorchaLocalData={
      getProducts:()=>catalog.map(p=>({...p})),
      getCategories:()=>[...new Set([...categoryNames,...catalog.map(p=>p.category||"Дигар")])],
      openProduct:id=>openDetail(id),
      openCatalog:()=>window.dispatchEvent(new CustomEvent("bozorcha:open-catalog")),
      getCatalogCount:()=>catalog.length
    };
    $("#cartItems")?.addEventListener("click",async e=>{
      const b=e.target.closest("button");if(!b)return;
      const id=b.dataset.minus||b.dataset.plus||b.dataset.buy;if(!id)return;
      if(b.dataset.minus){cart[id]--;if(cart[id]<=0)delete cart[id];}
      if(b.dataset.plus)cart[id]=Math.min(10000,(cart[id]||0)+1);
      if(b.dataset.buy){const p=catalog.find(x=>String(x.id)===id),store=Array.isArray(p?.stores)?p.stores[0]:p?.stores;if(!p||!store)return;b.disabled=true;try{if(await createOrder(p,store,cart[id]))delete cart[id];}finally{b.disabled=false;}}
      saveCart();drawCart();
    });
    $("#clearCart")?.addEventListener("click",()=>{if(confirm("Сабад тоза шавад?")){cart={};saveCart();drawCart();}});
    $("#assistantForm")?.addEventListener("submit",e=>{
      e.preventDefault();const q=e.currentTarget.elements.q.value.trim();if(!q)return;
      const matches=catalog.filter(p=>[p.name,p.category,p.description].join(" ").toLowerCase().includes(q.toLowerCase()));
      const log=$("#assistantLog");log.innerHTML='<p>'+ (matches.length?'Ёфт шуд: '+matches.length:'Мол ёфт нашуд. Калимаи дигарро санҷед.')+'</p>'+matches.slice(0,10).map(p=>'<button type="button" data-assist-id="'+esc(p.id)+'">'+esc(p.name)+' · '+money(p.price)+' сомонӣ</button>').join("");
    });
    $("#assistantLog")?.addEventListener("click",e=>{const b=e.target.closest("[data-assist-id]");if(b)openDetail(b.dataset.assistId);});
    function card(p) {
      return '<button class="card" type="button" data-id="'+esc(p.id)+'">'+
        (p.photo_url ? '<img src="'+esc(p.photo_url)+'" alt="" loading="lazy">' : '<div class="noimg"></div>')+
        '<span>'+esc(p.name)+'</span><small class="card-price">'+money(p.price)+' сомонӣ</small></button>';
    }
    const categoryNames=["Мошин ва нақлиёт","Электроника","Либос","Мебел","Хона ва боғ","Сохтмон","Зебоӣ ва саломатӣ","Кӯдакон","Варзиш","Хизматрасонӣ","Маҳсулоти хӯрока","Китоб ва канселярия","Ҳайвонот ва кишоварзӣ","Дигар"];
    function renderCategories() {
      const select=$("#categoryFilter"); if (!select) return;
      const cats=[...new Set([...categoryNames,...catalog.map(p=>p.category||"Дигар")])].sort((a,b)=>a.localeCompare(b,"tg"));
      const keep=activeCategory;
      select.innerHTML='<option value="all">Ҳамаи категорияҳо</option>'+cats.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join("");
      select.value=cats.includes(keep)?keep:"all"; activeCategory=select.value;
      const chips=$("#catalogCategoryChips");
      if(chips) chips.innerHTML='<button type="button" class="category-chip '+(activeCategory==="all"?"active":"")+'" data-chip-category="all">Ҳама</button>'+cats.map(c=>'<button type="button" class="category-chip '+(activeCategory===c?"active":"")+'" data-chip-category="'+esc(c)+'">'+esc(c)+'</button>').join("");
    }
    function render() {
      const q=search.value.trim().toLocaleLowerCase();
      const sort=$("#sortFilter")?.value||"newest";
      let items=catalog.filter(p=>{
        const store=Array.isArray(p.stores)?p.stores[0]:p.stores;
        const hay=[p.name,p.description,p.category,store?.name].join(" ").toLocaleLowerCase();
        return hay.includes(q) && (activeCategory==="all" || (p.category||"Дигар")===activeCategory);
      });
      if(sort==="priceAsc") items.sort((a,b)=>Number(a.price)-Number(b.price));
      else if(sort==="priceDesc") items.sort((a,b)=>Number(b.price)-Number(a.price));
      else if(sort==="nameAsc") items.sort((a,b)=>String(a.name).localeCompare(String(b.name),"tg"));
      else items.sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
      const count=$("#catalogCount"); if(count) count.textContent=items.length+" маҳсулот";
      grid.innerHTML=items.length?items.map(card).join(""):'<div class="catalog-empty"><strong>Маҳсулот ёфт нашуд</strong><p>Категория ё калимаи ҷустуҷӯро дигар кунед.</p><button type="button" class="btn ghost" data-reset-catalog>Тоза кардани филтрҳо</button></div>';
    }
    async function loadCatalog() {
      grid.innerHTML='<p class="empty">Каталог боргирӣ шуда истодааст…</p>';
      const {data,error}=await sb.from("products")
        .select("id,store_id,name,price,photo_url,lat,lng,category,description,created_at,stores(owner_id,name,address,lat,lng,phone,whatsapp,telegram,instagram,tiktok,facebook)")
        .order("created_at",{ascending:false}).limit(500);
      if(error) {
        console.error(error);
        try { catalog=JSON.parse(localStorage.getItem("bozor-products-cache")||"[]"); } catch { catalog=[]; }
        if(catalog.length){renderCategories();render();drawCart();grid.insertAdjacentHTML("afterbegin",'<p class="offline-note">Маълумоти охирини захирашуда нишон дода мешавад · офлайн</p>');window.dispatchEvent(new CustomEvent("bozorcha:catalog-updated")); document.getElementById("appLoader")?.classList.add("is-hidden");return;}
        grid.innerHTML='<p class="empty">Каталог боргирӣ нашуд. Пайвастшавӣ ва иҷозатҳои Supabase-ро санҷед.</p>'; document.getElementById("appLoader")?.classList.add("is-hidden"); return;
      }
      catalog=data||[];
      try { localStorage.setItem("bozor-products-cache",JSON.stringify(catalog)); } catch(e) { console.warn("Catalog cache:",e); }
      renderCategories(); render(); drawCart(); window.dispatchEvent(new CustomEvent("bozorcha:catalog-updated")); document.getElementById("appLoader")?.classList.add("is-hidden");
    }
    async function createOrder(p,store,qty) {
      const user=await getUser();
      if(!user) { alert("Барои фармоиш аввал ворид шавед."); return; }
      if(user.id===store.owner_id) { alert("Аз мағозаи худ фармоиш дода намешавад."); return; }
      const raw=qty ?? prompt("Миқдори маҳсулотро нависед:","1");
      if(raw===null) return;
      const quantity=Number(raw);
      if(!Number.isInteger(quantity)||quantity<1||quantity>10000) { alert("Миқдор бояд аз 1 то 10000 бошад."); return; }
      const btn=$("#makeOrderBtn"); if(btn) btn.disabled=true;
      const {error}=await sb.from("orders").insert({
        buyer_id:user.id,seller_id:store.owner_id,store_id:String(p.store_id),
        product_id:String(p.id),product_name:p.name,price:Number(p.price),quantity,status:"new"
      });
      if(btn) btn.disabled=false;
      if(error) { console.error(error); alert("Фармоиш сабт нашуд: "+messageFromError(error)); return; }
      alert("Фармоиш қабул шуд!");
      modal.hidden=true; renderOrders(); return true;
    }
    async function openBuyerSellerChat(product, store) {
      const user=await getUser();
      if(!user){alert("Барои навиштан аввал ба аккаунти BOZORCHA ворид шавед.");document.querySelector('[data-view="account"]')?.click();return;}
      if(user.id===store.owner_id){alert("Шумо ба мағозаи худ паём фиристода наметавонед.");return;}
      const wa=digits(store.whatsapp), whatsappUrl=wa?"https://wa.me/"+wa:"";
      const {data:existing,error:chatError}=await sb.from("buyer_store_chats").select("id")
        .eq("buyer_id",user.id).eq("store_id",store.id).eq("product_id",product.id).maybeSingle();
      if(chatError){alert("Чат кушода нашуд: "+messageFromError(chatError));return;}
      let chatId=existing?.id||null, sent=0;
      async function draw(){
        const list=$("#buyerChatMessages"); if(!list)return;
        if(!chatId){list.innerHTML='<p class="muted">Паёми аввалини худро нависед.</p>';return;}
        const {data:rows,error}=await sb.from("buyer_store_messages").select("id,sender_id,message,created_at")
          .eq("chat_id",chatId).order("created_at",{ascending:true}).limit(100);
        if(error){list.innerHTML='<p class="muted">Паёмҳо боргирӣ нашуданд.</p>';return;}
        const all=rows||[];
        list.innerHTML=all.length?all.map(m=>'<div class="message '+(m.sender_id===user.id?'mine':'')+'">'+esc(m.message)+'<small>'+new Date(m.created_at).toLocaleString("tg-TJ")+'</small></div>').join(""):'<p class="muted">Паёми аввалини худро нависед.</p>';
        sent=all.filter(m=>m.sender_id===user.id).length;
        list.scrollTop=list.scrollHeight;
      }
      detail.innerHTML='<div class="buyer-chat-head"><div><span class="eyebrow">ЧАТ БО ФУРӮШАНДА</span><h2>'+esc(store.name||"Мағоза")+'</h2><p>'+esc(product.name)+'</p></div><span class="chat-count" id="buyerChatCount">0 / 15</span></div>'+
        '<div id="buyerChatMessages" class="message-list buyer-direct-messages"><p class="muted">Боргирӣ…</p></div>'+
        '<div id="buyerChatLimit" class="chat-limit" hidden><strong>Лимити 15 паём ба анҷом расид.</strong><p>Барои идомаи суҳбат ба WhatsApp пайваст шавед.</p>'+(whatsappUrl?'<a class="btn whatsapp-continue" href="'+whatsappUrl+'" target="_blank" rel="noopener">Ба WhatsApp гузаштан ↗</a>':'<p class="muted">Фурӯшанда рақами WhatsApp-ро илова накардааст.</p>')+'</div>'+
        '<form id="buyerChatForm" class="message-form"><input name="message" maxlength="500" placeholder="Паём нависед (то 500 символ)…" required><button class="btn" type="submit">Фиристодан</button></form>';
      modal.hidden=false;
      await draw();
      const countEl=$("#buyerChatCount"), limitBox=$("#buyerChatLimit"), form=$("#buyerChatForm");
      const sync=()=>{countEl.textContent=Math.min(sent,15)+" / 15";limitBox.hidden=sent<15;form.hidden=sent>=15;};
      sync();
      if(buyerChatChannel)await sb.removeChannel(buyerChatChannel);
      const subscribe=()=>{if(!chatId)return;buyerChatChannel=sb.channel("buyer-direct-chat-"+chatId)
        .on("postgres_changes",{event:"INSERT",schema:"public",table:"buyer_store_messages",filter:"chat_id=eq."+chatId},async()=>{await draw();sync();}).subscribe();};
      subscribe();
      form.addEventListener("submit",async e=>{
        e.preventDefault();const input=form.elements.message,button=form.querySelector("button"),message=input.value.trim();if(!message)return;
        button.disabled=true;
        const {data,error}=await sb.rpc("send_bozorcha_message",{p_store_id:store.id,p_product_id:product.id,p_message:message});
        button.disabled=false;
        if(error){alert(messageFromError(error));return;}
        if(data?.blocked){sent=15;sync();return;}
        chatId=data.chat_id;sent=data.buyer_message_count||sent+1;input.value="";
        if(!buyerChatChannel)subscribe();
        await draw();sync();
      });
    }
    function openDetail(id) {
      const p=catalog.find(x=>x.id===id), store=p&&(Array.isArray(p.stores)?p.stores[0]:p.stores);
      if(!p||!store) return;
      const wa=digits(store.whatsapp), tg=tgHandle(store.telegram), phone=digits(store.phone);
      const profile=(platform,value)=>{
        const raw=String(value||"").trim(); if(!raw)return "";
        const domains={instagram:"instagram.com",tiktok:"tiktok.com",facebook:"facebook.com"};
        if(/^https:\/\//i.test(raw)){try{const u=new URL(raw);return [domains[platform],"www."+domains[platform]].includes(u.hostname.toLowerCase())?u.href:"";}catch{return "";}}
        const handle=raw.replace(/^@/,"").replace(/^\/+|\/+$/g,"");
        return handle?"https://"+domains[platform]+"/"+encodeURIComponent(handle):"";
      };
      const ig=profile("instagram",store.instagram), tt=profile("tiktok",store.tiktok), fb=profile("facebook",store.facebook);
      const mapLat=store.lat??p.lat, mapLng=store.lng??p.lng;
      const hasMap=mapLat!=null&&mapLng!=null;
      const mapUrl=hasMap?'https://www.google.com/maps?q='+encodeURIComponent(mapLat+','+mapLng):'';
      detail.innerHTML=
        (p.photo_url?'<img class="big" src="'+esc(p.photo_url)+'" alt="'+esc(p.name)+'">':'<div class="noimg detail-noimg">Акс нест</div>')+
        '<section class="detail-block"><p class="muted">МАЪЛУМОТИ МОЛ</p><p class="muted">'+esc(p.category||"Дигар")+'</p><h2>'+esc(p.name)+'</h2>'+
        '<p class="price">'+money(p.price)+' <small>сомонӣ</small></p>'+
        (p.description?'<p class="product-description">'+esc(p.description).replace(/\n/g,"<br>")+'</p>':'<p class="muted">Тавсифи иловагӣ пешниҳод нашудааст.</p>')+'</section>'+
        '<section class="detail-block store-detail"><p class="muted">МАЪЛУМОТИ ФУРӮШАНДА / МАҒОЗА</p>'+
        '<h3>'+esc(store.name||"Мағоза")+'</h3>'+
        (store.address?'<p><strong>Суроға:</strong> '+esc(store.address)+'</p>':'<p class="muted">Суроғаи мағоза ҳанӯз илова нашудааст.</p>')+
        (hasMap?'<a class="map-link" href="'+mapUrl+'" target="_blank" rel="noopener">⌖ Дидани ҷойгиршавии мағоза дар харита</a>':'<p class="muted">Ҷойгиршавӣ дар харита ҳанӯз сабт нашудааст.</p>')+
        (store.phone?'<p><strong>Телефон:</strong> '+esc(store.phone)+'</p>':'')+'</section>'+
        '<button class="btn" id="addCartBtn" type="button">＋ Ба сабад</button><button class="btn order-detail-btn" id="makeOrderBtn" type="button">Фармоиш додан</button><button class="btn ghost" id="messageSellerBtn" type="button">✉ Ба фурӯшанда навиштан</button>'+
        '<section class="detail-block"><p class="muted">АЛОҚА БО ФУРӮШАНДА</p><div class="contacts">'+
        (phone?'<a class="btn" href="tel:'+phone+'">☎ Занг задан</a>':"")+
        (wa?'<a class="btn" href="https://wa.me/'+wa+'" target="_blank" rel="noopener">WhatsApp</a>':"")+
        (tg?'<a class="btn ghost" href="https://t.me/'+encodeURIComponent(tg)+'" target="_blank" rel="noopener">Telegram</a>':"")+
        (ig?'<a class="btn ghost" href="'+esc(ig)+'" target="_blank" rel="noopener">Instagram ↗</a>':"")+
        (tt?'<a class="btn ghost" href="'+esc(tt)+'" target="_blank" rel="noopener">TikTok ↗</a>':"")+
        (fb?'<a class="btn ghost" href="'+esc(fb)+'" target="_blank" rel="noopener">Facebook ↗</a>':"")+
        '</div></section>';
      modal.hidden=false;
      $("#addCartBtn").addEventListener("click",()=>{cart[id]=(cart[id]||0)+1;saveCart();alert("Ба сабад илова шуд");});
      $("#makeOrderBtn").addEventListener("click",()=>createOrder(p,store));
      $("#messageSellerBtn").addEventListener("click",()=>openBuyerSellerChat(p,store));
    }
    search.addEventListener("input",render);
    $("#categoryFilter")?.addEventListener("change",e=>{activeCategory=e.target.value;renderCategories();render();});
    $("#sortFilter")?.addEventListener("change",render);
    $("#catalogCategoryChips")?.addEventListener("click",e=>{const b=e.target.closest("[data-chip-category]");if(!b)return;activeCategory=b.dataset.chipCategory;$("#categoryFilter").value=activeCategory;renderCategories();render();});
    grid.addEventListener("click",e=>{if(e.target.closest("[data-reset-catalog]")){activeCategory="all";search.value="";$("#categoryFilter").value="all";renderCategories();render();}});
    $(".home-category-grid [data-home-category],.home-all-cats").forEach(btn=>btn.addEventListener("click",()=>{
      const wanted=btn.dataset.homeCategory||"all";
      const select=$("#categoryFilter");
      const available=[...select.options].map(o=>o.value);
      activeCategory=available.includes(wanted)?wanted:"all";
      select.value=activeCategory;
      render();
      document.querySelector('.multi-link[data-view="catalog"]')?.click();
    }));
    grid.addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b)openDetail(b.dataset.id);});
    $("#closeModal")?.addEventListener("click",async()=>{modal.hidden=true;if(buyerChatChannel){await sb.removeChannel(buyerChatChannel);buyerChatChannel=null;}});
    modal.addEventListener("click",e=>{if(e.target===modal)modal.hidden=true;});
    loadCatalog();
  }

  function initTabs() {
    const views = {
      home: [".home-intro",".home-categories"],
      catalog: ["#buyer"],
      seller: ["#seller","#ordersSection"],
      orders: ["#ordersSection"],
      account: ["#settingsView"],
      cart: ["#cartView"]
    };
    const nav = $$(".multi-link");
    function showView(name, push=true) {
      const active = views[name] ? name : "home";
      const visible = new Set(views[active]);
      [".home-intro",".home-categories",".hero",".benefit-strip","#buyer","#seller","#ordersSection",".bottom-promo","#assistantView","#cartView","#settingsView"].forEach(sel=>{
        const node=$(sel); if(node) node.hidden=!visible.has(sel);
      });
      nav.forEach(b=>{
        const on=b.dataset.view===active;
        b.classList.toggle("active",on);
        b.setAttribute("aria-current",on?"page":"false");
      });
      if(active==="seller"){renderSeller();renderOrders();}
      if(active==="orders") renderOrders();
      if(active==="cart") window.bozorCart?.render();
      if(push) history.pushState({bozorView:active},"","#"+active);
      const scrollPane=$(".page-shell");if(scrollPane)scrollPane.scrollTo({top:0,behavior:"instant"});
    }
    nav.forEach(btn=>btn.addEventListener("click",()=>{showView(btn.dataset.view);}));
    window.addEventListener("bozorcha:auth-success",()=>showView("home"));
    document.querySelectorAll("[data-menu-view]").forEach(btn=>btn.addEventListener("click",()=>{showView(btn.dataset.menuView);}));
    window.addEventListener("popstate",e=>showView(e.state?.bozorView||location.hash.slice(1)||"home",false));
    const cta=$(".hero-primary");
    cta?.addEventListener("click",e=>{e.preventDefault();showView("catalog");});
    $("#search")?.addEventListener("focus",()=>{if($("#buyer")?.hidden)showView("catalog");});
    $("#settingsBtn")?.addEventListener("click",()=>showView("account"));
    const theme=$("#themeSetting");
    const applyTheme=v=>{document.documentElement.classList.toggle("dark-ui",v==="dark");try{localStorage.setItem("bozor-theme",v)}catch{}};
    if(theme){try{theme.value=localStorage.getItem("bozor-theme")||"light"}catch{}applyTheme(theme.value);theme.addEventListener("change",()=>applyTheme(theme.value));}
    const initial=location.hash.slice(1);
    showView(views[initial]?initial:"home",false);
  }

  async function renderSellerChats(userArg) {
    const box=$("#sellerDirectChats"); if(!box)return;
    const user=userArg||await getUser();
    if(!user){box.innerHTML="";return;}
    const {data:chats,error}=await sb.from("buyer_store_chats").select("id,product_id,buyer_id,updated_at")
      .eq("seller_id",user.id).order("updated_at",{ascending:false}).limit(100);
    if(error){console.warn("Seller chats:",error);box.innerHTML='<p class="muted">Чатҳои нав боргирӣ нашуданд.</p>';return;}
    if(!chats?.length){box.innerHTML='<p class="muted">Ҳоло паёми мустақим нест.</p>';return;}
    const ids=[...new Set(chats.map(c=>c.product_id))];
    const {data:products}=await sb.from("products").select("id,name").in("id",ids);
    const names=new Map((products||[]).map(p=>[p.id,p.name]));
    box.innerHTML=chats.map(c=>'<article class="order-card direct-chat-card"><strong>'+esc(names.get(c.product_id)||"Маҳсулот")+'</strong><p class="muted">Харидор · '+esc(c.buyer_id.slice(0,8))+'…</p><button class="btn small" data-open-seller-chat="'+esc(c.id)+'">Кушодани паёмҳо</button></article>').join("");
  }
  async function openSellerDirectChat(chatId) {
    const user=await getUser(); if(!user)return;
    const {data:chat,error}=await sb.from("buyer_store_chats").select("id,seller_id,product_id,buyer_id").eq("id",chatId).single();
    if(error||!chat||chat.seller_id!==user.id){alert("Чат дастрас нест.");return;}
    const modal=$("#modal"),detail=$("#detail");
    async function draw(){
      const {data:rows,error:msgError}=await sb.from("buyer_store_messages").select("id,sender_id,message,created_at")
        .eq("chat_id",chatId).order("created_at",{ascending:true}).limit(150);
      if(msgError){$("#sellerDirectMessages").innerHTML='<p class="muted">Паёмҳо боргирӣ нашуданд.</p>';return;}
      $("#sellerDirectMessages").innerHTML=rows?.length?rows.map(m=>'<div class="message '+(m.sender_id===user.id?'mine':'')+'">'+esc(m.message)+'<small>'+new Date(m.created_at).toLocaleString("tg-TJ")+'</small></div>').join(""):'<p class="muted">Паём нест.</p>';
      $("#sellerDirectMessages").scrollTop=$("#sellerDirectMessages").scrollHeight;
    }
    detail.innerHTML='<h2>Чати харидор</h2><p class="muted">Ҷавобро ба харидор фиристед.</p><div id="sellerDirectMessages" class="message-list buyer-direct-messages"><p>Боргирӣ…</p></div><form id="sellerDirectReply" class="message-form"><input name="message" maxlength="500" placeholder="Ҷавоб нависед (то 500 символ)…" required><button class="btn" type="submit">Фиристодан</button></form>';
    modal.hidden=false; await draw();
    if(sellerChatChannel)await sb.removeChannel(sellerChatChannel);
    sellerChatChannel=sb.channel("seller-direct-chat-"+chatId)
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"buyer_store_messages",filter:"chat_id=eq."+chatId},draw).subscribe();
    $("#sellerDirectReply").addEventListener("submit",async e=>{
      e.preventDefault();const form=e.currentTarget,input=form.elements.message,button=form.querySelector("button"),message=input.value.trim();if(!message)return;
      button.disabled=true;const {error}=await sb.rpc("reply_bozorcha_message",{p_chat_id:chatId,p_message:message});button.disabled=false;
      if(error){alert(messageFromError(error));return;}input.value="";await draw();
    });
  }
  async function renderOrders() {
    const box=$("#orderList"); if(!box)return;
    const user=await getUser();
    if(!user){box.innerHTML='<p>Барои дидани фармоишҳо ворид шавед.</p>';await renderSellerChats(null);return;}
    await renderSellerChats(user);
    const {data,error}=await sb.from("orders").select("*")
      .or("buyer_id.eq."+user.id+",seller_id.eq."+user.id)
      .order("created_at",{ascending:false}).limit(100);
    if(error){console.error(error);box.innerHTML='<p>Фармоишҳо боргирӣ нашуданд.</p>';return;}
    if(!data?.length){box.innerHTML='<p>Ҳоло фармоиш нест.</p>';return;}
    box.innerHTML=data.map(o=>{
      const seller=o.seller_id===user.id;
      const actions=seller && !["completed","cancelled"].includes(o.status)
        ? '<div class="acts">'+
          (o.status==="new"?'<button class="btn small" data-order-status="accepted" data-order-id="'+esc(o.id)+'">Қабул кардан</button>':"")+
          (["new","accepted"].includes(o.status)?'<button class="btn ghost small" data-order-status="processing" data-order-id="'+esc(o.id)+'">Дар иҷро</button>':"")+
          '<button class="btn ghost small" data-order-status="completed" data-order-id="'+esc(o.id)+'">Иҷро шуд</button>'+
          '<button class="btn ghost small" data-order-status="cancelled" data-order-id="'+esc(o.id)+'">Бекор кардан</button></div>' : "";
      return '<article class="order-card"><strong>'+esc(o.product_name)+'</strong>'+
        '<p>'+esc(o.quantity)+' адад · '+money(o.price)+' сомонӣ барои як адад</p>'+
        '<p>Ҳолат: <b>'+esc(STATUS[o.status]||o.status)+'</b> · '+(seller?"Фурӯшанда":"Харидор")+'</p>'+
        '<button class="btn small" data-open-order="'+esc(o.id)+'">Кушодани чат</button>'+actions+'</article>';
    }).join("");
  }
  async function setOrderStatus(id,status,button) {
    if(button)button.disabled=true;
    const {error}=await sb.from("orders").update({status}).eq("id",id);
    if(error){console.error(error);alert("Ҳолати фармоиш иваз нашуд: "+messageFromError(error));}
    await renderOrders();
  }
  async function fetchMessages(orderId) {
    const {data,error}=await sb.from("order_messages").select("*").eq("order_id",orderId).order("created_at",{ascending:true});
    if(error)throw error;
    return data||[];
  }
  async function openOrderChat(orderId) {
    const user=await getUser(); if(!user)return;
    const {data:order,error}=await sb.from("orders").select("*").eq("id",orderId).single();
    if(error||!order||(order.buyer_id!==user.id&&order.seller_id!==user.id)){alert("Фармоиш ёфт нашуд ё дастрасӣ надоред.");return;}
    const modal=$("#modal"),detail=$("#detail");
    async function drawMessages() {
      const messages=await fetchMessages(orderId);
      const list=$("#messageList"); if(!list)return;
      list.innerHTML=messages.map(m=>'<div class="message '+(m.sender_id===user.id?"mine":"")+'">'+esc(m.message||"")+'</div>').join("")||'<p class="muted">Паём ҳанӯз нест.</p>';
      list.scrollTop=list.scrollHeight;
    }
    detail.innerHTML='<h2>Чати фармоиш</h2><p><strong>'+esc(order.product_name)+'</strong></p>'+
      '<div id="messageList" class="message-list"><p>Боргирӣ…</p></div>'+
      '<form id="orderMessageForm" class="message-form"><input name="message" maxlength="500" placeholder="Паём нависед…" required>'+
      '<button class="btn" type="submit">Фиристодан</button></form>';
    modal.hidden=false;
    try{await drawMessages();}catch(e){console.error(e);$("#messageList").innerHTML="<p>Паёмҳо боргирӣ нашуданд.</p>";}
    if(chatChannel)await sb.removeChannel(chatChannel);
    chatChannel=sb.channel("order-chat-"+orderId)
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"order_messages",filter:"order_id=eq."+orderId},()=>drawMessages().catch(console.error))
      .subscribe();
    $("#orderMessageForm").addEventListener("submit",async e=>{
      e.preventDefault();
      const form=e.currentTarget, input=form.elements.message, button=form.querySelector("button");
      const message=input.value.trim(); if(!message)return;
      button.disabled=true;
      const {error}=await sb.from("order_messages").insert({order_id:orderId,sender_id:user.id,message});
      button.disabled=false;
      if(error){alert("Паём фиристода нашуд: "+messageFromError(error));return;}
      form.reset(); await drawMessages();
    });
    $("#closeModal")?.addEventListener("click",async()=>{if(chatChannel){await sb.removeChannel(chatChannel);chatChannel=null;}});
  }

  async function renderSeller() {
    const user=await getUser(); showAuthUI(user);
    const form=$("#storeForm"), notice=$("#storeNotice"), box=$("#productBox"),prompt=$("#sellerAuthPrompt");
    if(!form||!notice||!box)return;form.hidden=true;notice.hidden=true;box.hidden=true;
    if(prompt)prompt.hidden=!!user;if(!user)return;
    const {data,error}=await sb.from("stores").select("*").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(1);
    if(error){console.error(error);notice.textContent="Маълумоти мағоза боргирӣ нашуд.";notice.hidden=false;return;}
    const store=data?.[0];
    if(!store){form.hidden=false;return;}
    if(store.status==="pending"||store.status==="rejected"||store.status==="inactive"){
      notice.textContent=store.status==="pending"?"Дархости ҳамкорӣ фиристода шуд. Пас аз тасдиқи Owner ҳуқуқи фурӯш фаъол мешавад.":store.status==="rejected"?"Дархости мағоза рад шуд. Бо дастгирӣ тамос гиред.":"Мағозаи шумо ғайрифаъол аст. Бо администратор тамос гиред.";
      notice.hidden=false;if(store.status==="rejected")form.hidden=false;return;
    }
    box.hidden=false;$("#storeName").textContent=store.name;
    const logo=store.logo_url||"";
    for(const id of ["sellerStoreLogo","storeLogoPreview"]){const image=$("#"+id);if(image){image.src=logo;image.hidden=!logo;}}
    
    const contactForm=$("#storeContactsForm");
    if(contactForm){contactForm.dataset.storeId=store.id;["phone","whatsapp","telegram","instagram","tiktok","facebook","address"].forEach(k=>{if(contactForm.elements[k])contactForm.elements[k].value=store[k]||"";});
      if(contactForm.elements.lat)contactForm.elements.lat.value=store.lat??"";
      if(contactForm.elements.lng)contactForm.elements.lng.value=store.lng??"";
      storeGeo=store.lat!=null&&store.lng!=null?{lat:store.lat,lng:store.lng}:null;}
    await renderMyProducts(store.id);
  }
  async function renderMyProducts(storeId) {
    const list=$("#myProducts"); if(!list)return;
    const {data,error}=await sb.from("products").select("id,name,price,photo_url,category,description").eq("store_id",storeId).order("created_at",{ascending:false});
    if(error){console.error(error);list.innerHTML='<p class="empty">Маҳсулот боргирӣ нашуд.</p>';return;}
    list.innerHTML=data?.length?data.map(p=>'<li>'+
      (p.photo_url?'<img src="'+esc(p.photo_url)+'" alt="">':'<div class="noimg small"></div>')+
      '<div class="grow"><strong>'+esc(p.name)+'</strong><span class="muted">'+money(p.price)+' сомонӣ · '+esc(p.category||"Дигар")+'</span></div>'+
      '<button class="btn ghost small" data-edit="'+esc(p.id)+'">Таҳрир</button>'+
      '<button class="btn ghost small" data-del="'+esc(p.id)+'">Нест кардан</button></li>').join(""):'<p class="empty">Ҳанӯз маҳсулот нест.</p>';
  }
  function resetProductForm() {
    const form=$("#productForm"); if(!form)return;
    form.reset();editingProductId=null;delete form.dataset.oldPhoto;delete form.dataset.oldLat;delete form.dataset.oldLng;
    const hidden=$("#editingProductId");if(hidden)hidden.value="";
    const title=form.querySelector("h3");if(title)title.textContent="Маҳсулоти нав";
    const submit=form.querySelector('button[type="submit"]');if(submit)submit.textContent="Нашр кардан";
    const cancel=$("#cancelProductEdit");if(cancel)cancel.hidden=true;
    geo=null;if($("#geoStatus"))$("#geoStatus").textContent="";
  }
  async function onStoreSubmit(e) {
    e.preventDefault();const form=e.currentTarget,user=await getUser();if(!user)return;
    const f=new FormData(form),button=form.querySelector('button[type="submit"]');button.disabled=true;
    try{
      const logoFile=f.get("store_logo");const logo_url=logoFile?.size?await uploadPhoto(logoFile,user.id):null;
      const {error}=await sb.from("stores").insert({owner_id:user.id,name:String(f.get("name")||"").trim(),logo_url,phone:String(f.get("phone")||"").trim(),whatsapp:String(f.get("whatsapp")||"").trim(),telegram:String(f.get("telegram")||"").trim(),instagram:String(f.get("instagram")||"").trim(),tiktok:String(f.get("tiktok")||"").trim(),facebook:String(f.get("facebook")||"").trim(),address:String(f.get("address")||"").trim(),lat:f.get("lat")?Number(f.get("lat")):null,lng:f.get("lng")?Number(f.get("lng")):null});
      if(error)throw error;form.reset();await renderSeller();
    }catch(err){console.error(err);alert("Мағоза сабт нашуд: "+messageFromError(err));}
    finally{button.disabled=false;}
  }
  async function onProductSubmit(e) {
    e.preventDefault();const form=e.currentTarget,button=form.querySelector('button[type="submit"]'),user=await getUser();if(!user)return;
    const wasEditing=!!editingProductId;const f=new FormData(form),name=String(f.get("name")||"").trim(),price=Number(f.get("price")),category=String(f.get("category")||"Дигар"),description=String(f.get("description")||"").trim();
    if(!name||!Number.isFinite(price)||price<0){alert("Номи маҳсулот ва нархи дурустро ворид кунед.");return;}
    button.disabled=true;
    try{
      const {data:stores,error:storeError}=await sb.from("stores").select("id").eq("owner_id",user.id).eq("status","approved").limit(1);
      if(storeError)throw storeError;const store=stores?.[0];if(!store)throw new Error("Мағозаи тасдиқшуда ёфт нашуд.");
      let photo_url=null;const oldUrl=form.dataset.oldPhoto||"";
      if(f.get("photo")?.size)photo_url=await uploadPhoto(f.get("photo"),user.id);
      else if(editingProductId)photo_url=oldUrl||null;
      const savedLat=form.dataset.oldLat!==""&&form.dataset.oldLat!=null?Number(form.dataset.oldLat):null;const savedLng=form.dataset.oldLng!==""&&form.dataset.oldLng!=null?Number(form.dataset.oldLng):null;const values={name,price,category,description,photo_url,lat:geo?.lat??savedLat,lng:geo?.lng??savedLng};
      let result;
      if(editingProductId)result=await sb.from("products").update(values).eq("id",editingProductId).eq("store_id",store.id);
      else result=await sb.from("products").insert({...values,store_id:store.id});
      if(result.error)throw result.error;
      resetProductForm();delete form.dataset.oldPhoto;delete form.dataset.oldLat;delete form.dataset.oldLng;await renderMyProducts(store.id);
      alert(wasEditing?"Маҳсулот нав шуд.":"Маҳсулот нашр шуд.");
    }catch(err){console.error(err);alert("Маҳсулот сабт нашуд: "+messageFromError(err));}
    finally{button.disabled=false;}
  }
  function initSeller() {
    const storeForm=$("#storeForm"),productForm=$("#productForm");
    storeForm?.addEventListener("submit",onStoreSubmit);
    $("#storeContactsForm")?.addEventListener("submit",async e=>{
      e.preventDefault();const form=e.currentTarget,user=await getUser();if(!user)return;
      const storeId=form.dataset.storeId;if(!storeId)return;
      const data=new FormData(form),button=form.querySelector('button[type="submit"]'),status=$("#storeContactsStatus");
      const values={};["phone","whatsapp","telegram","instagram","tiktok","facebook","address"].forEach(k=>values[k]=String(data.get(k)||"").trim());
      values.lat=data.get("lat")?Number(data.get("lat")):null;values.lng=data.get("lng")?Number(data.get("lng")):null;
      button.disabled=true;if(status)status.textContent="Сабт шуда истодааст…";
      try{const logoFile=data.get("store_logo");if(logoFile?.size)values.logo_url=await uploadPhoto(logoFile,user.id);}catch(uploadError){button.disabled=false;if(status)status.textContent="Акси мағоза бор нашуд: "+messageFromError(uploadError);return;}
      const {error}=await sb.from("stores").update(values).eq("id",storeId).eq("owner_id",user.id);
      button.disabled=false;
      if(error){console.error(error);if(status)status.textContent="Хато: "+messageFromError(error);return;}
      if(status)status.textContent="Маълумоти тамос ва акси мағоза сабт шуд ✓";
      await renderSeller();await loadCatalog();
    });
    productForm?.addEventListener("submit",onProductSubmit);
    $("#cancelProductEdit")?.addEventListener("click",()=>resetProductForm());
    ["storeGeoBtn","storeContactsGeoBtn"].forEach(id=>$("#"+id)?.addEventListener("click",()=>{
      const form=$("#"+id).closest("form"),status=form.querySelector("[data-store-geo-status]");
      if(!navigator.geolocation){if(status)status.textContent="Геолокатсия дастрас нест.";return;}
      if(status)status.textContent="Ҷойгиршавӣ муайян мешавад…";
      navigator.geolocation.getCurrentPosition(pos=>{
        storeGeo={lat:pos.coords.latitude,lng:pos.coords.longitude};
        if(form.elements.lat)form.elements.lat.value=storeGeo.lat;
        if(form.elements.lng)form.elements.lng.value=storeGeo.lng;
        if(status)status.textContent="Ҷойгиршавии мағоза сабт шуд ✓";
      },()=>{if(status)status.textContent="Иҷозати ҷойгиршавӣ дода нашуд.";},{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
    }));
    $("#geoBtn")?.addEventListener("click",()=>{
      const status=$("#geoStatus");if(!navigator.geolocation){status.textContent="Геолокатсия дастрас нест.";return;}
      status.textContent="Ҷойгиршавӣ муайян мешавад…";
      navigator.geolocation.getCurrentPosition(pos=>{geo={lat:pos.coords.latitude,lng:pos.coords.longitude};status.textContent="Ҷойгиршавӣ сабт шуд ✓";},()=>{geo=null;status.textContent="Иҷозати ҷойгиршавӣ дода нашуд.";},{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
    });
    $("#myProducts")?.addEventListener("click",async e=>{
      const edit=e.target.closest("[data-edit]")?.dataset.edit;
      if(edit){
        const {data,error}=await sb.from("products").select("*").eq("id",edit).single();
        if(error||!data){alert("Маҳсулот кушода нашуд.");return;}
        editingProductId=data.id;const f=$("#productForm");
        f.elements.name.value=data.name;f.elements.price.value=data.price;
        if(f.elements.category)f.elements.category.value=data.category||"Дигар";
        if(f.elements.description)f.elements.description.value=data.description||"";
        f.dataset.oldPhoto=data.photo_url||"";f.dataset.oldLat=data.lat==null?"":String(data.lat);f.dataset.oldLng=data.lng==null?"":String(data.lng);
        if($("#editingProductId"))$("#editingProductId").value=data.id;
        const title=f.querySelector("h3");if(title)title.textContent="Таҳрири маҳсулот";
        const submit=f.querySelector('button[type="submit"]');if(submit)submit.textContent="Сабт кардани тағйирот";
        if($("#cancelProductEdit"))$("#cancelProductEdit").hidden=false;
        f.scrollIntoView({behavior:"smooth",block:"center"});return;
      }
      const id=e.target.closest("[data-del]")?.dataset.del;
      if(!id||!confirm("Маҳсулотро нест кунем?"))return;
      const {error}=await sb.from("products").delete().eq("id",id);
      if(error){alert("Нест карда нашуд: "+messageFromError(error));return;}
      const user=await getUser(),{data}=await sb.from("stores").select("id").eq("owner_id",user.id).eq("status","approved").limit(1);
      if(data?.[0])await renderMyProducts(data[0].id);
    });
  }

  function initAdmin() {
    const list=$("#adminList"),denied=$("#adminDenied");if(!list||!denied)return;
    async function refresh() {
      const user=await getUser();showAuthUI(user);list.hidden=true;denied.hidden=true;
      if(!user)return;
      const {data,error}=await sb.rpc("is_bozorcha_owner_admin");
      if(error||data!==true){denied.textContent="Ин бахш танҳо барои OWNER-и ҳақиқии BOZORCHA дастрас аст.";denied.hidden=false;return;}
      const {data:stores,error:storeError}=await sb.from("stores").select("*,products(count)").order("created_at",{ascending:false});
      if(storeError){console.error(storeError);denied.textContent="Рӯйхати мағозаҳо боргирӣ нашуд.";denied.hidden=false;return;}
      list.hidden=false;
      list.innerHTML=stores?.length?stores.map(s=>{
        const count=s.products?.[0]?.count??0;
        const actions=(ADMIN_ACTIONS[s.status]||[]).map(a=>'<button class="btn small '+(a[0]==="rejected"?"ghost":"")+'" data-id="'+esc(s.id)+'" data-status="'+a[0]+'">'+a[1]+'</button>').join("");
        return '<li class="row"><div class="grow"><strong>'+esc(s.name)+'</strong><span class="muted">'+esc(s.phone)+' · маҳсулот: '+count+'</span><span class="badge '+esc(s.status)+'">'+esc(STORE_STATUS[s.status]||s.status)+'</span></div><div class="acts">'+actions+'</div></li>';
      }).join(""):'<p class="empty">Ҳоло дархости мағоза нест.</p>';
    }
    list.addEventListener("click",async e=>{
      const b=e.target.closest("button[data-id]");if(!b)return;
      if(!confirm("Ҳолати мағозаро тағйир диҳем?"))return;
      b.disabled=true;
      const {error}=await sb.rpc("owner_set_store_status",{p_store_id:b.dataset.id,p_status:b.dataset.status});
      if(error)alert("Статус иваз нашуд: "+messageFromError(error));
      await refresh();
    });
    authListeners.push(refresh);refresh();
  }

  document.addEventListener("DOMContentLoaded",()=>{
    for (const init of [initTabs, wireAuth, initIndex, initSeller]) { try { init(); } catch (e) { console.error('BOZORCHA:', init.name, e); } }
    if($("#orderList")){
      $("#sellerDirectChats")?.addEventListener("click",e=>{const b=e.target.closest("[data-open-seller-chat]");if(b)openSellerDirectChat(b.dataset.openSellerChat);});
      $("#orderList").addEventListener("click",e=>{
        const chat=e.target.closest("[data-open-order]"),status=e.target.closest("[data-order-status]");
        if(chat)openOrderChat(chat.dataset.openOrder);
        if(status)setOrderStatus(status.dataset.orderId,status.dataset.orderStatus,status);
      });
      authListeners.push(()=>renderOrders());
      renderOrders();
    }
    if($("#seller"))authListeners.push(()=>renderSeller());
    authListeners.push(refreshAccountUI);refreshAccountUI();
    if($("#adminList"))initAdmin();
  });
})();