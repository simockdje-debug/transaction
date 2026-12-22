(() => {
  "use strict";

  const WHATSAPP_NUMBER = "212663653180";
  const WHATSAPP_DISPLAY = "+212 6 63 65 31 80";
  const BRAND_DISPLAY = "ENOCK TRANSFERT";
  const THRESHOLD_CFA = 300000;
  const RATE_BELOW = 60.5;
  const RATE_ABOVE = 60;
  const THRESHOLD_MAD = THRESHOLD_CFA / RATE_ABOVE; // 5000 MAD
  const HISTORY_KEY = "enock_transactions_v1";

  const FLAGS = {
    ci: `<svg class="flag-svg" viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="12" height="24" x="0" fill="#F77F00"/>
      <rect width="12" height="24" x="12" fill="#FFFFFF"/>
      <rect width="12" height="24" x="24" fill="#009E60"/>
    </svg>`,
    ml: `<svg class="flag-svg" viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="12" height="24" x="0" fill="#14B53A"/>
      <rect width="12" height="24" x="12" fill="#FCD116"/>
      <rect width="12" height="24" x="24" fill="#CE1126"/>
    </svg>`,
    sn: `<svg class="flag-svg" viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="12" height="24" x="0" fill="#00853F"/>
      <rect width="12" height="24" x="12" fill="#FDEF42"/>
      <rect width="12" height="24" x="24" fill="#E31B23"/>
      <polygon points="18,7.5 19.3,11.2 23.2,11.2 20,13.5 21.2,17.2 18,14.9 14.8,17.2 16,13.5 12.8,11.2 16.7,11.2" fill="#00853F"/>
    </svg>`,
    bf: `<svg class="flag-svg" viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="36" height="12" y="0" fill="#EF2B2D"/>
      <rect width="36" height="12" y="12" fill="#009E49"/>
      <polygon points="18,6.8 19.2,10.5 23.1,10.5 19.9,12.8 21.1,16.5 18,14.2 14.9,16.5 16.1,12.8 12.9,10.5 16.8,10.5" fill="#FCD116"/>
    </svg>`,
    ma: `<svg class="flag-svg" viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="36" height="24" fill="#C1272D"/>
      <polygon points="18,6.2 19.4,10.4 23.8,10.4 20.2,13 21.6,17.2 18,14.6 14.4,17.2 15.8,13 12.2,10.4 16.6,10.4" fill="none" stroke="#006233" stroke-width="1.35" stroke-linejoin="round"/>
    </svg>`,
  };

  const CFA_COUNTRIES = [
    { code: "ci", name: "Côte d'Ivoire", currency: "FCFA", dial: "+225" },
    { code: "ml", name: "Mali", currency: "FCFA", dial: "+223" },
    { code: "sn", name: "Sénégal", currency: "FCFA", dial: "+221" },
    { code: "bf", name: "Burkina Faso", currency: "FCFA", dial: "+226" },
  ];

  const MOROCCO = { code: "ma", name: "Maroc", currency: "MAD", dial: "+212" };

  const BANKS = {
    CIH: "CIH Bank",
    BMCE: "BMCE (Bank of Africa)",
    Attijari: "Attijariwafa Bank",
  };

  const state = {
    selectedCfaCountry: "ci",
    direction: "cfa_to_mad", // "cfa_to_mad" | "mad_to_cfa"
    sendValue: 300000,
    receiveValue: 5000,
    appliedRate: RATE_ABOVE,
    mode: "cash", // "cash" | "bank"
    bank: "CIH",
    role: "sender", // "sender" | "receiver"
    lastEdited: "send",
  };

  // DOM References
  const el = {
    greetingText: document.getElementById("greetingText"),
    brandHome: document.getElementById("brandHome"),
    headerHelpBtn: document.getElementById("headerHelpBtn"),

    fromCountryBtn: document.getElementById("fromCountryBtn"),
    toCountryBtn: document.getElementById("toCountryBtn"),
    fromFlag: document.getElementById("fromFlag"),
    toFlag: document.getElementById("toFlag"),
    fromCountryName: document.getElementById("fromCountryName"),
    toCountryName: document.getElementById("toCountryName"),
    fromChevron: document.getElementById("fromChevron"),
    toChevron: document.getElementById("toChevron"),
    swapBtn: document.getElementById("swapBtn"),

    sendAmount: document.getElementById("sendAmount"),
    receiveAmount: document.getElementById("receiveAmount"),
    sendCurrency: document.getElementById("sendCurrency"),
    receiveCurrency: document.getElementById("receiveCurrency"),
    clearAmountBtn: document.getElementById("clearAmountBtn"),
    quickAmounts: document.getElementById("quickAmounts"),

    ratePill: document.getElementById("ratePill"),
    rateText: document.getElementById("rateText"),
    rateBadge: document.getElementById("rateBadge"),

    modeOptions: document.querySelectorAll(".mode-option"),
    bankPanel: document.getElementById("bankPanel"),
    bankBtns: document.querySelectorAll(".bank-btn"),
    roleOptions: document.querySelectorAll(".role-option"),

    continueBtn: document.getElementById("continueBtn"),
    directWhatsappBtn: document.getElementById("directWhatsappBtn"),

    hintAmount: document.getElementById("hintAmount"),
    hintReceive: document.getElementById("hintReceive"),
    copyNameBtn: document.getElementById("copyNameBtn"),
    copyPhoneBtn: document.getElementById("copyPhoneBtn"),

    navItems: document.querySelectorAll(".nav-item, .dnav-item"),
    views: {
      envoyer: document.getElementById("view-envoyer"),
      envois: document.getElementById("view-envois"),
      aide: document.getElementById("view-aide"),
    },

    historyList: document.getElementById("historyList"),
    historyBadge: document.getElementById("historyBadge"),
    desktopHistoryBadge: document.getElementById("desktopHistoryBadge"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
    helpCountryChips: document.getElementById("helpCountryChips"),

    snowLayer: document.getElementById("snowLayer"),
    infoSlotLeft: document.getElementById("infoSlotLeft"),
    infoSlotMobile: document.getElementById("infoSlotMobile"),

    countrySheet: document.getElementById("countrySheet"),
    countryList: document.getElementById("countryList"),
    closeCountrySheet: document.getElementById("closeCountrySheet"),

    confirmSheet: document.getElementById("confirmSheet"),
    closeConfirmSheet: document.getElementById("closeConfirmSheet"),
    recapRoute: document.getElementById("recapRoute"),
    recapSend: document.getElementById("recapSend"),
    recapReceive: document.getElementById("recapReceive"),
    recapRate: document.getElementById("recapRate"),
    recapMode: document.getElementById("recapMode"),
    recapRole: document.getElementById("recapRole"),
    beneficiaryInput: document.getElementById("beneficiaryInput"),
    ribWrap: document.getElementById("ribWrap"),
    ribLabel: document.getElementById("ribLabel"),
    ribInput: document.getElementById("ribInput"),
    sendWhatsappFinalBtn: document.getElementById("sendWhatsappFinalBtn"),

    toast: document.getElementById("toast"),
  };

  let toastTimer = null;

  // ---------- Helpers ----------
  function getCountryByCode(code) {
    return CFA_COUNTRIES.find((c) => c.code === code) || CFA_COUNTRIES[0];
  }

  function getRateForCfa(cfa) {
    return cfa < THRESHOLD_CFA ? RATE_BELOW : RATE_ABOVE;
  }

  function getRateForMad(mad) {
    return mad >= THRESHOLD_MAD ? RATE_ABOVE : RATE_BELOW;
  }

  function cfaToMad(cfa) {
    if (!cfa || cfa <= 0) return { mad: 0, rate: RATE_BELOW };
    const rate = getRateForCfa(cfa);
    return { mad: roundTwo(cfa / rate), rate };
  }

  function madToCfa(mad) {
    if (!mad || mad <= 0) return { cfa: 0, rate: RATE_BELOW };
    const rate = getRateForMad(mad);
    return { cfa: Math.round(mad * rate), rate };
  }

  function roundTwo(num) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  function parseNumericInput(raw) {
    if (typeof raw !== "string") return 0;
    // Allow spaces, French comma, dots
    let cleaned = raw.replace(/\s|\u00a0|\u202f/g, "").replace(",", ".");
    // Keep only digits and first dot
    cleaned = cleaned.replace(/[^\d.]/g, "");
    const parts = cleaned.split(".");
    if (parts.length > 2) {
      cleaned = parts[0] + "." + parts.slice(1).join("");
    }
    const val = parseFloat(cleaned);
    return Number.isFinite(val) && val >= 0 ? val : 0;
  }

  function formatNumber(num, maxDecimals = 2) {
    if (!Number.isFinite(num) || num === 0) return "0";
    const isInt = Math.abs(num - Math.round(num)) < 1e-9;
    const fixed = isInt
      ? String(Math.round(num))
      : num.toFixed(maxDecimals).replace(/\.?0+$/, "");
    const [intPart, decPart] = fixed.split(".");
    const spacedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return decPart ? `${spacedInt},${decPart}` : spacedInt;
  }

  function formatRate(rate) {
    return rate === RATE_BELOW ? "60,5" : "60";
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove("show");
    }, 2400);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch {
        showToast("Impossible de copier automatiquement");
      }
      document.body.removeChild(textarea);
    }
  }

  function getRouteInfo() {
    const cfaCountry = getCountryByCode(state.selectedCfaCountry);
    if (state.direction === "cfa_to_mad") {
      return { from: cfaCountry, to: MOROCCO };
    }
    return { from: MOROCCO, to: cfaCountry };
  }

  function getReceptionLabel() {
    if (state.mode === "cash") return "Cash (Espèces)";
    return `Compte bancaire — ${BANKS[state.bank] || state.bank}`;
  }

  function buildWhatsappUrl({ includeDetails = true, beneficiary = "", rib = "" } = {}) {
    if (!includeDetails || state.sendValue <= 0) {
      return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("je veux faire une transaction")}`;
    }

    const { from, to } = getRouteInfo();
    const roleLabel =
      state.role === "sender"
        ? "J'envoie de l'argent"
        : "Je reçois de l'argent (je remplis pour l'expéditeur)";

    const lines = [
      "Bonjour Enock, je veux faire une transaction.",
      "",
      `• Trajet : ${from.name} → ${to.name}`,
      `• Montant envoyé : ${formatNumber(state.sendValue, from.currency === "MAD" ? 2 : 0)} ${from.currency}`,
      `• Montant à recevoir : ${formatNumber(state.receiveValue, to.currency === "MAD" ? 2 : 0)} ${to.currency}`,
      `• Taux appliqué : ${state.direction === "cfa_to_mad" ? "÷" : "×"} ${formatRate(state.appliedRate)}`,
      `• Réception : ${getReceptionLabel()}`,
      `• Rôle : ${roleLabel}`,
    ];

    if (beneficiary.trim()) {
      lines.push(`• Bénéficiaire : ${beneficiary.trim()}`);
    }
    if (state.mode === "bank" && rib.trim()) {
      lines.push(`• RIB / Compte : ${rib.trim()}`);
    }

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  // ---------- Render Functions ----------
  function setGreeting() {
    const hour = new Date().getHours();
    el.greetingText.textContent = hour >= 5 && hour < 18 ? "Bonjour" : "Bonsoir";
  }

  function renderCorridor() {
    const { from, to } = getRouteInfo();
    el.fromFlag.innerHTML = FLAGS[from.code];
    el.toFlag.innerHTML = FLAGS[to.code];
    el.fromCountryName.textContent = from.name;
    el.toCountryName.textContent = to.name;
    el.sendCurrency.textContent = from.currency;
    el.receiveCurrency.textContent = to.currency;

    // Show chevron only on the selectable CFA country side
    if (state.direction === "cfa_to_mad") {
      el.fromChevron.classList.remove("hidden");
      el.toChevron.classList.add("hidden");
      el.fromCountryBtn.setAttribute("aria-label", `Choisir le pays d'envoi (${from.name})`);
      el.toCountryBtn.setAttribute("aria-label", "Maroc");
      el.quickAmounts.classList.remove("hidden");
    } else {
      el.fromChevron.classList.add("hidden");
      el.toChevron.classList.remove("hidden");
      el.fromCountryBtn.setAttribute("aria-label", "Maroc");
      el.toCountryBtn.setAttribute("aria-label", `Choisir le pays de réception (${to.name})`);
      el.quickAmounts.classList.add("hidden");
    }
  }

  function updateRateDisplay() {
    const isBestRate = state.appliedRate === RATE_ABOVE;
    const op = state.direction === "cfa_to_mad" ? "÷" : "×";

    el.ratePill.classList.toggle("standard", !isBestRate);
    if (isBestRate) {
      el.rateText.innerHTML = `Taux appliqué : <strong>${op} 60</strong> (≥ 300 000 FCFA)`;
      el.rateBadge.textContent = "Meilleur taux";
    } else {
      el.rateText.innerHTML = `Taux appliqué : <strong>${op} 60,5</strong> (< 300 000 FCFA)`;
      el.rateBadge.textContent = "Dès 300k → 60";
    }
  }

  function updateQuickChips() {
    const cfaValue = state.direction === "cfa_to_mad" ? state.sendValue : state.receiveValue;
    el.quickAmounts.querySelectorAll(".chip-btn").forEach((btn) => {
      const target = Number(btn.dataset.cfa);
      btn.classList.toggle("active", Math.abs(cfaValue - target) < 0.01);
    });
  }

  function updateDepositHintAndWaLink() {
    const { from, to } = getRouteInfo();
    const sendStr = `${formatNumber(state.sendValue, from.currency === "MAD" ? 2 : 0)} ${from.currency}`;
    const receiveStr = `${formatNumber(state.receiveValue, to.currency === "MAD" ? 2 : 0)} ${to.currency}`;
    el.hintAmount.textContent = sendStr;
    el.hintReceive.textContent = receiveStr;

    el.directWhatsappBtn.href = buildWhatsappUrl({ includeDetails: true });
  }

  function recalculateFromSend(updateInput = true) {
    if (state.direction === "cfa_to_mad") {
      const { mad, rate } = cfaToMad(state.sendValue);
      state.receiveValue = mad;
      state.appliedRate = rate;
      if (updateInput) el.sendAmount.value = state.sendValue ? formatNumber(state.sendValue, 0) : "";
      el.receiveAmount.value = state.receiveValue ? formatNumber(state.receiveValue, 2) : "";
    } else {
      const { cfa, rate } = madToCfa(state.sendValue);
      state.receiveValue = cfa;
      state.appliedRate = rate;
      if (updateInput) el.sendAmount.value = state.sendValue ? formatNumber(state.sendValue, 2) : "";
      el.receiveAmount.value = state.receiveValue ? formatNumber(state.receiveValue, 0) : "";
    }
    updateRateDisplay();
    updateQuickChips();
    updateDepositHintAndWaLink();
  }

  function recalculateFromReceive(updateInput = true) {
    if (state.direction === "cfa_to_mad") {
      const { cfa, rate } = madToCfa(state.receiveValue);
      state.sendValue = cfa;
      state.appliedRate = rate;
      el.sendAmount.value = state.sendValue ? formatNumber(state.sendValue, 0) : "";
      if (updateInput) el.receiveAmount.value = state.receiveValue ? formatNumber(state.receiveValue, 2) : "";
    } else {
      const { mad, rate } = cfaToMad(state.receiveValue);
      state.sendValue = mad;
      state.appliedRate = rate;
      el.sendAmount.value = state.sendValue ? formatNumber(state.sendValue, 2) : "";
      if (updateInput) el.receiveAmount.value = state.receiveValue ? formatNumber(state.receiveValue, 0) : "";
    }
    updateRateDisplay();
    updateQuickChips();
    updateDepositHintAndWaLink();
  }

  function renderCountrySheetList() {
    el.countryList.innerHTML = CFA_COUNTRIES.map((country) => {
      const active = country.code === state.selectedCfaCountry;
      return `
        <button type="button" class="country-list-item ${active ? "active" : ""}" data-code="${country.code}" role="option" aria-selected="${active}">
          <span class="country-list-left">
            ${FLAGS[country.code]}
            <span>
              <strong>${country.name}</strong>
              <small>${country.currency} · Indicatif ${country.dial}</small>
            </span>
          </span>
          <span class="check-dot" aria-hidden="true">${active ? "✓" : ""}</span>
        </button>
      `;
    }).join("");

    el.countryList.querySelectorAll(".country-list-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedCfaCountry = btn.dataset.code;
        renderCorridor();
        updateDepositHintAndWaLink();
        closeSheet(el.countrySheet);
        showToast(`Pays sélectionné : ${getCountryByCode(state.selectedCfaCountry).name}`);
      });
    });
  }

  function renderHelpCountries() {
    el.helpCountryChips.innerHTML = CFA_COUNTRIES.map(
      (c) => `<span class="country-chip">${FLAGS[c.code]}<span>${c.name}</span></span>`
    ).join("");
  }

  // ---------- History (localStorage) ----------
  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveHistory(items) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 30)));
    } catch {
      // Ignore storage quota errors
    }
  }

  function addTransactionToHistory(entry) {
    const items = loadHistory();
    items.unshift(entry);
    saveHistory(items);
    renderHistory();
  }

  function renderHistory() {
    const items = loadHistory();
    if (items.length > 0) {
      el.historyBadge.textContent = String(items.length);
      el.historyBadge.classList.remove("hidden");
      if (el.desktopHistoryBadge) {
        el.desktopHistoryBadge.textContent = String(items.length);
        el.desktopHistoryBadge.classList.remove("hidden");
      }
      el.clearHistoryBtn.classList.remove("hidden");
    } else {
      el.historyBadge.classList.add("hidden");
      if (el.desktopHistoryBadge) {
        el.desktopHistoryBadge.classList.add("hidden");
      }
      el.clearHistoryBtn.classList.add("hidden");
    }

    if (items.length === 0) {
      el.historyList.innerHTML = `
        <div class="empty-state">
          <strong>Aucun envoi enregistré</strong>
          <p>Vos simulations envoyées sur WhatsApp apparaîtront ici pour un accès rapide.</p>
          <button type="button" class="cta-gold-btn" id="emptyGoSendBtn">Faire un calcul</button>
        </div>
      `;
      const btn = document.getElementById("emptyGoSendBtn");
      if (btn) btn.addEventListener("click", () => switchTab("envoyer"));
      return;
    }

    el.historyList.innerHTML = items
      .map((item) => {
        const d = new Date(item.createdAt);
        const dateStr = d.toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        });
        return `
          <article class="history-card">
            <div class="history-top">
              <span class="history-route">${escapeHtml(item.route)}</span>
              <span class="history-date">${escapeHtml(dateStr)}</span>
            </div>
            <div class="history-amounts">
              <span class="history-send">${escapeHtml(item.sendText)}</span>
              <span class="history-receive">${escapeHtml(item.receiveText)}</span>
            </div>
            <div class="history-meta">
              <span>${escapeHtml(item.modeLabel)} · Taux ${escapeHtml(item.rateLabel)}</span>
              <a href="${escapeAttr(item.waUrl)}" target="_blank" rel="noopener noreferrer" class="history-reopen">WhatsApp ↗</a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return String(str).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // ---------- Navigation & Sheets ----------
  function switchTab(tabName) {
    if (!el.views[tabName]) return;
    Object.entries(el.views).forEach(([name, section]) => {
      section.classList.toggle("active", name === tabName);
    });
    el.navItems.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle("active", isActive);
      if (isActive) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openSheet(overlay) {
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeSheet(overlay) {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function openConfirmSheet() {
    if (state.sendValue <= 0) {
      showToast("Veuillez saisir un montant valide");
      el.sendAmount.focus();
      return;
    }

    const { from, to } = getRouteInfo();
    el.recapRoute.textContent = `${from.name} → ${to.name}`;
    el.recapSend.textContent = `${formatNumber(state.sendValue, from.currency === "MAD" ? 2 : 0)} ${from.currency}`;
    el.recapReceive.textContent = `${formatNumber(state.receiveValue, to.currency === "MAD" ? 2 : 0)} ${to.currency}`;
    el.recapRate.textContent = `${state.direction === "cfa_to_mad" ? "÷" : "×"} ${formatRate(state.appliedRate)}`;
    el.recapMode.textContent = getReceptionLabel();
    el.recapRole.textContent =
      state.role === "sender"
        ? "J'envoie de l'argent"
        : "Je reçois de l'argent";

    if (state.mode === "bank") {
      el.ribWrap.hidden = false;
      el.ribLabel.textContent = `RIB / N° de compte ${state.bank} (facultatif)`;
    } else {
      el.ribWrap.hidden = true;
    }

    openSheet(el.confirmSheet);
  }

  // ---------- Event Listeners ----------
  function bindEvents() {
    // Nav tabs
    el.navItems.forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    el.headerHelpBtn.addEventListener("click", () => switchTab("aide"));
    el.brandHome.addEventListener("click", (e) => {
      e.preventDefault();
      switchTab("envoyer");
    });

    // Country selectors
    el.fromCountryBtn.addEventListener("click", () => {
      if (state.direction === "cfa_to_mad") {
        renderCountrySheetList();
        openSheet(el.countrySheet);
      } else {
        showToast("Cliquez sur le pays de destination pour le changer");
      }
    });

    el.toCountryBtn.addEventListener("click", () => {
      if (state.direction === "mad_to_cfa") {
        renderCountrySheetList();
        openSheet(el.countrySheet);
      } else {
        showToast("Cliquez sur le pays de départ pour le changer");
      }
    });

    // Swap direction
    el.swapBtn.addEventListener("click", () => {
      el.swapBtn.classList.add("rotating");
      setTimeout(() => el.swapBtn.classList.remove("rotating"), 350);

      state.direction = state.direction === "cfa_to_mad" ? "mad_to_cfa" : "cfa_to_mad";
      // Keep the CFA amount intuitive on swap
      const oldSend = state.sendValue;
      const oldReceive = state.receiveValue;
      state.sendValue = oldReceive;
      state.receiveValue = oldSend;

      renderCorridor();
      recalculateFromSend(true);
    });

    // Amount inputs
    el.sendAmount.addEventListener("input", () => {
      state.lastEdited = "send";
      state.sendValue = parseNumericInput(el.sendAmount.value);
      recalculateFromSend(false);
    });

    el.sendAmount.addEventListener("blur", () => {
      if (state.sendValue > 0) {
        const decimals = state.direction === "cfa_to_mad" ? 0 : 2;
        el.sendAmount.value = formatNumber(state.sendValue, decimals);
      } else {
        el.sendAmount.value = "";
      }
    });

    el.receiveAmount.addEventListener("input", () => {
      state.lastEdited = "receive";
      state.receiveValue = parseNumericInput(el.receiveAmount.value);
      recalculateFromReceive(false);
    });

    el.receiveAmount.addEventListener("blur", () => {
      if (state.receiveValue > 0) {
        const decimals = state.direction === "cfa_to_mad" ? 2 : 0;
        el.receiveAmount.value = formatNumber(state.receiveValue, decimals);
      } else {
        el.receiveAmount.value = "";
      }
    });

    el.clearAmountBtn.addEventListener("click", () => {
      state.sendValue = 0;
      state.receiveValue = 0;
      el.sendAmount.value = "";
      el.receiveAmount.value = "";
      recalculateFromSend(false);
      el.sendAmount.focus();
    });

    // Quick CFA chips
    el.quickAmounts.querySelectorAll(".chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sendValue = Number(btn.dataset.cfa);
        state.lastEdited = "send";
        recalculateFromSend(true);
      });
    });

    // Reception mode toggle (Cash / Bank)
    el.modeOptions.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.mode;
        state.mode = mode;
        el.modeOptions.forEach((b) => {
          const active = b.dataset.mode === mode;
          b.classList.toggle("active", active);
          b.setAttribute("aria-checked", String(active));
        });
        const isBank = mode === "bank";
        el.bankPanel.classList.toggle("open", isBank);
        el.bankPanel.setAttribute("aria-hidden", String(!isBank));
        updateDepositHintAndWaLink();
      });
    });

    // Bank selector (CIH, BMCE, Attijari only)
    el.bankBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bank = btn.dataset.bank;
        el.bankBtns.forEach((b) => {
          const active = b.dataset.bank === state.bank;
          b.classList.toggle("active", active);
          b.setAttribute("aria-checked", String(active));
        });
        updateDepositHintAndWaLink();
      });
    });

    // Role radio buttons
    el.roleOptions.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.role = btn.dataset.role;
        el.roleOptions.forEach((b) => {
          const active = b.dataset.role === state.role;
          b.classList.toggle("active", active);
          b.setAttribute("aria-checked", String(active));
        });
        updateDepositHintAndWaLink();
      });
    });

    // Primary continue button -> opens recap sheet
    el.continueBtn.addEventListener("click", openConfirmSheet);

    // Final WhatsApp redirect button in recap sheet
    el.sendWhatsappFinalBtn.addEventListener("click", () => {
      const beneficiary = el.beneficiaryInput.value || "";
      const rib = el.ribInput.value || "";
      const waUrl = buildWhatsappUrl({ includeDetails: true, beneficiary, rib });

      const { from, to } = getRouteInfo();
      addTransactionToHistory({
        createdAt: new Date().toISOString(),
        route: `${from.name} → ${to.name}`,
        sendText: `${formatNumber(state.sendValue, from.currency === "MAD" ? 2 : 0)} ${from.currency}`,
        receiveText: `${formatNumber(state.receiveValue, to.currency === "MAD" ? 2 : 0)} ${to.currency}`,
        rateLabel: `${state.direction === "cfa_to_mad" ? "÷" : "×"} ${formatRate(state.appliedRate)}`,
        modeLabel: state.mode === "cash" ? "Cash" : state.bank,
        waUrl,
      });

      closeSheet(el.confirmSheet);
      window.open(waUrl, "_blank", "noopener,noreferrer");
      showToast("Redirection vers WhatsApp Enock...");
    });

    // Copy buttons
    el.copyNameBtn.addEventListener("click", () => {
      copyText(BRAND_DISPLAY, "Nom copié : " + BRAND_DISPLAY);
    });
    el.copyPhoneBtn.addEventListener("click", () => {
      copyText("+" + WHATSAPP_NUMBER, "Numéro copié : " + WHATSAPP_DISPLAY);
    });

    // Clear history
    el.clearHistoryBtn.addEventListener("click", () => {
      saveHistory([]);
      renderHistory();
      showToast("Historique effacé");
    });

    // Close modals
    el.closeCountrySheet.addEventListener("click", () => closeSheet(el.countrySheet));
    el.closeConfirmSheet.addEventListener("click", () => closeSheet(el.confirmSheet));
    [el.countrySheet, el.confirmSheet].forEach((overlay) => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeSheet(overlay);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeSheet(el.countrySheet);
        closeSheet(el.confirmSheet);
      }
    });
  }

  // ---------- Falling Snow & Responsive Info Placement ----------
  function initSnow() {
    if (!el.snowLayer) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const count = window.innerWidth >= 960 ? 28 : 16;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      const size = (Math.random() * 4 + 2.5).toFixed(1);
      const left = (Math.random() * 100).toFixed(2);
      const duration = (Math.random() * 8 + 7).toFixed(2);
      const delay = (Math.random() * -14).toFixed(2);
      const drift = (Math.random() * 34 - 17).toFixed(1);
      const opacity = (Math.random() * 0.55 + 0.3).toFixed(2);
      flake.style.width = `${size}px`;
      flake.style.height = `${size}px`;
      flake.style.left = `${left}%`;
      flake.style.opacity = opacity;
      flake.style.animationDuration = `${duration}s`;
      flake.style.animationDelay = `${delay}s`;
      flake.style.setProperty("--drift", `${drift}px`);
      frag.appendChild(flake);
    }
    el.snowLayer.appendChild(frag);
  }

  function syncInfoSlotPlacement() {
    if (!el.infoSlotLeft || !el.infoSlotMobile) return;
    const isDesktop = window.innerWidth >= 960;
    const dashedCard = document.querySelector(".info-dashed-card");
    const trustList = document.querySelector(".trust-list");
    if (!dashedCard || !trustList) return;
    const target = isDesktop ? el.infoSlotLeft : el.infoSlotMobile;
    if (dashedCard.parentElement !== target) {
      target.appendChild(dashedCard);
      target.appendChild(trustList);
    }
  }

  // ---------- Init ----------
  function init() {
    setGreeting();
    renderCorridor();
    recalculateFromSend(true);
    renderHelpCountries();
    renderHistory();
    syncInfoSlotPlacement();
    initSnow();
    bindEvents();
    window.addEventListener("resize", syncInfoSlotPlacement);
  }

  init();
})();
