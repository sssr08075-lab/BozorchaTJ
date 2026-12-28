"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { getSupabase } from "@/lib/supabase";

type Store = { id:string; name:string; owner_id:string; logo_url:string|null; public_slug:string|null; status:string; phone?:string|null; address?:string|null };
type Product = { id:string; name:string; price:number; photo_url:string|null; category:string; description:string|null; store_id:string; store?:Store|null };
type Chat = { id:string; buyer_id:string; seller_id:string; store_id:string; product_id:string; updated_at:string };
type Message = { id:string; sender_id:string; message:string; created_at:string };
type Order = { id:string; product_name:string; price:number; quantity:number; status:string; created_at:string; buyer_id:string; seller_id:string };

const cats=[["Ҳама","all","🛍️"],["Телефон","phone","📱"],["Лаптоп","laptop","💻"],["Либос","clothes","👕"],["Пойафзол","shoes","👟"],["Хона","home","🏠"],["Гӯшак","audio","🎧"],["Тӯҳфа","gifts","🎁"],["Дигар","Дигар","📦"]];
const nav=[["home","Асосӣ","⌂"],["catalog","Каталог","▦"],["cart","Сабад","🛒"],["chat","Чат","▤"],["profile","Профил","♙"]];
const emoji:Record<string,string>={phone:"📱",laptop:"💻",clothes:"👕",shoes:"👟",home:"🏠",audio:"🎧",gifts:"🎁"};

export default function Marketplace(){
 const sb=getSupabase();
 const [products,setProducts]=useState<Product[]>([]),[stores,setStores]=useState<Store[]>([]);
 const [user,setUser]=useState<any>(null),[tab,setTab]=useState("home"),[style,setStyle]=useState("05"),[lang,setLang]=useState("tj");
 const [query,setQuery]=useState(""),[category,setCategory]=useState("all"),[cart,setCart]=useState<{id:string;qty:number}[]>([]);
 const [favs,setFavs]=useState<string[]>([]),[orders,setOrders]=useState<Order[]>([]),[chats,setChats]=useState<Chat[]>([]);
 const [activeChat,setActiveChat]=useState<Chat|null>(null),[messages,setMessages]=useState<Message[]>([]),[chatText,setChatText]=useState("");
 const [selected,setSelected]=useState<Product|null>(null),[authOpen,setAuthOpen]=useState(false),[email,setEmail]=useState(""),[otp,setOtp]=useState(""),[otpSent,setOtpSent]=useState(false);
 const [myStore,setMyStore]=useState<Store|null>(null),[fullName,setFullName]=useState(""),[phone,setPhone]=useState(""),[address,setAddress]=useState("");
 const [storeName,setStoreName]=useState(""),[storePhone,setStorePhone]=useState(""),[storeAddress,setStoreAddress]=useState("");
 const [pName,setPName]=useState(""),[pPrice,setPPrice]=useState(""),[pCategory,setPCategory]=useState("Дигар"),[pDescription,setPDescription]=useState("");
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");

 const say=(s:string)=>{setNotice(s);window.setTimeout(()=>setNotice(""),3000)};
 const t=(tg:string,ru:string,en:string)=>lang==="ru"?ru:lang==="en"?en:tg;
 async function refreshProducts(){
  if(!sb)return;
  const {data,error:e}=await sb.from("products").select("id,name,price,photo_url,category,description,store_id,store:stores!products_store_id_fkey(id,name,owner_id,logo_url,public_slug,status,address)").order("created_at",{ascending:false}).limit(100);
  if(e){setError(e.message);return}
  setProducts((data??[]) as unknown as Product[]);
  const {data:s}=await sb.from("stores").select("id,name,owner_id,logo_url,public_slug,status,phone,address").eq("status","approved");
  setStores((s??[]) as Store[]);
 }
 async function refreshPrivate(uid:string){
  if(!sb)return;
  const [f,o,c,s,p]=await Promise.all([
   sb.from("favorites").select("product_id").eq("user_id",uid),
   sb.from("orders").select("id,product_name,price,quantity,status,created_at,buyer_id,seller_id").order("created_at",{ascending:false}).limit(40),
   sb.from("buyer_store_chats").select("id,buyer_id,seller_id,store_id,product_id,updated_at").or("buyer_id.eq."+uid+",seller_id.eq."+uid).order("updated_at",{ascending:false}),
   sb.from("stores").select("id,name,owner_id,logo_url,public_slug,status,phone,address").eq("owner_id",uid).maybeSingle(),
   sb.from("profiles").select("full_name,phone").eq("user_id",uid).maybeSingle()
  ]);
  setFavs((f.data??[]).map((x:any)=>x.product_id));setOrders((o.data??[]) as Order[]);setChats((c.data??[]) as Chat[]);
  setMyStore((s.data??null) as Store|null);setFullName(p.data?.full_name??"");setPhone(p.data?.phone??"");
 }
 useEffect(()=>{
  const saved=localStorage.getItem("bozorcha-cart-v1");if(saved){try{setCart(JSON.parse(saved))}catch{localStorage.removeItem("bozorcha-cart-v1")}}
  if(!sb)return;
  void refreshProducts();
  sb.auth.getUser().then(({data})=>{setUser(data.user??null);if(data.user)void refreshPrivate(data.user.id)});
  const {data:{subscription}}=sb.auth.onAuthStateChange((_event,session)=>{const u=session?.user??null;setUser(u);if(u)void refreshPrivate(u.id);else{setFavs([]);setOrders([]);setChats([]);setMyStore(null)}});
  const code=new URLSearchParams(location.search).get("code");if(code)sb.auth.exchangeCodeForSession(code).then(({error:e})=>{if(e)setError(e.message);history.replaceState({},"",location.pathname)});
  return()=>subscription.unsubscribe();
 },[sb]);
 useEffect(()=>{localStorage.setItem("bozorcha-cart-v1",JSON.stringify(cart))},[cart]);

 const shown=useMemo(()=>products.filter(p=>(p.name+" "+(p.description??"")).toLowerCase().includes(query.toLowerCase())&&(category==="all"||p.category===category)),[products,query,category]);
 const cartItems=cart.map(x=>({line:x,product:products.find(p=>p.id===x.id)})).filter(x=>x.product) as {line:{id:string;qty:number};product:Product}[];
 const total=cartItems.reduce((n,x)=>n+Number(x.product.price)*x.line.qty,0);
 const favorites=products.filter(p=>favs.includes(p.id));
 function add(p:Product){setCart(old=>{const x=old.find(i=>i.id===p.id);return x?old.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i):[...old,{id:p.id,qty:1}]});say("Маҳсулот ба сабад илова шуд")}
 function qty(id:string,d:number){setCart(old=>old.map(x=>x.id===id?{...x,qty:x.qty+d}:x).filter(x=>x.qty>0))}
 async function sendOtp(e:FormEvent){e.preventDefault();if(!sb)return;setBusy(true);setError("");const {error:e2}=await sb.auth.signInWithOtp({email:email.trim(),options:{shouldCreateUser:true}});setBusy(false);if(e2){setError(e2.message);return}setOtpSent(true);say("Рамзи тасдиқ фиристода шуд")}
 async function verifyOtp(e:FormEvent){e.preventDefault();if(!sb)return;setBusy(true);setError("");const {error:e2}=await sb.auth.verifyOtp({email:email.trim(),token:otp.trim(),type:"email"});setBusy(false);if(e2){setError(e2.message);return}setAuthOpen(false);setOtpSent(false);setOtp("");say("Воридшавӣ муваффақ шуд")}
 async function google(){if(!sb)return;setBusy(true);const {error:e}=await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin}});if(e){setBusy(false);setError(e.message)}}
 async function signOut(){if(!sb)return;await sb.auth.signOut();setUser(null);setTab("home");say("Шумо баромадед")}
 async function favorite(p:Product){if(!user){setAuthOpen(true);return}if(!sb)return;const has=favs.includes(p.id);const {error:e}=has?await sb.from("favorites").delete().eq("user_id",user.id).eq("product_id",p.id):await sb.from("favorites").insert({user_id:user.id,product_id:p.id});if(e){say(e.message);return}setFavs(old=>has?old.filter(x=>x!==p.id):[...old,p.id])}
 async function checkout(e:FormEvent){e.preventDefault();if(!user){setAuthOpen(true);return}if(!sb||!cartItems.length)return;if(!address.trim()||!phone.trim()){say("Суроға ва телефонро пур кунед");return}
  const rows=cartItems.map(({line,product})=>({buyer_id:user.id,seller_id:product.store?.owner_id,store_id:product.store_id,product_id:product.id,product_name:product.name,price:product.price,quantity:line.qty,status:"new",shipping_address:address.trim(),buyer_phone:phone.trim(),payment_method:"cash_on_delivery"}));
  if(rows.some(x=>!x.seller_id)){say("Маълумоти фурӯшанда нопурра аст");return}
  setBusy(true);const {error:e2}=await sb.from("orders").insert(rows);setBusy(false);if(e2){say(e2.message);return}setCart([]);setTab("profile");await refreshPrivate(user.id);say("Фармоиш қабул шуд — пардохт ҳангоми гирифтани мол");
 }
 async function openProductChat(p:Product){if(!user){setAuthOpen(true);return}if(!sb||!p.store)return;if(p.store.owner_id===user.id){setTab("profile");say("Ин мағозаи худи шумост");return}
  const {data,error:e}=await sb.rpc("send_bozorcha_message",{p_store_id:p.store_id,p_product_id:p.id,p_message:"Салом! Дар бораи ин маҳсулот маълумот медиҳед?"});if(e){say(e.message);return}
  const id=(data as any)?.chat_id;if(!id){say("Чат кушода нашуд");return}
  const c:Chat={id,buyer_id:user.id,seller_id:p.store.owner_id,store_id:p.store_id,product_id:p.id,updated_at:new Date().toISOString()};setActiveChat(c);setTab("chat");await loadMessages(id);await refreshPrivate(user.id);
 }
 async function loadMessages(id:string){if(!sb)return;const {data,error:e}=await sb.from("buyer_store_messages").select("id,sender_id,message,created_at").eq("chat_id",id).order("created_at",{ascending:true});if(e){say(e.message);return}setMessages((data??[]) as Message[])}
 async function sendMessage(e:FormEvent){e.preventDefault();if(!sb||!user||!activeChat||!chatText.trim())return;setBusy(true);const seller=activeChat.seller_id===user.id;
  const {data,error:e2}=seller?await sb.rpc("reply_bozorcha_message",{p_chat_id:activeChat.id,p_message:chatText.trim()}):await sb.rpc("send_bozorcha_message",{p_store_id:activeChat.store_id,p_product_id:activeChat.product_id,p_message:chatText.trim()});
  setBusy(false);if(e2){say(e2.message);return}setChatText("");await loadMessages((data as any)?.chat_id??activeChat.id);
 }
 async function saveProfile(e:FormEvent){e.preventDefault();if(!sb||!user)return;const {error:e2}=await sb.from("profiles").upsert({user_id:user.id,full_name:fullName.trim(),phone:phone.trim(),updated_at:new Date().toISOString()});if(e2){say(e2.message);return}say("Профил нигоҳ дошта шуд")}
 async function createStore(e:FormEvent){e.preventDefault();if(!sb||!user){setAuthOpen(true);return}setBusy(true);const {error:e2}=await sb.from("stores").insert({owner_id:user.id,name:storeName.trim(),phone:storePhone.trim(),address:storeAddress.trim(),status:"pending"});setBusy(false);if(e2){say(e2.message);return}setStoreName("");setStorePhone("");setStoreAddress("");await refreshPrivate(user.id);say("Дархост ба маъмур фиристода шуд")}
 async function createProduct(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!sb||!user||!myStore||myStore.status!=="approved")return;const form=e.currentTarget;const file=(form.elements.namedItem("photo") as HTMLInputElement).files?.[0];setBusy(true);let photo:string|null=null;
  if(file){if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024){setBusy(false);say("Акс бояд JPG/PNG/WebP ва то 5 MB бошад");return}const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";const path=user.id+"/"+crypto.randomUUID()+"."+ext;const {error:e}=await sb.storage.from("product-photos").upload(path,file,{contentType:file.type,upsert:false});if(e){setBusy(false);say(e.message);return}photo=sb.storage.from("product-photos").getPublicUrl(path).data.publicUrl}
  const {error:e}=await sb.from("products").insert({store_id:myStore.id,name:pName.trim(),price:Number(pPrice),category:pCategory,description:pDescription.trim(),photo_url:photo});setBusy(false);if(e){say(e.message);return}setPName("");setPPrice("");setPDescription("");form.reset();await refreshProducts();say("Маҳсулот нашр шуд")
 }
 async function updateOrder(id:string,status:string){if(!sb)return;const {error:e}=await sb.from("orders").update({status}).eq("id",id);if(e){say(e.message);return}if(user)await refreshPrivate(user.id);say("Фармоиш нав шуд")}
 if(!sb)return <main className="setup"><h1>BOZORCHA <span>TJ</span></h1><h2>Пайвасти Supabase лозим аст</h2><p>Дар танзимоти муҳит NEXT_PUBLIC_SUPABASE_URL ва NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY-ро илова кунед. Дастур дар README.md аст.</p></main>;

 return <main className="app-shell">
  <div className="dev-toolbar"><div className="dev-brand"><i/> <b>BOZORCHA TJ</b><small>Marketplace</small></div><div className="dev-controls"><select aria-label="Language" value={lang} onChange={e=>setLang(e.target.value)}><option value="tj">🇹🇯 Тоҷикӣ</option><option value="ru">🇷🇺 Русский</option><option value="en">🇬🇧 English</option></select><select aria-label="Navigation style" value={style} onChange={e=>setStyle(e.target.value)}>{Array.from({length:11},(_,i)=>String(i+1).padStart(2,"0")).map(x=><option key={x} value={x}>{x} · Navigation</option>)}</select></div></div>
  <section className="phone-frame">
   <div className="status-bar"><span>BOZORCHA TJ</span><span>📶 Wi-Fi　🔋</span></div>
   <header className="app-header"><div className="brand-row"><div className="brand-left"><div className="brand-logo">🛒</div><div><div className="brand-title">BOZORCHA <span>TJ</span></div><div className="brand-sub">Бозори онлайнӣ Тоҷикистон</div></div></div><div className="header-actions"><button onClick={()=>setTab("favorites")} aria-label="Favorites">♡</button><button onClick={()=>setTab("profile")} aria-label="Settings">⚙</button><button onClick={()=>setAuthOpen(true)} aria-label="Account">♙</button></div></div><label className="search"><span>⌕</span><input value={query} onChange={e=>{setQuery(e.target.value);setTab("catalog")}} placeholder={t("Ҷустуҷӯи маҳсулот, мағоза...","Поиск товаров и магазинов...","Search products and stores...")}/></label></header>
   <div className="screen">
    {error&&<div className="inline-error">{error}<button onClick={()=>setError("")}>✕</button></div>}
    {tab==="home"&&<><div className="hero"><div className="flag"><i/><i/><i/></div><div className="hero-copy"><small>👑 BOZORCHA TJ</small><h2>{t("Хариди осон бо мо!","Покупать легко с нами!","Shopping made easy!")}</h2><button onClick={()=>setTab("catalog")}>{t("Биёед харед →","К покупкам →","Shop now →")}</button></div><span>🏛️</span></div><div className="cats">{cats.slice(1).map(c=><button key={c[1]} onClick={()=>{setCategory(c[1]);setTab("catalog")}}><b>{c[2]}</b><small>{c[0]}</small></button>)}</div><div className="section-title"><b>{t("Маҳсулоти нав","Новые товары","New products")}</b><button onClick={()=>setTab("catalog")}>{t("Ҳама →","Все →","All →")}</button></div><Grid items={products.slice(0,6)} favorites={favs} onOpen={setSelected} onAdd={add} onFav={favorite}/><div className="promo"><span>🎁</span><b>Мағозаҳои маҳаллӣ — як бозори ягона</b><span>🇹🇯</span></div><div className="section-title"><b>Мағозаҳои тасдиқшуда</b></div><div className="stores">{stores.slice(0,8).map(s=><div key={s.id}><span>{s.logo_url?<img src={s.logo_url} alt=""/>:"🏬"}</span><b>{s.name}</b><small>● Фаъол</small></div>)}</div></>}
    {tab==="catalog"&&<section className="pad"><div className="page-title"><h2>{t("Каталог","Каталог","Catalogue")}</h2><small>{shown.length} маҳсулот</small></div><div className="pills">{cats.map(c=><button className={category===c[1]?"chosen":""} key={c[1]} onClick={()=>setCategory(c[1])}>{c[2]} {c[0]}</button>)}</div><Grid items={shown} favorites={favs} onOpen={setSelected} onAdd={add} onFav={favorite}/></section>}
    {tab==="favorites"&&<section className="pad"><div className="page-title"><h2>Дӯстдоштаҳо</h2><small>{favorites.length}</small></div><Grid items={favorites} favorites={favs} onOpen={setSelected} onAdd={add} onFav={favorite}/></section>}
    {tab==="cart"&&<section className="pad"><div className="page-title"><h2>Сабади харид</h2><small>{cartItems.length} намуд</small></div>{!cartItems.length?<div className="empty">Сабад холӣ аст. <button onClick={()=>setTab("catalog")}>Каталог</button></div>:<><div className="cart-list">{cartItems.map(({line,product})=><div className="cart-row" key={product.id}><div className="cart-img">{product.photo_url?<img src={product.photo_url} alt=""/>:emoji[product.category]??"📦"}</div><div><b>{product.name}</b><small>{Number(product.price).toLocaleString("ru-RU")} сомонӣ</small><div className="qty"><button onClick={()=>qty(product.id,-1)}>−</button>{line.qty}<button onClick={()=>qty(product.id,1)}>+</button></div></div></div>)}</div><div className="total"><span>Ҳамагӣ</span><b>{total.toLocaleString("ru-RU")} сомонӣ</b></div><form className="form-card" onSubmit={checkout}><label>Суроғаи расонидан<input required value={address} onChange={e=>setAddress(e.target.value)} placeholder="Шаҳр, кӯча, хона"/></label><label>Рақами телефон<input required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+992..."/></label><p>Пардохт: <b>ҳангоми гирифтани мол</b></p><button className="primary" disabled={busy}>Тасдиқи фармоиш</button></form></>}</section>}
    {tab==="chat"&&<section className="pad"><div className="page-title"><h2>Паёмҳо</h2><small>{chats.length} чат</small></div>{activeChat?<div className="chat"><div className="chat-head"><button onClick={()=>setActiveChat(null)}>←</button><b>Суҳбат бо мағоза</b><button onClick={()=>loadMessages(activeChat.id)}>↻</button></div><div className="messages">{messages.map(m=><div key={m.id} className={m.sender_id===user?.id?"mine":"bubble"}>{m.message}<small>{new Date(m.created_at).toLocaleString("tg-TJ")}</small></div>)}</div><form onSubmit={sendMessage} className="send"><input value={chatText} onChange={e=>setChatText(e.target.value)} maxLength={500} placeholder="Паём нависед..."/><button disabled={busy}>➤</button></form></div>:chats.length?<div className="chat-list">{chats.map(c=><button key={c.id} onClick={()=>{setActiveChat(c);void loadMessages(c.id)}}><span>💬</span><b>Суҳбат бо мағоза</b><small>{new Date(c.updated_at).toLocaleDateString("tg-TJ")}</small></button>)}</div>:<div className="empty">Ҳоло чат нест. Аз саҳифаи маҳсулот ба фурӯшанда паём фиристед.</div>}</section>}
    {tab==="profile"&&<section className="pad"><div className="page-title"><h2>Аккаунт ва мағоза</h2>{user&&<button className="link" onClick={signOut}>Баромадан</button>}</div>{!user?<div className="empty">Барои фармоиш ва мағоза ворид шавед.<button className="primary" onClick={()=>setAuthOpen(true)}>Ворид шудан</button></div>:<><div className="account"><span>♙</span><div><b>{fullName||user.email}</b><small>{user.email}</small></div><i>● Онлайн</i></div><form className="form-card" onSubmit={saveProfile}><h3>Маълумоти шахсӣ</h3><label>Ному насаб<input value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Номи шумо"/></label><label>Телефон<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+992..."/></label><button className="secondary">Нигоҳ доштан</button></form><div className="orders"><div className="section-title"><b>Фармоишҳои ман</b><small>{orders.length}</small></div>{orders.map(o=><div className="order" key={o.id}><div><b>{o.product_name}</b><small>{o.quantity} × {Number(o.price).toLocaleString("ru-RU")} сомонӣ</small></div><div><small>{o.status}</small>{o.seller_id===user.id&&o.status==="new"&&<button onClick={()=>updateOrder(o.id,"accepted")}>Қабул кардан</button>}</div></div>)}</div>{myStore?<div className="store-admin"><div className="section-title"><b>Мағозаи ман</b><small className={myStore.status==="approved"?"approved":"pending"}>{myStore.status==="approved"?"Тасдиқ шуд":"Дар баррасӣ"}</small></div><h3>{myStore.name}</h3><p>{myStore.address||"Суроға илова нашудааст"}</p>{myStore.status==="approved"?<form className="form-card" onSubmit={createProduct}><h3>Иловаи маҳсулот</h3><label>Номи маҳсулот<input required value={pName} onChange={e=>setPName(e.target.value)}/></label><label>Нарх (сомонӣ)<input required type="number" min="0" step="0.01" value={pPrice} onChange={e=>setPPrice(e.target.value)}/></label><label>Категория<select value={pCategory} onChange={e=>setPCategory(e.target.value)}>{cats.slice(1).map(c=><option key={c[1]} value={c[1]}>{c[0]}</option>)}</select></label><label>Тавсиф<textarea value={pDescription} onChange={e=>setPDescription(e.target.value)}/></label><label>Акси маҳсулот<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label><button className="primary" disabled={busy}>Нашри маҳсулот</button></form>:<p className="muted">Пас аз тасдиқи маъмур шумо метавонед маҳсулот илова кунед.</p>}</div>:<form className="form-card" onSubmit={createStore}><h3>Кушодани мағоза</h3><p className="muted">Дархост ба маъмур меравад. Танҳо мағозаҳои тасдиқшуда дар каталог намоён мешаванд.</p><label>Номи мағоза<input required value={storeName} onChange={e=>setStoreName(e.target.value)}/></label><label>Телефон<input required value={storePhone} onChange={e=>setStorePhone(e.target.value)} placeholder="+992..."/></label><label>Суроға<input value={storeAddress} onChange={e=>setStoreAddress(e.target.value)}/></label><button className="primary" disabled={busy}>Фиристодани дархост</button></form>}</>}</section>}
   </div>
   <nav className={"bottom-nav nav-style-"+style}><div>{nav.map(([id,label,icon])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}><b>{icon}</b><small>{id==="home"?t("Асосӣ","Главная","Home"):id==="catalog"?t("Каталог","Каталог","Catalog"):id==="cart"?t("Сабад","Корзина","Cart"):id==="chat"?t("Чат","Чаты","Chats"):t("Профил","Профиль","Profile")}</small>{id==="cart"&&cartItems.length>0&&<i>{cartItems.reduce((n,x)=>n+x.line.qty,0)}</i>}</button>)}</div></nav>
   {selected&&<div className="overlay" onClick={()=>setSelected(null)}><div className="detail" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}>✕</button><div className="detail-img">{selected.photo_url?<img src={selected.photo_url} alt=""/>:emoji[selected.category]??"📦"}</div><small>{selected.category}</small><h2>{selected.name}</h2><b>{Number(selected.price).toLocaleString("ru-RU")} сомонӣ</b><p>{selected.description||"Тавсиф илова нашудааст."}</p><div className="seller"><span>🏬</span><b>{selected.store?.name??"Мағоза"}</b></div><button className="primary" onClick={()=>{add(selected);setSelected(null)}}>Ба сабад</button><button className="secondary" onClick={()=>{void openProductChat(selected);setSelected(null)}}>Паём ба фурӯшанда</button></div></div>}
   {authOpen&&<div className="overlay" onClick={()=>setAuthOpen(false)}><div className="auth" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setAuthOpen(false)}>✕</button><div className="brand-logo">🛒</div><h2>Воридшавӣ ба BOZORCHA TJ</h2><p>Бо Google ё рамзи якдафъаинаи почта.</p><button className="google" onClick={google} disabled={busy}>G　Идома бо Google</button><div className="or">ё Email</div>{!otpSent?<form onSubmit={sendOtp}><label>Почтаи электронӣ<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label><button className="primary" disabled={busy}>Фиристодани рамз</button></form>:<form onSubmit={verifyOtp}><label>Рамзи 6-рақама<input inputMode="numeric" maxLength={6} pattern="[0-9]{6}" required value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="123456"/></label><button className="primary" disabled={busy}>Тасдиқ кардан</button><button type="button" className="link" onClick={()=>setOtpSent(false)}>Тағйир додани почта</button></form>}{error&&<p className="form-error">{error}</p>}</div></div>}
   {notice&&<div className="toast">{notice}</div>}
  </section><footer>BOZORCHA TJ · Маркетплейси Тоҷикистон · <a href="https://github.com/sssr08075-lab/BozorchaTJ" target="_blank" rel="noreferrer">GitHub</a></footer>
 </main>;
}

function Grid({items,favorites,onOpen,onAdd,onFav}:{items:Product[];favorites:string[];onOpen:(p:Product)=>void;onAdd:(p:Product)=>void;onFav:(p:Product)=>void}){
 if(!items.length)return <div className="empty">Маҳсулот ёфт нашуд.</div>;
 return <div className="grid">{items.map(p=><article className="product" key={p.id}><button className="product-open" onClick={()=>onOpen(p)}><div className="photo">{p.photo_url?<img src={p.photo_url} alt={p.name}/>:emoji[p.category]??"📦"}</div><b>{p.name}</b><small>{p.category}</small></button><div className="product-foot"><strong>{Number(p.price).toLocaleString("ru-RU")} сомонӣ</strong><div><button onClick={()=>onFav(p)} aria-label="Дӯстдошта">{favorites.includes(p.id)?"❤️":"♡"}</button><button className="add" onClick={()=>onAdd(p)}>+</button></div></div><small className="seller-caption">{p.store?.name??"Мағозаи тасдиқшуда"}</small></article>)}</div>;
}
