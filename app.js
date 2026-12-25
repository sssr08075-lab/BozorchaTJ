(() => {
  const SUPABASE_URL = "https://ylcuaeqrvimwxfzwlepd.supabase.co";
  const SUPABASE_KEY = "sb_publishable_O3NrCbhyO-n6k1sweUk1Gg_0-aVM_2X";
  const BUCKET = "product-photos";

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  const STATUS_TEXT = {
    pending: "Интизор",
    approved: "Тасдиқшуда",
    rejected: "Рад шуда",
    inactive: "Ғайрифаъол",
  };
  // Admin buttons for each store status: [new status, label]
  const ADMIN_ACTIONS = {
    pending: [["approved", "Тасдиқ"], ["rejected", "Рад"]],
    approved: [["inactive", "Ғайрифаъол"], ["rejected", "Рад"]],
    inactive: [["approved", "Фаъол кардан"], ["rejected", "Рад"]],
    rejected: [["approved", "Тасдиқ"]],
  };
  const AUTH_ERRORS = [
    ["Invalid login credentials", "Почта ё парол нодуруст аст."],
    ["User already registered", "Ин почта аллакай сабт шудааст."],
    ["Password should be at least", "Парол на кам аз 6 аломат бошад."],
    ["Email not confirmed", "Аввал почтаи худро тасдиқ кунед."],
    ["Unable to validate email address", "Почтаи электронӣ нодуруст аст."],
  ];

  // ---------- Helpers ----------
  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
  function onlyDigits(s) {
    return String(s || "").replace(/\D/g, "");
  }
  function handle(s) {
    return String(s || "").trim().replace(/^@/, "");
  }
  function authErrorText(message) {
    const hit = AUTH_ERRORS.find(([en]) => String(message).includes(en));
    return hit ? hit[1] : "Хатогӣ рух дод. Дубора кӯшед.";
  }
  // Shrinks a photo before upload to keep it fast on mobile networks
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.size) return resolve(null);
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1000 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * k);
        canvas.height = Math.round(img.height * k);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("Blob failed"))),
          "image/jpeg",
          0.8
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Bad image"));
      };
      img.src = url;
    });
  }

  // ---------- Auth ----------
  let authMode = "login";
  let onAuthChange = () => {};

  // Supabase recommends not calling the client inside the auth callback itself
  sb.auth.onAuthStateChange(() => setTimeout(() => onAuthChange(), 0));

  async function getUser() {
    const { data } = await sb.auth.getUser();
    return data?.user ?? null;
  }

  function showAuthUI(user) {
    $("#authBox").hidden = !!user;
    $("#logoutBar").hidden = !user;
    if (user) $("#userEmail").textContent = user.email;
  }

  function setAuthMode(mode) {
    authMode = mode;
    const login = mode === "login";
    $("#authTitle").textContent = login ? "Ворид" : "Сабти нав";
    $("#authSubmit").textContent = login ? "Ворид" : "Сабт шудан";
    $("#authToggle").textContent = login
      ? "Ҳисоб надорам — сабт шавам"
      : "Ҳисоб дорам — ворид шавам";
    $("#authError").hidden = true;
  }

  async function onAuthSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    const btn = $("#authSubmit");
    const err = $("#authError");

    btn.disabled = true;
    err.hidden = true;
    const res = authMode === "login"
      ? await sb.auth.signInWithPassword({ email, password })
      : await sb.auth.signUp({ email, password });
    btn.disabled = false;

    if (res.error) {
      err.textContent = authErrorText(res.error.message);
      err.hidden = false;
      return;
    }
    if (authMode === "signup" && !res.data.session) {
      err.textContent = "Ҳисоб сохта шуд. Барои ворид шудан почтаи худро тасдиқ кунед.";
      err.hidden = false;
      return;
    }
    form.reset();
  }

  function wireAuth() {
    if (!$("#authForm")) return;
    $("#authForm").addEventListener("submit", onAuthSubmit);
    $("#authToggle").addEventListener("click", () =>
      setAuthMode(authMode === "login" ? "signup" : "login")
    );
    $("#logoutBtn").addEventListener("click", () => sb.auth.signOut());
    setAuthMode("login");
  }

  // ---------- Buyer: catalog, search, product detail ----------
  function initIndex() {
    const grid = $("#grid");
    const search = $("#search");
    const modal = $("#modal");
    const detail = $("#detail");
    let catalog = [];

    function card(p) {
      return `
        <button class="card" data-id="${esc(p.id)}">
          ${p.photo_url ? `<img src="${esc(p.photo_url)}" alt="" loading="lazy">` : `<div class="noimg"></div>`}
          <span>${esc(p.name)}</span>
        </button>`;
    }

    function render() {
      const q = search.value.trim().toLowerCase();
      const items = catalog.filter((p) => p.name.toLowerCase().includes(q));
      grid.innerHTML = items.length
        ? items.map(card).join("")
        : `<p class="empty">Маҳсулот ёфт нашуд.</p>`;
    }

    async function loadCatalog() {
      grid.innerHTML = `<p class="empty">Боргирӣ…</p>`;
      const { data, error } = await sb
        .from("products")
        .select("id,store_id,name,price,photo_url,lat,lng,stores(owner_id,name,phone,whatsapp,telegram)")
        .order("created_at", { ascending: false })
        .limit(300);
      if (error) {
        console.error(error);
        grid.innerHTML = `<p class="empty">Маълумот боргирӣ нашуд.</p>`;
        return;
      }
      catalog = data;
      render();
    }

    function openDetail(id) {
      const p = catalog.find((x) => x.id === id);
      const s = p && p.stores;
      if (!p || !s) return;

      const wa = onlyDigits(s.whatsapp);
      const tg = handle(s.telegram);
      const hasMap = p.lat != null && p.lng != null;

      detail.innerHTML = `
  ${p.photo_url ? `<img class="big" src="${esc(p.photo_url)}" alt="">` : ""}
  <h2>${esc(p.name)}</h2>
  <p class="price">${esc(p.price)} <small>сомонӣ</small></p>
  <p class="muted">Дукон: ${esc(s.name)}</p>

  <button class="btn" id="makeOrderBtn" type="button">
    Фармоиш додан
  </button>

  <div class="contacts">
    ${wa ? `<a class="btn" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
    ${tg ? `<a class="btn ghost" href="https://t.me/${esc(tg)}" target="_blank" rel="noopener">Telegram</a>` : ""}
    ${s.phone ? `<a class="btn ghost" href="tel:${esc(onlyDigits(s.phone))}">${esc(s.phone)}</a>` : ""}
    ${hasMap ? `<a class="btn ghost" href="https://www.google.com/maps?q=${p.lat},${p.lng}" target="_blank" rel="noopener">Харита</a>` : ""}
  </div>`;

modal.hidden = false;

$("#makeOrderBtn").addEventListener("click", async () => {
  const { data: auth } = await sb.auth.getUser();
  const user = auth?.user;

  if (!user) {
    alert("Аввал ба аккаунт ворид шавед.");
    return;
  }

  if (user.id === s.owner_id) {
    alert("Шумо наметавонед аз дукони худ фармоиш диҳед.");
    return;
  }

  const quantity = Number(prompt("Миқдори маҳсулотро нависед:", "1"));

  if (!Number.isInteger(quantity) || quantity < 1) {
    alert("Миқдор нодуруст аст.");
    return;
  }

  const { error } = await sb.from("orders").insert({
    buyer_id: user.id,
    seller_id: s.owner_id,
    store_id: String(p.store_id),
    product_id: String(p.id),
    product_name: p.name,
    price: Number(p.price),
    quantity: quantity,
    status: "new"
  });

  if (error) {
    console.error(error);
    alert("Фармоиш сабт нашуд: " + error.message);
    return;
  }

  alert("Фармоиш қабул шуд!");
  modal.hidden = true;
  renderOrders();
});
    }

    search.addEventListener("input", render);
    grid.addEventListener("click", (e) => {
      const el = e.target.closest(".card");
      if (el) openDetail(el.dataset.id);
    });
    $("#closeModal").addEventListener("click", () => { modal.hidden = true; });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });

    loadCatalog();
  }

  function initTabs() {
    $$(".tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".tab").forEach((b) => b.classList.toggle("active", b === btn));
        const isSeller = btn.dataset.tab === "seller";
        $("#buyer").hidden = isSeller;
        $("#seller").hidden = !isSeller;
        if (isSeller) renderSeller();
      });
    });
  }

 // ---------- BOZORCHA PRIVATE ORDER CHAT ----------
async function renderOrders() {
  const box = document.querySelector("#orderList");
  if (!box) return;

  const { data: auth } = await sb.auth.getUser();
  const user = auth?.user;

  if (!user) {
    box.innerHTML = "<p>Барои дидани фармоишҳо ворид шавед.</p>";
    return;
  }

  const { data, error } = await sb
    .from("orders")
    .select("*")
    .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    box.innerHTML = "<p>Фармоишҳо боргирӣ нашуданд.</p>";
    return;
  }

  box.innerHTML = data.length
    ? data.map(order => `
      <div class="order-card">
        <strong>${esc(order.product_name)}</strong>
        <p>${esc(order.quantity)} адад · ${esc(order.price)} сомонӣ</p>
        <p>Ҳолат: ${esc(order.status)}</p>
        <button class="btn" data-open-order="${esc(order.id)}">
          Кушодани чат
        </button>
      </div>
    `).join("")
    : "<p>Ҳоло фармоиш нест.</p>";
}

async function openOrderChat(orderId) {
  const { data: auth } = await sb.auth.getUser();
  const user = auth?.user;
  if (!user) return;

  const { data: order, error } = await sb
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();

  if (error || !order) {
    alert("Фармоиш ёфт нашуд.");
    return;
  }

  if (order.buyer_id !== user.id && order.seller_id !== user.id) {
    alert("Ин фармоиш ба шумо тааллуқ надорад.");
    return;
  }

  const { data: messages, error: msgError } = await sb
    .from("order_messages")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });

  if (msgError) {
    alert("Паёмҳо боргирӣ нашуданд.");
    return;
  }

  const modal = document.querySelector("#modal");
  const detail = document.querySelector("#detail");

  detail.innerHTML = `
    <h2>Чати фармоиш</h2>
    <p><strong>${esc(order.product_name)}</strong></p>
    <div class="message-list">
      ${(messages || []).map(m => `
        <div class="message ${m.sender_id === user.id ? "mine" : ""}">
          ${esc(m.message || "")}
        </div>
      `).join("")}
    </div>
    <form id="orderMessageForm" class="message-form">
      <input name="message" maxlength="2000"
        placeholder="Паём нависед..." required>
      <button class="btn" type="submit">Фиристодан</button>
    </form>
  `;

  modal.hidden = false;

  document.querySelector("#orderMessageForm")
    .addEventListener("submit", async e => {
      e.preventDefault();

      const form = e.currentTarget;
      const message = new FormData(form).get("message").trim();
      if (!message) return;

      const { error } = await sb.from("order_messages").insert({
        order_id: orderId,
        sender_id: user.id,
        message
      });

      if (error) {
        alert("Паём фиристода нашуд.");
        return;
      }

      openOrderChat(orderId);
    });
}
// ---------- END PRIVATE ORDER CHAT ---------- 
// ---------- Seller: store registration and products ----------
  let geo = null;

  async function renderSeller() {
    const user = await getUser();
    showAuthUI(user);

    const storeForm = $("#storeForm");
    const notice = $("#storeNotice");
    const box = $("#productBox");
    storeForm.hidden = true;
    notice.hidden = true;
    box.hidden = true;

    if (!user) return;

    const { data, error } = await sb
      .from("stores")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) {
      console.error(error);
      notice.textContent = "Маълумот боргирӣ нашуд. Дубора кӯшед.";
      notice.hidden = false;
      return;
    }

    const store = data[0] ?? null;
    if (!store) {
      storeForm.hidden = false;
      return;
    }

    if (store.status === "pending") {
      notice.textContent = "Дархост фиристода шуд. Администратор онро тасдиқ мекунад.";
      notice.hidden = false;
    } else if (store.status === "rejected") {
      notice.textContent = "Дархост рад карда шуд. Маълумотро дуруст карда, дубора сабт кунед.";
      notice.hidden = false;
      storeForm.hidden = false;
    } else if (store.status === "inactive") {
      notice.textContent = "Дукони шумо ғайрифаъол аст. Бо администратор тамос гиред.";
      notice.hidden = false;
    } else {
      box.hidden = false;
      $("#storeName").textContent = store.name;
      renderMyProducts(store.id);
    }
  }

  async function renderMyProducts(storeId) {
    const list = $("#myProducts");
    const { data, error } = await sb
      .from("products")
      .select("id,name,price,photo_url")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false });
    if (error) {
      console.error(error);
      list.innerHTML = `<p class="empty">Маълумот боргирӣ нашуд.</p>`;
      return;
    }
    list.innerHTML = data.length
      ? data.map((p) => `
        <li>
          ${p.photo_url ? `<img src="${esc(p.photo_url)}" alt="">` : `<div class="noimg small"></div>`}
          <div class="grow">
            <strong>${esc(p.name)}</strong>
            <span class="muted">${esc(p.price)} сомонӣ</span>
          </div>
          <button class="btn ghost small" data-del="${esc(p.id)}">Нест кардан</button>
        </li>`).join("")
      : `<p class="empty">Ҳанӯз маҳсулот нест.</p>`;
  }

  async function onStoreSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const user = await getUser();
    if (!user) return;
    const f = new FormData(form);
    const { error } = await sb.from("stores").insert({
      owner_id: user.id,
      name: String(f.get("name")).trim(),
      phone: String(f.get("phone")).trim(),
      whatsapp: String(f.get("whatsapp")).trim(),
      telegram: String(f.get("telegram")).trim(),
    });
    if (error) {
      console.error(error);
      alert("Сабт нашуд. Дубора кӯшед.");
      return;
    }
    form.reset();
    renderSeller();
  }

  async function onProductSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const btn = form.querySelector("button[type=submit]");
    const user = await getUser();
    if (!user) return;

    const { data: stores } = await sb
      .from("stores")
      .select("id")
      .eq("owner_id", user.id)
      .eq("status", "approved")
      .limit(1);
    const store = stores?.[0];
    if (!store) {
      alert("Дукони шумо ҳоло тасдиқшуда нест.");
      return;
    }

    const f = new FormData(form);
    btn.disabled = true;
    try {
      let photo_url = null;
      const blob = await compressImage(f.get("photo"));
      if (blob) {
        const path = `${user.id}/${Date.now()}.jpg`;
        const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg" });
        if (up.error) throw up.error;
        photo_url = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      }

      const { error } = await sb.from("products").insert({
        store_id: store.id,
        name: String(f.get("name")).trim(),
        price: Number(f.get("price")),
        photo_url,
        lat: geo ? geo.lat : null,
        lng: geo ? geo.lng : null,
      });
      if (error) throw error;

      form.reset();
      geo = null;
      $("#geoStatus").textContent = "";
      renderSeller();
    } catch (err) {
      console.error(err);
      alert("Нашр нашуд. Дубора кӯшед ё расми дигарро интихоб кунед.");
    } finally {
      btn.disabled = false;
    }
  }

  function initSeller() {
    onAuthChange = () => {
      if (!$("#seller").hidden) renderSeller();
    };

    $("#storeForm").addEventListener("submit", onStoreSubmit);
    $("#productForm").addEventListener("submit", onProductSubmit);

    $("#geoBtn").addEventListener("click", () => {
      const status = $("#geoStatus");
      if (!navigator.geolocation) {
        status.textContent = "Геолокатсия дастрас нест.";
        return;
      }
      status.textContent = "Ҷойгиршавӣ…";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          geo = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          status.textContent = "Ҷойгиршавӣ сабт шуд ✓";
        },
        () => {
          geo = null;
          status.textContent = "Иҷозат дода нашуд. Геолокатсияро дар танзимоти браузер фаъол кунед.";
        }
      );
    });

    $("#myProducts").addEventListener("click", async (e) => {
      const id = e.target.closest("[data-del]")?.dataset.del;
      if (!id || !confirm("Маҳсулотро нест кунем?")) return;
      const { error } = await sb.from("products").delete().eq("id", id);
      if (error) {
        console.error(error);
        alert("Нест нашуд. Дубора кӯшед.");
        return;
      }
      renderSeller();
    });
  }

  // ---------- Admin: approve, reject, deactivate stores ----------
  function initAdmin() {
    const list = $("#adminList");
    const denied = $("#adminDenied");

    async function renderList() {
      const { data, error } = await sb
        .from("stores")
        .select("*, products(count)")
        .order("created_at", { ascending: false });
      if (error) {
        console.error(error);
        list.innerHTML = `<p class="empty">Маълумот боргирӣ нашуд.</p>`;
        return;
      }
      list.innerHTML = data.length
        ? data.map((s) => {
            const count = s.products?.[0]?.count ?? 0;
            const actions = (ADMIN_ACTIONS[s.status] || [])
              .map(([status, label]) =>
                `<button class="btn small ${status === "rejected" ? "ghost" : ""}" data-id="${esc(s.id)}" data-status="${status}">${label}</button>`
              ).join("");
            return `
              <li class="row">
                <div class="grow">
                  <strong>${esc(s.name)}</strong>
                  <span class="muted">${esc(s.phone)}, маҳсулот: ${count}</span>
                  <span class="badge ${s.status}">${STATUS_TEXT[s.status] || s.status}</span>
                </div>
                <div class="acts">${actions}</div>
              </li>`;
          }).join("")
        : `<p class="empty">Дукон ҳанӯз нест.</p>`;
    }

    async function refresh() {
      const user = await getUser();
      showAuthUI(user);
      list.hidden = true;
      denied.hidden = true;
      if (!user) return;

      const { data: isAdmin, error } = await sb.rpc("is_admin");
      if (error || !isAdmin) {
        denied.hidden = false;
        return;
      }
      list.hidden = false;
      renderList();
    }

    list.addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-id]");
      if (!btn) return;
      btn.disabled = true;
      const { error } = await sb
        .from("stores")
        .update({ status: btn.dataset.status })
        .eq("id", btn.dataset.id);
      if (error) {
        console.error(error);
        alert("Статус иваз нашуд.");
      }
      renderList();
    });

    onAuthChange = refresh;
    refresh();
  }

  // ---------- Start ----------
  document.addEventListener("DOMContentLoaded", () => {
    wireAuth();
    if ($("#grid")) {
      initIndex();
      initTabs();
      initSeller();

      if ($("#orderList")) {
        $("#orderList").addEventListener("click", (e) => {
          const btn = e.target.closest("[data-open-order]");
          if (btn) openOrderChat(btn.dataset.openOrder);
        });
        renderOrders();
        onAuthChange = () => {
          renderOrders();
          if (!$("#seller").hidden) renderSeller();
        };
      }

    }
    if ($("#adminList")) initAdmin();
  });
})();
