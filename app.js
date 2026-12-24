(() => {
  const KEY = "bozorcha_v1";
  const STORE_KEY = "bozorcha_my_store";
  const STATUS_TEXT = {
    pending: "Интизор",
    approved: "Тасдиқшуда",
    rejected: "Рад шуда",
    inactive: "Ғайрифаъол",
  };
  // Buttons available to the admin for each store status: [new status, label]
  const ADMIN_ACTIONS = {
    pending: [["approved", "Тасдиқ"], ["rejected", "Рад"]],
    approved: [["inactive", "Ғайрифаъол"], ["rejected", "Рад"]],
    inactive: [["approved", "Фаъол кардан"], ["rejected", "Рад"]],
    rejected: [["approved", "Тасдиқ"]],
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  // ---------- Data (stored in this browser) ----------
  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || { stores: [], products: [] };
    } catch {
      return { stores: [], products: [] };
    }
  }
  function save(db) {
    localStorage.setItem(KEY, JSON.stringify(db));
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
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

  // Shrink photo so it fits comfortably in localStorage
  function readImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.size) return resolve("");
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 900 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * k);
        canvas.height = Math.round(img.height * k);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Файл расм нест"));
      };
      img.src = url;
    });
  }

  // ---------- Buyer: catalog, search, product detail ----------
  function initIndex() {
    const grid = $("#grid");
    const search = $("#search");
    const modal = $("#modal");
    const detail = $("#detail");

    function render() {
      const db = load();
      const q = search.value.trim().toLowerCase();
      const openStores = new Set(
        db.stores.filter((s) => s.status === "approved").map((s) => s.id)
      );
      const items = db.products.filter(
        (p) => openStores.has(p.storeId) && p.name.toLowerCase().includes(q)
      );
      grid.innerHTML = items.length
        ? items.map((p) => `
          <button class="card" data-id="${esc(p.id)}">
            ${p.photo ? `<img src="${p.photo}" alt="">` : `<div class="noimg"></div>`}
            <span>${esc(p.name)}</span>
          </button>`).join("")
        : `<p class="empty">Маҳсулот ёфт нашуд.</p>`;
    }

    function openDetail(id) {
      const db = load();
      const product = db.products.find((p) => p.id === id);
      const store = product && db.stores.find((s) => s.id === product.storeId);
      if (!product || !store) return;

      const wa = onlyDigits(store.whatsapp);
      const tg = handle(store.telegram);
      const hasMap = product.lat != null && product.lng != null;

      detail.innerHTML = `
        ${product.photo ? `<img class="big" src="${product.photo}" alt="">` : ""}
        <h2>${esc(product.name)}</h2>
        <p class="price">${esc(product.price)} <small>сомонӣ</small></p>
        <p class="muted">Дукон: ${esc(store.name)}</p>
        <div class="contacts">
          ${wa ? `<a class="btn" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
          ${tg ? `<a class="btn ghost" href="https://t.me/${esc(tg)}" target="_blank" rel="noopener">Telegram</a>` : ""}
          ${store.phone ? `<a class="btn ghost" href="tel:${esc(onlyDigits(store.phone))}">${esc(store.phone)}</a>` : ""}
          ${hasMap ? `<a class="btn ghost" href="https://www.google.com/maps?q=${product.lat},${product.lng}" target="_blank" rel="noopener">Харита</a>` : ""}
        </div>`;
      modal.hidden = false;
    }

    search.addEventListener("input", render);
    grid.addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      if (card) openDetail(card.dataset.id);
    });
    $("#closeModal").addEventListener("click", () => { modal.hidden = true; });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });

    render();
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

  // ---------- Seller: registration, products ----------
  let geo = null;

  function myStore(db) {
    const id = localStorage.getItem(STORE_KEY);
    return db.stores.find((s) => s.id === id) || null;
  }

  function renderSeller() {
    const db = load();
    const store = myStore(db);
    const notice = $("#storeNotice");
    const form = $("#storeForm");
    const box = $("#productBox");

    form.hidden = true;
    box.hidden = true;
    notice.hidden = true;

    if (!store) {
      form.hidden = false;
      return;
    }

    if (store.status === "pending") {
      notice.textContent = "Дархост фиристода шуд. Админ онро тасдиқ мекунад.";
      notice.hidden = false;
    } else if (store.status === "rejected") {
      notice.textContent = "Дархост рад карда шуд. Маълумотро дуруст карда, дубора сабт кунед.";
      notice.hidden = false;
      form.hidden = false;
    } else if (store.status === "inactive") {
      notice.textContent = "Дукони шумо ғайрифаъол аст. Бо администратор тамос гиред.";
      notice.hidden = false;
    } else {
      box.hidden = false;
      $("#storeName").textContent = store.name;
      renderMyProducts(db, store);
    }
  }

  function renderMyProducts(db, store) {
    const list = $("#myProducts");
    const mine = db.products.filter((p) => p.storeId === store.id);
    list.innerHTML = mine.length
      ? mine.map((p) => `
        <li>
          ${p.photo ? `<img src="${p.photo}" alt="">` : `<div class="noimg small"></div>`}
          <div class="grow">
            <strong>${esc(p.name)}</strong>
            <span class="muted">${esc(p.price)} сомонӣ</span>
          </div>
          <button class="btn ghost small" data-del="${esc(p.id)}">Нест кардан</button>
        </li>`).join("")
      : `<p class="empty">Ҳанӯз маҳсулот нест.</p>`;
  }

  function initSeller() {
    $("#storeForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const f = new FormData(form);
      const db = load();
      const store = {
        id: uid(),
        name: f.get("name").trim(),
        phone: f.get("phone").trim(),
        whatsapp: f.get("whatsapp").trim(),
        telegram: f.get("telegram").trim(),
        status: "pending",
        createdAt: Date.now(),
      };
      db.stores.push(store);
      save(db);
      localStorage.setItem(STORE_KEY, store.id);
      form.reset();
      renderSeller();
    });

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

    $("#productForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const f = new FormData(form);
      const db = load();
      const store = myStore(db);
      if (!store || store.status !== "approved") return;

      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      try {
        const photo = await readImage(f.get("photo"));
        db.products.push({
          id: uid(),
          storeId: store.id,
          name: f.get("name").trim(),
          price: Number(f.get("price")),
          photo,
          lat: geo ? geo.lat : null,
          lng: geo ? geo.lng : null,
          createdAt: Date.now(),
        });
        save(db);
        form.reset();
        geo = null;
        $("#geoStatus").textContent = "";
        renderSeller();
      } catch (err) {
        alert("Нашр нашуд. Расми дигарро кӯшед.");
      } finally {
        btn.disabled = false;
      }
    });

    $("#myProducts").addEventListener("click", (e) => {
      const id = e.target.closest("[data-del]")?.dataset.del;
      if (!id || !confirm("Маҳсулотро нест кунем?")) return;
      const db = load();
      db.products = db.products.filter((p) => p.id !== id);
      save(db);
      renderSeller();
    });
  }

  // ---------- Admin: approve, reject, deactivate stores ----------
  function initAdmin() {
    const list = $("#adminList");

    function render() {
      const db = load();
      list.innerHTML = db.stores.length
        ? db.stores.map((s) => {
            const count = db.products.filter((p) => p.storeId === s.id).length;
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

    list.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-id]");
      if (!btn) return;
      const db = load();
      const store = db.stores.find((s) => s.id === btn.dataset.id);
      if (!store) return;
      store.status = btn.dataset.status;
      save(db);
      render();
    });

    render();
  }

  // ---------- Start ----------
  document.addEventListener("DOMContentLoaded", () => {
    if ($("#grid")) {
      initIndex();
      initTabs();
      initSeller();
    }
    if ($("#adminList")) initAdmin();
  });
})();
