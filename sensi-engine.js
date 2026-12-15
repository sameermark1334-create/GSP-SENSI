/* =========================================================
   GSP Rolex Sensi — Core Engine (Themes, Auth, Free, Paid)
   File: sensi-engine.js (Place in Main/Root folder)
   ========================================================= */

(function () {
  const STORAGE_KEYS = {
    unlocked: "gsp_unlocked_v1",
    theme: "gsp_theme_v1",
    bwMode: "gsp_bw_mode_v1",
    config: "gsp_admin_config_v1",
    orders: "gsp_orders_log_v1"
  };

  const DEFAULT_CONFIG = {
    versionTag: "OB56 SENSI • GLASS EDITION",
    paidEnabled: true,
    prices: {
      iOS: 199,
      Android: 149,
      PC: 249
    },
    upiLabel: "gsprolex@upi",
    qrSrc: "qr.png",
    announcement: "",
    customSections: []
  };

  window.GSP_STATE = {
    config: loadConfig(),
    paidPlatform: null,
    selectedRam: "8 GB RAM",
    selectedRom: "128 GB ROM",
    currentOsTab: "android"
  };

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.config);
      if (!raw) return structuredClone(DEFAULT_CONFIG);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_CONFIG),
        ...parsed,
        prices: {
          ...structuredClone(DEFAULT_CONFIG.prices),
          ...(parsed.prices || {})
        },
        customSections: Array.isArray(parsed.customSections) ? parsed.customSections : []
      };
    } catch {
      return structuredClone(DEFAULT_CONFIG);
    }
  }

  window.saveGspConfig = function (nextConfig) {
    window.GSP_STATE.config = nextConfig;
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(nextConfig));
    applyConfigToUI();
  };

  window.getSavedOrders = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.orders);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  function recordOrder(channel, payload) {
    const orders = window.getSavedOrders();
    orders.unshift({
      id: "GSP-" + Date.now().toString().slice(-6),
      time: new Date().toLocaleString(),
      channel,
      ...payload
    });
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders.slice(0, 100)));
    if (typeof window.renderAdminOrders === "function") {
      window.renderAdminOrders();
    }
  }

  /* ---------------- Loader Helper ---------------- */
  window.showLoader = function (text = "Loading...", duration = 350) {
    const overlay = document.getElementById("loadingOverlay");
    const label = document.getElementById("loaderText");
    if (!overlay) return;
    if (label) label.textContent = text;
    overlay.classList.remove("hidden");
    overlay.setAttribute("aria-hidden", "false");
    return new Promise((resolve) => {
      setTimeout(() => {
        overlay.classList.add("hidden");
        overlay.setAttribute("aria-hidden", "true");
        resolve();
      }, duration);
    });
  };

  /* ---------------- View Switcher ---------------- */
  window.showView = function (viewId) {
    const views = document.querySelectorAll(".view-section");
    views.forEach((sec) => sec.classList.add("hidden"));
    const target = document.getElementById(viewId);
    if (target) target.classList.remove("hidden");

    const lockBtn = document.getElementById("lockAppBtn");
    if (lockBtn) {
      const isUnlocked = localStorage.getItem(STORAGE_KEYS.unlocked) === "true";
      lockBtn.classList.toggle("hidden", !isUnlocked);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ---------------- 7 Animated Themes ---------------- */
  function initThemes() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || "purple";
    const savedBw = localStorage.getItem(STORAGE_KEYS.bwMode) || "dark";
    applyTheme(savedTheme, savedBw);

    document.querySelectorAll(".swatch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const theme = btn.getAttribute("data-theme");
        const bw = localStorage.getItem(STORAGE_KEYS.bwMode) || "dark";
        applyTheme(theme, bw);
      });
    });

    const bwBtn = document.getElementById("bwToggleBtn");
    if (bwBtn) {
      bwBtn.addEventListener("click", () => {
        const currentBw = document.documentElement.getAttribute("data-bw-mode") || "dark";
        const nextBw = currentBw === "dark" ? "light" : "dark";
        applyTheme("bw", nextBw);
      });
    }
  }

  function applyTheme(theme, bwMode) {
    const html = document.documentElement;
    html.setAttribute("data-theme", theme);
    html.setAttribute("data-bw-mode", bwMode);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    localStorage.setItem(STORAGE_KEYS.bwMode, bwMode);

    document.querySelectorAll(".swatch-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-theme") === theme);
    });

    const bwBtn = document.getElementById("bwToggleBtn");
    if (bwBtn) {
      bwBtn.classList.toggle("hidden", theme !== "bw");
      bwBtn.textContent = bwMode === "dark" ? "B&W: Dark" : "B&W: Light";
    }
  }

  /* ---------------- Drawer & Support Modal ---------------- */
  function initNavigation() {
    const drawer = document.getElementById("sideDrawer");
    const openBtn = document.getElementById("menuToggleBtn");
    const closeBtn = document.getElementById("closeDrawerBtn");

    openBtn?.addEventListener("click", () => {
      drawer?.classList.remove("hidden");
      drawer?.setAttribute("aria-hidden", "false");
    });

    closeBtn?.addEventListener("click", () => {
      drawer?.classList.add("hidden");
      drawer?.setAttribute("aria-hidden", "true");
    });

    drawer?.addEventListener("click", (e) => {
      if (e.target === drawer) {
        drawer.classList.add("hidden");
        drawer.setAttribute("aria-hidden", "true");
      }
    });

    document.querySelectorAll(".back-btn[data-back]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dest = btn.getAttribute("data-back");
        if (dest) window.showView(dest);
      });
    });

    const supportModal = document.getElementById("supportModal");
    const openSupport = () => {
      drawer?.classList.add("hidden");
      supportModal?.classList.remove("hidden");
      supportModal?.setAttribute("aria-hidden", "false");
    };
    const closeSupport = () => {
      supportModal?.classList.add("hidden");
      supportModal?.setAttribute("aria-hidden", "true");
    };

    document.getElementById("navSupportBtn")?.addEventListener("click", openSupport);
    document.getElementById("closeSupportModalBtn")?.addEventListener("click", closeSupport);
    supportModal?.addEventListener("click", (e) => {
      if (e.target === supportModal) closeSupport();
    });

    const defaultSupportMsg =
      "Hello GSP Rolex (@gsprolex), I need support regarding GSP Rolex Sensi.";

    document.getElementById("supportIgBtn")?.addEventListener("click", () => {
      copyAndRedirect("instagram", defaultSupportMsg, "support");
    });
    document.getElementById("supportTgBtn")?.addEventListener("click", () => {
      copyAndRedirect("telegram", defaultSupportMsg, "support");
    });
    document.getElementById("modalSupportIgBtn")?.addEventListener("click", () => {
      closeSupport();
      copyAndRedirect("instagram", defaultSupportMsg, "support");
    });
    document.getElementById("modalSupportTgBtn")?.addEventListener("click", () => {
      closeSupport();
      copyAndRedirect("telegram", defaultSupportMsg, "support");
    });

    document.getElementById("navPhoneSettingsBtn")?.addEventListener("click", () => {
      drawer?.classList.add("hidden");
      window.showView("phoneSettingsView");
    });
    document.getElementById("openPhoneSettingsBtn")?.addEventListener("click", () => {
      window.showView("phoneSettingsView");
    });
    document.getElementById("freeToPhoneSettingsBtn")?.addEventListener("click", () => {
      window.showView("phoneSettingsView");
    });

    document.getElementById("navAdminBtn")?.addEventListener("click", () => {
      drawer?.classList.add("hidden");
      window.showView("adminView");
    });
    document.getElementById("adminQuickBtn")?.addEventListener("click", () => {
      window.showView("adminView");
    });
  }

  /* ---------------- Auth Gate ---------------- */
  function initAuth() {
    const form = document.getElementById("loginForm");
    const input = document.getElementById("accessPasswordInput");
    const err = document.getElementById("authErrorMsg");
    const lockBtn = document.getElementById("lockAppBtn");

    const unlocked = localStorage.getItem(STORAGE_KEYS.unlocked) === "true";
    window.showView(unlocked ? "hubView" : "authView");

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const val = (input?.value || "").trim().toLowerCase();
      if (val === "gsprolex") {
        err?.classList.add("hidden");
        localStorage.setItem(STORAGE_KEYS.unlocked, "true");
        await window.showLoader("Unlocking GSP Sensi Hub...", 350);
        window.showView("hubView");
      } else {
        if (err) {
          err.textContent = "Invalid password. Use: gsprolex";
          err.classList.remove("hidden");
        }
      }
    });

    lockBtn?.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.unlocked);
      if (input) input.value = "";
      window.showView("authView");
    });
  }

  /* ---------------- Config Sync to Hub ---------------- */
  function applyConfigToUI() {
    const cfg = window.GSP_STATE.config;
    const verEl = document.getElementById("versionTag");
    if (verEl) verEl.textContent = cfg.versionTag || DEFAULT_CONFIG.versionTag;

    const pIos = document.getElementById("priceLabeliOS");
    const pAnd = document.getElementById("priceLabelAndroid");
    const pPc = document.getElementById("priceLabelPC");
    if (pIos) pIos.textContent = `₹${cfg.prices.iOS}`;
    if (pAnd) pAnd.textContent = `₹${cfg.prices.Android}`;
    if (pPc) pPc.textContent = `₹${cfg.prices.PC}`;

    const qrImg = document.getElementById("paymentQrImage");
    if (qrImg && cfg.qrSrc) qrImg.src = cfg.qrSrc;

    const upiEl = document.getElementById("paymentUpiDisplay");
    if (upiEl) upiEl.textContent = `UPI: ${cfg.upiLabel || "gsprolex@upi"}`;

    const openPaidBtn = document.getElementById("openPaidSensiBtn");
    const paidDisabledNote = document.getElementById("paidDisabledNote");
    if (openPaidBtn) {
      openPaidBtn.disabled = !cfg.paidEnabled;
      openPaidBtn.style.opacity = cfg.paidEnabled ? "1" : "0.5";
    }
    if (paidDisabledNote) {
      paidDisabledNote.classList.toggle("hidden", !!cfg.paidEnabled);
    }

    const banner = document.getElementById("announcementBanner");
    if (banner) {
      if (cfg.announcement && cfg.announcement.trim()) {
        banner.textContent = cfg.announcement.trim();
        banner.classList.remove("hidden");
      } else {
        banner.classList.add("hidden");
      }
    }

    const customWrap = document.getElementById("customSectionsContainer");
    if (customWrap) {
      customWrap.innerHTML = "";
      (cfg.customSections || []).forEach((sec) => {
        const card = document.createElement("div");
        card.className = "glass-card hub-card";
        card.innerHTML = `
          <span class="tag-pill">CUSTOM SECTION</span>
          <h3>${escapeHtml(sec.title)}</h3>
          <p class="muted-note" style="margin-top:6px;white-space:pre-line;">${escapeHtml(sec.body)}</p>
        `;
        customWrap.appendChild(card);
      });
    }
  }

  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------------- Free Sensitivity Engine ---------------- */
  function initFreeSensi() {
    const data = window.GSP_DATA;
    if (!data) return;

    const brandSel = document.getElementById("freeBrandSelect");
    const modelSel = document.getElementById("freeModelSelect");
    const ramRomSel = document.getElementById("freeRamRomSelect");
    const dragSel = document.getElementById("freeDragSelect");
    const genBtn = document.getElementById("generateFreeSensiBtn");
    const resultBox = document.getElementById("freeSensiResult");

    if (!brandSel || !modelSel || !ramRomSel) return;

    const brands = Object.keys(data.phoneBrands);
    brandSel.innerHTML = brands.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join("");

    const populateModels = () => {
      const models = data.phoneBrands[brandSel.value] || ["Standard Model"];
      modelSel.innerHTML = models.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join("");
    };
    populateModels();
    brandSel.addEventListener("change", populateModels);

    const combos = [];
    data.presetRamOptions.forEach((ram) => {
      data.presetRomOptions.forEach((rom) => {
        combos.push(`${ram} / ${rom}`);
      });
    });
    ramRomSel.innerHTML = combos.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    ramRomSel.value = "8 GB RAM / 128 GB ROM";

    document.getElementById("openFreeSensiBtn")?.addEventListener("click", () => {
      window.showView("freeSensiView");
    });

    genBtn?.addEventListener("click", () => {
      const brand = brandSel.value;
      const model = modelSel.value;
      const combo = ramRomSel.value;
      const drag = dragSel?.value || "balanced";

      const ramNum = parseInt(combo, 10) || 6;
      const isLowRam = ramNum <= 4;
      const dragBoost = drag === "fast" ? 8 : drag === "smooth" ? -4 : 2;
      const base = (isLowRam ? 188 : 176) + dragBoost;

      const clamp = (n) => Math.max(50, Math.min(200, Math.round(n)));
      const sensi = {
        general: clamp(base + 8),
        redDot: clamp(base - 4),
        scope2x: clamp(base - 14),
        scope4x: clamp(base - 24),
        sniper: clamp(base - 48),
        freeLook: clamp(base - 10),
        dpi: isLowRam ? "410 – 450" : "460 – 540",
        fireBtn: drag === "fast" ? "44% – 48%" : "48% – 54%"
      };

      const summaryText =
        `GSP ROLEX FREE SENSI (${brand} - ${model} | ${combo})\n` +
        `General: ${sensi.general} | Red Dot: ${sensi.redDot}\n` +
        `2x Scope: ${sensi.scope2x} | 4x Scope: ${sensi.scope4x}\n` +
        `Sniper Scope: ${sensi.sniper} | Free Look: ${sensi.freeLook}\n` +
        `Recommended DPI: ${sensi.dpi} | Fire Button: ${sensi.fireBtn}`;

      if (resultBox) {
        resultBox.innerHTML = `
          <div class="preview-top">
            <div>
              <span class="tag-pill">FREE RESULT</span>
              <h3>${escapeHtml(model)}</h3>
              <p class="muted-note">${escapeHtml(brand)} • ${escapeHtml(combo)}</p>
            </div>
            <button id="copyFreeSensiBtn" class="mini-pill glass-pill" type="button">Copy Sensi</button>
          </div>
          <div class="grid-2" style="margin-top:12px;">
            <div class="setting-item"><h4>General</h4><p>${sensi.general}</p></div>
            <div class="setting-item"><h4>Red Dot</h4><p>${sensi.redDot}</p></div>
            <div class="setting-item"><h4>2x Scope</h4><p>${sensi.scope2x}</p></div>
            <div class="setting-item"><h4>4x Scope</h4><p>${sensi.scope4x}</p></div>
            <div class="setting-item"><h4>Sniper Scope</h4><p>${sensi.sniper}</p></div>
            <div class="setting-item"><h4>Free Look</h4><p>${sensi.freeLook}</p></div>
          </div>
          <div class="setting-item" style="margin-top:10px;">
            <h4>Suggested DPI &amp; Fire Button</h4>
            <p>DPI: <strong>${sensi.dpi}</strong> • Fire Button Size: <strong>${sensi.fireBtn}</strong></p>
          </div>
        `;
        resultBox.classList.remove("hidden");

        document.getElementById("copyFreeSensiBtn")?.addEventListener("click", async () => {
          await copyToClipboard(summaryText);
          const b = document.getElementById("copyFreeSensiBtn");
          if (b) b.textContent = "Copied!";
        });
      }
    });
  }

  /* ---------------- Phone Settings Sub-View ---------------- */
  function initPhoneSettings() {
    const data = window.GSP_DATA;
    const androidTab = document.getElementById("tabAndroidSettings");
    const iosTab = document.getElementById("tabIosSettings");
    const listEl = document.getElementById("phoneSettingsContent");
    if (!data || !listEl) return;

    const renderOs = (os) => {
      window.GSP_STATE.currentOsTab = os;
      androidTab?.classList.toggle("active", os === "android");
      iosTab?.classList.toggle("active", os === "ios");

      const items = data.phoneSettingsGuide[os] || [];
      listEl.innerHTML = items
        .map(
          (item) => `
          <div class="setting-item">
            <h4>${escapeHtml(item.title)}</h4>
            <p>${escapeHtml(item.value)}</p>
          </div>
        `
        )
        .join("");
    };

    renderOs("android");
    androidTab?.addEventListener("click", () => renderOs("android"));
    iosTab?.addEventListener("click", () => renderOs("ios"));
  }

  /* ---------------- Paid Sensitivity Flow ---------------- */
  function initPaidSensi() {
    const data = window.GSP_DATA;
    if (!data) return;

    const stepPlatform = document.getElementById("paidStepPlatform");
    const stepDetails = document.getElementById("paidStepDetails");
    const stepPayment = document.getElementById("paidStepPayment");

    const androidBox = document.getElementById("paidAndroidFields");
    const iosBox = document.getElementById("paidIosFields");
    const pcBox = document.getElementById("paidPcFields");

    const androidBrandSel = document.getElementById("paidAndroidBrandSelect");
    const emulatorSel = document.getElementById("paidEmulatorSelect");
    const ramChipsWrap = document.getElementById("paidRamChips");
    const romChipsWrap = document.getElementById("paidRomChips");

    if (androidBrandSel) {
      const brands = Object.keys(data.phoneBrands).filter((b) => !b.startsWith("Apple"));
      androidBrandSel.innerHTML = brands.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join("");
    }
    if (emulatorSel) {
      emulatorSel.innerHTML = data.pcEmulators.map((e) => `<option value="${escapeHtml(e)}">${escapeHtml(e)}</option>`).join("");
    }

    const buildChips = (container, list, currentVal, onPick) => {
      if (!container) return;
      container.innerHTML = "";
      list.forEach((item) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "preset-chip" + (item === currentVal ? " selected" : "");
        chip.textContent = item;
        chip.addEventListener("click", () => {
          onPick(item);
          container.querySelectorAll(".preset-chip").forEach((c) => c.classList.remove("selected"));
          chip.classList.add("selected");
          updateOrderPreview();
        });
        container.appendChild(chip);
      });
    };

    buildChips(ramChipsWrap, data.presetRamOptions, window.GSP_STATE.selectedRam, (v) => {
      window.GSP_STATE.selectedRam = v;
    });
    buildChips(romChipsWrap, data.presetRomOptions, window.GSP_STATE.selectedRom, (v) => {
      window.GSP_STATE.selectedRom = v;
    });

    document.getElementById("openPaidSensiBtn")?.addEventListener("click", () => {
      if (!window.GSP_STATE.config.paidEnabled) return;
      stepPlatform?.classList.remove("hidden");
      stepDetails?.classList.add("hidden");
      stepPayment?.classList.add("hidden");
      window.showView("paidSensiView");
    });

    document.querySelectorAll(".platform-card[data-platform]").forEach((card) => {
      card.addEventListener("click", () => {
        const platform = card.getAttribute("data-platform");
        window.GSP_STATE.paidPlatform = platform;

        androidBox?.classList.toggle("hidden", platform !== "Android");
        iosBox?.classList.toggle("hidden", platform !== "iOS");
        pcBox?.classList.toggle("hidden", platform !== "PC");

        const titleEl = document.getElementById("paidDetailsTitle");
        if (titleEl) titleEl.textContent = `Step 2: ${platform} Configuration`;

        document.getElementById("paidDetailsError")?.classList.add("hidden");
        stepPlatform?.classList.add("hidden");
        stepDetails?.classList.remove("hidden");
        stepPayment?.classList.add("hidden");
        updateOrderPreview();
      });
    });

    document.getElementById("backToPlatformBtn")?.addEventListener("click", () => {
      stepDetails?.classList.add("hidden");
      stepPlatform?.classList.remove("hidden");
    });

    document.getElementById("paidToQrBtn")?.addEventListener("click", () => {
      const err = document.getElementById("paidDetailsError");
      const platform = window.GSP_STATE.paidPlatform;
      let deviceLabel = "";

      if (platform === "Android") {
        const m = (document.getElementById("paidAndroidModelInput")?.value || "").trim();
        const b = androidBrandSel?.value || "Android";
        if (!m) {
          if (err) {
            err.textContent = "Please enter your Android phone model name.";
            err.classList.remove("hidden");
          }
          return;
        }
        deviceLabel = `${b} - ${m}`;
      } else if (platform === "iOS") {
        const m = (document.getElementById("paidIosModelInput")?.value || "").trim();
        if (!m) {
          if (err) {
            err.textContent = "Please enter your iPhone / iPad model.";
            err.classList.remove("hidden");
          }
          return;
        }
        deviceLabel = m;
      } else {
        const emu = emulatorSel?.value || "PC Emulator";
        const specs = (document.getElementById("paidPcSpecsInput")?.value || "").trim();
        if (!specs) {
          if (err) {
            err.textContent = "Please enter your PC specs.";
            err.classList.remove("hidden");
          }
          return;
        }
        deviceLabel = `${emu} (${specs})`;
      }

      err?.classList.add("hidden");
      const amount = window.GSP_STATE.config.prices[platform] || 149;
      const amtEl = document.getElementById("paymentAmountDisplay");
      if (amtEl) amtEl.textContent = `₹${amount}`;

      stepDetails?.classList.add("hidden");
      stepPayment?.classList.remove("hidden");
      updateOrderPreview(deviceLabel, amount);
    });

    document.getElementById("backToDetailsBtn")?.addEventListener("click", () => {
      stepPayment?.classList.add("hidden");
      stepDetails?.classList.remove("hidden");
    });

    ["paymentUtrInput", "paymentPhoneInput", "paymentProofNoteInput"].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", () => updateOrderPreview());
    });

    document.getElementById("copyOrderOnlyBtn")?.addEventListener("click", async () => {
      const msg = buildOrderMessage();
      await copyToClipboard(msg);
      const b = document.getElementById("copyOrderOnlyBtn");
      if (b) b.textContent = "Copied!";
    });

    document.getElementById("sendViaInstagramBtn")?.addEventListener("click", () => {
      handlePaidSend("instagram");
    });
    document.getElementById("sendViaTelegramBtn")?.addEventListener("click", () => {
      handlePaidSend("telegram");
    });
  }

  function getCurrentDeviceSummary() {
    const platform = window.GSP_STATE.paidPlatform || "Android";
    if (platform === "Android") {
      const b = document.getElementById("paidAndroidBrandSelect")?.value || "Android";
      const m = (document.getElementById("paidAndroidModelInput")?.value || "").trim() || "Not Entered";
      return `${b} - ${m}`;
    }
    if (platform === "iOS") {
      return (document.getElementById("paidIosModelInput")?.value || "").trim() || "iPhone/iPad";
    }
    const emu = document.getElementById("paidEmulatorSelect")?.value || "PC Emulator";
    const specs = (document.getElementById("paidPcSpecsInput")?.value || "").trim() || "Not Entered";
    return `${emu} (${specs})`;
  }

  function buildOrderMessage() {
    const platform = window.GSP_STATE.paidPlatform || "Android";
    const amount = window.GSP_STATE.config.prices[platform] || 149;
    const device = getCurrentDeviceSummary();
    const ram = window.GSP_STATE.selectedRam;
    const rom = window.GSP_STATE.selectedRom;
    const utr = (document.getElementById("paymentUtrInput")?.value || "").trim() || "Pending";
    const phone = (document.getElementById("paymentPhoneInput")?.value || "").trim() || "Not Provided";
    const note = (document.getElementById("paymentProofNoteInput")?.value || "").trim() || "Screenshot ready to send";

    return (
      `👑 GSP ROLEX PAID SENSI ORDER\n` +
      `• Platform: ${platform}\n` +
      `• Device / Setup: ${device}\n` +
      `• RAM / ROM: ${ram} | ${rom}\n` +
      `• Amount: ₹${amount}\n` +
      `• UTR Number: ${utr}\n` +
      `• Mobile: ${phone}\n` +
      `• Proof Note: ${note}`
    );
  }

  function updateOrderPreview() {
    const pre = document.getElementById("orderMessagePreview");
    if (pre) pre.textContent = buildOrderMessage();
  }

  async function handlePaidSend(channel) {
    const utr = (document.getElementById("paymentUtrInput")?.value || "").trim();
    const err = document.getElementById("paymentFormError");
    if (!utr) {
      if (err) {
        err.textContent = "Please enter your UTR / transaction number before sending.";
        err.classList.remove("hidden");
      }
      return;
    }
    err?.classList.add("hidden");

    const msg = buildOrderMessage();
    recordOrder(channel, {
      platform: window.GSP_STATE.paidPlatform,
      device: getCurrentDeviceSummary(),
      ramRom: `${window.GSP_STATE.selectedRam} / ${window.GSP_STATE.selectedRom}`,
      utr
    });
    await copyAndRedirect(channel, msg, "paid");
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(ta);
    }
  }

  async function copyAndRedirect(channel, message, mode) {
    await copyToClipboard(message);
    const statusEl = document.getElementById("redirectStatusMsg");
    if (statusEl && mode === "paid") {
      statusEl.textContent = `Message copied! Redirecting to ${channel === "instagram" ? "Instagram" : "Telegram"}... Paste & send.`;
      statusEl.classList.remove("hidden");
    }

    const links = window.GSP_DATA?.links || {};
    const targetUrl = channel === "telegram" ? links.telegram : links.instagram;
    if (targetUrl) {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initThemes();
    initNavigation();
    applyConfigToUI();
    initAuth();
    initFreeSensi();
    initPhoneSettings();
    initPaidSensi();
  });
})();