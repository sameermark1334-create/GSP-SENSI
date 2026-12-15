/* =========================================================
   GSP Rolex Sensi — Admin Control & Section Manager
   File: admin-system.js (Place in Main/Root folder)
   ========================================================= */

(function () {
  const ADMIN_KEYS = {
    password: "gsp_admin_pass_v1",
    session: "gsp_admin_logged_in_v1",
    orders: "gsp_orders_log_v1"
  };

  const DEFAULT_ADMIN_PASS = "admin123";

  function getAdminPassword() {
    return localStorage.getItem(ADMIN_KEYS.password) || DEFAULT_ADMIN_PASS;
  }

  function setAdminPassword(newPass) {
    localStorage.setItem(ADMIN_KEYS.password, newPass);
  }

  function isAdminLoggedIn() {
    return sessionStorage.getItem(ADMIN_KEYS.session) === "true";
  }

  function setAdminLoggedIn(flag) {
    if (flag) {
      sessionStorage.setItem(ADMIN_KEYS.session, "true");
    } else {
      sessionStorage.removeItem(ADMIN_KEYS.session);
    }
  }

  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function syncAdminInputs() {
    const cfg = window.GSP_STATE?.config;
    if (!cfg) return;

    const paidToggle = document.getElementById("adminPaidToggle");
    const priceIos = document.getElementById("adminPriceIos");
    const priceAndroid = document.getElementById("adminPriceAndroid");
    const pricePc = document.getElementById("adminPricePc");
    const verTag = document.getElementById("adminVersionTag");
    const upiLabel = document.getElementById("adminUpiLabel");

    if (paidToggle) paidToggle.checked = !!cfg.paidEnabled;
    if (priceIos) priceIos.value = cfg.prices?.iOS ?? 199;
    if (priceAndroid) priceAndroid.value = cfg.prices?.Android ?? 149;
    if (pricePc) pricePc.value = cfg.prices?.PC ?? 249;
    if (verTag) verTag.value = cfg.versionTag || "";
    if (upiLabel) upiLabel.value = cfg.upiLabel || "";

    renderCustomSectionsManager();
    window.renderAdminOrders();
  }

  function renderCustomSectionsManager() {
    const listEl = document.getElementById("adminCustomSectionList");
    const cfg = window.GSP_STATE?.config;
    if (!listEl || !cfg) return;

    const sections = cfg.customSections || [];
    if (!sections.length) {
      listEl.innerHTML = `<p class="muted-note">No custom sections added yet.</p>`;
      return;
    }

    listEl.innerHTML = sections
      .map(
        (sec, idx) => `
        <div class="setting-item preview-top">
          <div>
            <h4>${escapeHtml(sec.title)}</h4>
            <p>${escapeHtml(sec.body)}</p>
          </div>
          <button type="button" class="mini-pill glass-pill delete-sec-btn" data-idx="${idx}">Remove</button>
        </div>
      `
      )
      .join("");

    listEl.querySelectorAll(".delete-sec-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        const nextSections = [...(window.GSP_STATE.config.customSections || [])];
        nextSections.splice(idx, 1);
        window.saveGspConfig({
          ...window.GSP_STATE.config,
          customSections: nextSections
        });
        renderCustomSectionsManager();
      });
    });
  }

  window.renderAdminOrders = function () {
    const container = document.getElementById("adminOrdersList");
    if (!container) return;

    const orders = typeof window.getSavedOrders === "function" ? window.getSavedOrders() : [];
    if (!orders.length) {
      container.innerHTML = `<p class="muted-note">No order redirects logged yet.</p>`;
      return;
    }

    container.innerHTML = orders
      .map(
        (ord) => `
        <div class="setting-item">
          <h4>${escapeHtml(ord.id)} • ${escapeHtml(String(ord.channel || "").toUpperCase())}</h4>
          <p>${escapeHtml(ord.platform || "")} — ${escapeHtml(ord.device || "")} (${escapeHtml(ord.ramRom || "")})</p>
          <p class="muted-note">UTR: ${escapeHtml(ord.utr || "-")} • ${escapeHtml(ord.time || "")}</p>
        </div>
      `
      )
      .join("");
  };

  function initAdminPanel() {
    const gateBox = document.getElementById("adminGateBox");
    const dashBox = document.getElementById("adminDashboardBox");
    const passInput = document.getElementById("adminPasswordInput");
    const loginBtn = document.getElementById("adminLoginBtn");
    const errEl = document.getElementById("adminAuthError");

    const refreshAdminAuthState = () => {
      const logged = isAdminLoggedIn();
      gateBox?.classList.toggle("hidden", logged);
      dashBox?.classList.toggle("hidden", !logged);
      if (logged) syncAdminInputs();
    };

    refreshAdminAuthState();

    loginBtn?.addEventListener("click", () => {
      const entered = (passInput?.value || "").trim();
      if (entered === getAdminPassword()) {
        errEl?.classList.add("hidden");
        if (passInput) passInput.value = "";
        setAdminLoggedIn(true);
        refreshAdminAuthState();
      } else if (errEl) {
        errEl.textContent = "Wrong admin password.";
        errEl.classList.remove("hidden");
      }
    });

    document.getElementById("saveAdminSettingsBtn")?.addEventListener("click", () => {
      const current = window.GSP_STATE?.config || {};
      const paidEnabled = !!document.getElementById("adminPaidToggle")?.checked;
      const iosPrice = Number(document.getElementById("adminPriceIos")?.value) || 199;
      const androidPrice = Number(document.getElementById("adminPriceAndroid")?.value) || 149;
      const pcPrice = Number(document.getElementById("adminPricePc")?.value) || 249;
      const versionTag = (document.getElementById("adminVersionTag")?.value || "").trim() || "OB56 SENSI • GLASS EDITION";
      const upiLabel = (document.getElementById("adminUpiLabel")?.value || "").trim() || "gsprolex@upi";
      const newPass = (document.getElementById("adminNewPassword")?.value || "").trim();

      if (newPass) {
        setAdminPassword(newPass);
        const npInput = document.getElementById("adminNewPassword");
        if (npInput) npInput.value = "";
      }

      window.saveGspConfig({
        ...current,
        paidEnabled,
        versionTag,
        upiLabel,
        prices: {
          iOS: iosPrice,
          Android: androidPrice,
          PC: pcPrice
        }
      });

      const notice = document.getElementById("adminSaveNotice");
      if (notice) {
        notice.textContent = "Admin settings saved!";
        notice.classList.remove("hidden");
        setTimeout(() => notice.classList.add("hidden"), 2500);
      }
    });

    document.getElementById("addCustomSectionBtn")?.addEventListener("click", () => {
      const titleEl = document.getElementById("customSecTitle");
      const bodyEl = document.getElementById("customSecBody");
      const title = (titleEl?.value || "").trim();
      const body = (bodyEl?.value || "").trim();
      if (!title || !body) return;

      const current = window.GSP_STATE?.config || {};
      const nextSections = [...(current.customSections || []), { title, body }];
      window.saveGspConfig({
        ...current,
        customSections: nextSections
      });

      if (titleEl) titleEl.value = "";
      if (bodyEl) bodyEl.value = "";
      renderCustomSectionsManager();
    });
  }

  document.addEventListener("DOMContentLoaded", initAdminPanel);
})();