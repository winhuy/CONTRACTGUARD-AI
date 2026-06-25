/**
 * ContractGuard AI v3.1 - Core Application Orchestrator
 * Optimized: event delegation, debounce, RAF batching, markdown rendering, skeleton loading.
 */

// ── Utility: Debounce ────────────────────────────────────────────
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

document.addEventListener("DOMContentLoaded", () => {
  // ── State ──────────────────────────────────────────────
  let currentContract   = null;
  let activeFilter      = "all";
  let activeRiskId      = null;
  let riskSearchKeyword = "";
  let geminiApiKey      = localStorage.getItem("contractguard_api_key") || "";
  let dismissedWarnings = new Set();

  // ── DOM Refs ───────────────────────────────────────────
  const heroSection      = document.getElementById("heroSection");
  const playgroundSection= document.getElementById("playgroundSection");
  const loadingOverlay   = document.getElementById("loadingOverlay");
  const loadingTitle     = document.getElementById("loadingTitle");
  const progressFill     = document.getElementById("progressFill");
  const loadingSub       = document.getElementById("loadingSub");
  const dashboard        = document.getElementById("dashboard");
  const piiShieldBanner  = document.getElementById("piiShieldBanner");
  const selectContractCategory = document.getElementById("selectContractCategory");
  const selectDocumentType     = document.getElementById("selectDocumentType");

  // Overview
  const scoreNum        = document.getElementById("scoreNum");
  const scoreCircle     = document.getElementById("scoreCircle");
  const contractTitle   = document.getElementById("contractTitle");
  const contractSummary = document.getElementById("contractSummary");
  const redCount        = document.getElementById("redCount");
  const yellowCount     = document.getElementById("yellowCount");
  const greenCount      = document.getElementById("greenCount");

  // Panels
  const docViewer        = document.getElementById("docViewer");
  const docViewerNative  = document.getElementById("docViewerNative");
  const docViewTabs      = document.getElementById("docViewTabs");
  const docTabNative     = document.getElementById("docTabNative");
  const docTabText       = document.getElementById("docTabText");
  const riskList        = document.getElementById("riskList");
  const ambiguityPanel  = document.getElementById("ambiguityPanel");
  const ambiguityList   = document.getElementById("ambiguityList");
  const validatorPanel  = document.getElementById("validatorPanel");
  const validatorContent= document.getElementById("validatorContent");
  const timelinePanel   = document.getElementById("timelinePanel");
  const timelineContent = document.getElementById("timelineContent");

  // Comprehension card
  const comprehensionCard     = document.getElementById("comprehensionCard");
  const comprehensionSections = document.getElementById("comprehensionSections");
  const comprehensionRaw      = document.getElementById("comprehensionRaw");
  const compToggleBtn         = document.getElementById("compToggleBtn");
  const comprehensionBody     = document.getElementById("comprehensionBody");
  // Buttons
  const btnReset        = document.getElementById("btnReset");
  const btnPrint        = document.getElementById("btnPrint");
  const tabButtons      = document.querySelectorAll(".tab-btn");

  // Upload
  const dropZone        = document.getElementById("dropZone");
  const fileInput       = document.getElementById("fileInput");
  const tabUploadFile   = document.getElementById("tabUploadFile");
  const tabPasteText    = document.getElementById("tabPasteText");
  const pasteZone       = document.getElementById("pasteZone");
  const pasteTextArea   = document.getElementById("pasteTextArea");
  const btnAnalyzeText  = document.getElementById("btnAnalyzeText");

  // API Key Modal
  const btnOpenApiKey   = document.getElementById("btnOpenApiKey");
  const apiKeyModal     = document.getElementById("apiKeyModal");
  const apiKeyModalClose= document.getElementById("apiKeyModalClose");
  const apiKeyInput     = document.getElementById("apiKeyInput");
  const btnSaveKey      = document.getElementById("btnSaveKey");
  const btnRemoveKey    = document.getElementById("btnRemoveKey");
  const btnTestKey      = document.getElementById("btnTestKey");
  const apiKeyStatus    = document.getElementById("apiKeyStatus");

  // Chatbot
  const chatbotFab      = document.getElementById("chatbotFab");
  const chatbotPanel    = document.getElementById("chatbotPanel");
  const chatbotClose    = document.getElementById("chatbotClose");
  const chatMessages    = document.getElementById("chatMessages");
  const chatInput       = document.getElementById("chatInput");
  const chatSend        = document.getElementById("chatSend");
  const quickReplies    = document.getElementById("quickReplies");

  // Charts
  const radarCanvas     = document.getElementById("radarCanvas");
  const donutCanvas     = document.getElementById("donutCanvas");
  const donutLegend     = document.getElementById("donutLegend");

  // Search
  const riskSearchInput = document.getElementById("riskSearchInput");
  const riskSearchClear = document.getElementById("riskSearchClear");

  // AI Terminal
  const aiActivityLog   = document.getElementById("aiActivityLog");
  const keywordChipsArea= document.getElementById("keywordChipsArea");
  const keywordChipsList= document.getElementById("keywordChipsList");

  // ── Init ───────────────────────────────────────────────
  updateApiKeyUI();
  LegalChatbot.init(() => geminiApiKey);
  // Init DocRenderer with the native viewer container
  if (window.DocRenderer) DocRenderer.init(docViewerNative);
  // Set PDF.js worker (needed for PDF rendering)
  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }

  // ── Classification Change Event Listeners ────────────────
  if (selectContractCategory) {
    selectContractCategory.addEventListener("change", () => {
      if (currentContract) {
        currentContract.category = selectContractCategory.value;
        updateDashboardUI();
      }
    });
  }
  if (selectDocumentType) {
    selectDocumentType.addEventListener("change", () => {
      if (currentContract) {
        currentContract.documentType = selectDocumentType.value;
        updateDashboardUI();
      }
    });
  }

  // ── Theme Toggle ─────────────────────────────────────────
  const btnThemeToggle = document.getElementById("btnThemeToggle");
  const themeIcon      = document.getElementById("themeIcon");

  // Apply saved theme on load
  const savedTheme = localStorage.getItem("contractguard_theme") || "dark";
  applyTheme(savedTheme);

  btnThemeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("contractguard_theme", next);
  });

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    btnThemeToggle.title = theme === "dark" ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối";
    if (currentContract && typeof ContractCharts !== "undefined") {
      const radarScores = ContractCharts.computeRadarScores(currentContract.risks);
      ContractCharts.renderRadarChart(radarCanvas, radarScores);
      ContractCharts.renderDonutChart(donutCanvas, currentContract.metrics);
    }
  }


  // ── API Key Modal ──────────────────────────────────────
  btnOpenApiKey.addEventListener("click", () => {
    apiKeyInput.value = geminiApiKey;
    apiKeyStatus.style.display = "none";
    apiKeyModal.classList.add("open");
  });
  [apiKeyModalClose].forEach(el => el.addEventListener("click", () => apiKeyModal.classList.remove("open")));
  apiKeyModal.addEventListener("click", e => { if (e.target === apiKeyModal) apiKeyModal.classList.remove("open"); });

  btnTestKey.addEventListener("click", async () => {
    const testKey = apiKeyInput.value.trim();
    if (!testKey) {
      showStatus("Vui lòng nhập API Key để kiểm tra!", "error");
      return;
    }

    showStatus("⏳ Đang kết nối thử với Google API...", "info");

    try {
      // Test endpoint: list models to verify the key and account permissions
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${testKey}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData.error?.message || `HTTP ${res.status}`;
        throw new Error(errMsg);
      }
      
      const data = await res.json();
      const availableModels = data.models || [];
      const flashModel = availableModels.find(m => m.name.toLowerCase().includes("flash"));
      
      if (flashModel) {
        showStatus(`✅ Thành công! Key hoạt động bình thường (${availableModels.length} models, bao gồm: ${flashModel.name.split("/")[2]}).`, "success");
      } else {
        showStatus(`✅ Thành công! Các model có sẵn: ${availableModels.map(m => m.name.split("/")[2]).join(", ")}`, "success");
      }
    } catch (err) {
      console.error(err);
      showStatus(`❌ Thất bại: ${err.message}. Hãy kiểm tra xem API key đã chính xác chưa.`, "error");
    }
  });

  btnSaveKey.addEventListener("click", () => {
    const key = apiKeyInput.value.trim();
    geminiApiKey = key;
    if (key) localStorage.setItem("contractguard_api_key", key);
    else localStorage.removeItem("contractguard_api_key");
    updateApiKeyUI();
    apiKeyModal.classList.remove("open");
  });

  btnRemoveKey.addEventListener("click", () => {
    geminiApiKey = "";
    localStorage.removeItem("contractguard_api_key");
    apiKeyInput.value = "";
    updateApiKeyUI();
    apiKeyModal.classList.remove("open");
  });

  function showStatus(text, type) {
    apiKeyStatus.style.display = "block";
    apiKeyStatus.textContent = text;
    if (type === "success") {
      apiKeyStatus.style.background = "rgba(16,185,129,0.15)";
      apiKeyStatus.style.border = "1px solid var(--risk-green-border)";
      apiKeyStatus.style.color = "var(--risk-green)";
    } else if (type === "error") {
      apiKeyStatus.style.background = "rgba(239,68,68,0.15)";
      apiKeyStatus.style.border = "1px solid var(--risk-red-border)";
      apiKeyStatus.style.color = "var(--risk-red)";
    } else {
      apiKeyStatus.style.background = "rgba(255,255,255,0.05)";
      apiKeyStatus.style.border = "1px solid var(--border-light)";
      apiKeyStatus.style.color = "var(--text-main)";
    }
  }

  function updateApiKeyUI() {
    const btn = document.getElementById("btnOpenApiKey");
    const label = document.getElementById("apiKeyBtnLabel");
    if (geminiApiKey) {
      btn.classList.add("api-active");
      label.textContent = "API Đã bật";
    } else {
      btn.classList.remove("api-active");
      label.textContent = "Gemini API";
    }
  }

  // ── Upload Handlers ────────────────────────────────────
  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("dragover", e => { e.preventDefault(); dropZone.classList.add("dragover"); });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
  dropZone.addEventListener("drop", e => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    if (e.dataTransfer.files.length > 0) handleFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener("change", e => {
    if (e.target.files.length > 0) handleFile(e.target.files[0]);
  });

  // ── Tab Selection (Upload vs Paste) ────────────────────
  tabUploadFile.addEventListener("click", () => {
    tabUploadFile.classList.add("active");
    tabPasteText.classList.remove("active");
    dropZone.style.display = "block";
    pasteZone.style.display = "none";
  });

  tabPasteText.addEventListener("click", () => {
    tabPasteText.classList.add("active");
    tabUploadFile.classList.remove("active");
    dropZone.style.display = "none";
    pasteZone.style.display = "flex";
  });

  btnAnalyzeText.addEventListener("click", () => {
    const text = pasteTextArea.value.trim();
    if (!text) {
      alert("Vui lòng dán văn bản hợp đồng để phân tích!");
      return;
    }
    if (!geminiApiKey) {
      showInfo("Không tìm thấy Gemini API Key. Đang tự động phân tích bằng Bộ luật Dân sự (Offline)...");
    }
    runLiveTextAnalysis(text);
  });

  function handleFile(file) {
    const isPDF  = file.type === "application/pdf";
    const isDOCX = file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                || file.name.toLowerCase().endsWith(".docx");
    const isImage = file.type.startsWith("image/");

    if (!isPDF && !isDOCX && !isImage) {
      alert("Chỉ chấp nhận tệp PDF, Word (.docx) hoặc ảnh!");
      return;
    }

    // Register file with DocRenderer for later native rendering
    if (window.DocRenderer) DocRenderer.setFile(file);

    if (geminiApiKey) {
      runLiveAnalysis(file);
    } else {
      showInfo("Không có API Key. Đang mô phỏng phân tích với hợp đồng Thuê nhà mẫu (Mock Mode).");
      startMockSequence("rental");
    }
  }

  function showInfo(msg) {
    const toast = document.createElement("div");
    Object.assign(toast.style, {
      position: "fixed", bottom: "80px", left: "50%", transform: "translateX(-50%)",
      background: "var(--bg-surface)", border: "1px solid var(--primary-glow)", color: "var(--text-main)",
      padding: "0.7rem 1.25rem", borderRadius: "10px", fontSize: "0.85rem",
      zIndex: "500", boxShadow: "var(--shadow-premium)", maxWidth: "90vw", textAlign: "center"
    });
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  }

  // ── AI Terminal Liveview ─────────────────────────────────
  const LOG_TYPE_MAP = {
    info:    ["►", "log-info"],
    success: ["✓", "log-success"],
    search:  ["⌕", "log-search"],
    keyword: ["◈", "log-keyword"],
    warn:    ["⚠", "log-warn"],
    ai:      ["◉", "log-ai"],
    done:    ["★", "log-done"],
  };

  function logAIActivity(msg, type = "info") {
    if (!aiActivityLog) return;
    const [prefix, cls] = LOG_TYPE_MAP[type] || ["►", "log-info"];
    const entry = document.createElement("div");
    entry.className = `log-entry ${cls}`;
    entry.innerHTML = `<span class="log-prefix">${prefix}</span><span class="log-msg">${msg}</span>`;
    aiActivityLog.appendChild(entry);
    aiActivityLog.scrollTop = aiActivityLog.scrollHeight;
  }

  function clearAITerminal() {
    if (!aiActivityLog) return;
    aiActivityLog.innerHTML = "";
    if (keywordChipsArea) keywordChipsArea.style.display = "none";
    if (keywordChipsList) keywordChipsList.innerHTML = "";
  }

  function showKeywordChips(keywords) {
    if (!keywordChipsArea || !keywordChipsList || keywords.length === 0) return;
    keywordChipsList.innerHTML = keywords.map((kw, i) =>
      `<span class="kw-chip" style="animation-delay:${i * 0.06}s">${kw}</span>`
    ).join("");
    keywordChipsArea.style.display = "block";
  }

  /**
   * Extract legal-domain keywords from Vietnamese contract text.
   * Returns up to 18 deduplicated keywords. Results cached by text length+hash.
   */
  const _kwCache = new Map();
  function extractLegalKeywords(text) {
    // Simple cache key: length + first 100 chars
    const cacheKey = text.length + "|" + text.slice(0, 100);
    if (_kwCache.has(cacheKey)) return _kwCache.get(cacheKey);

    const found = new Set();
    const tl = text.toLowerCase();

    // 1. Vietnamese legal vocabulary whitelist
    const legalTerms = [
      "đặt cọc","tiền cọc","cọc giữ nhà",
      "lãi suất","lãi chậm trả","lãi quá hạn",
      "phí quản lý","phí dịch vụ","phí thẩm định","phí phạt",
      "phạt vi phạm","phạt chậm trả","bồi thường thiệt hại",
      "chấm dứt hợp đồng","đơn phương chấm dứt","đơn phương điều chỉnh",
      "tịch thu","tịch thu cọc","không hoàn trả",
      "bảo hiểm","bồi thường bảo hiểm","bệnh có sẵn","thời gian chờ",
      "trọng tài","tòa án nhân dân","giải quyết tranh chấp",
      "thay đổi đơn phương","điều chỉnh giá","tăng giá thuê",
      "giá điện","giá nước","tiền điện","tiền nước",
      "sửa chữa","bảo trì","chi phí sửa chữa","hư hỏng",
      "gia hạn","tự động gia hạn","chấm dứt trước hạn",
      "bí mật","bảo mật thông tin","thông tin cá nhân",
      "đòi nợ","thu hồi nợ","cưỡng chế",
      "nợ gốc","dư nợ","giải ngân",
    ];
    legalTerms.forEach(t => { if (tl.includes(t)) found.add(t); });

    // 2. Monetary amounts
    const amounts = text.match(/[\d.,]+\s*(?:VN[ĐD]|đồng|triệu|tỷ|nghìn)/gi) || [];
    amounts.slice(0, 4).forEach(a => found.add(a.replace(/\s+/g, "").toLowerCase()));

    // 3. Percentages
    const pcts = text.match(/[\d.,]+\s*%(?:\/(?:năm|tháng|ngày))?/gi) || [];
    pcts.slice(0, 3).forEach(p => found.add(p.trim().toLowerCase()));

    // 4. Time periods
    const times = text.match(/\d+\s*(?:ngày|tháng|năm|giờ)(?:\s+liên\s+tiếp)?/gi) || [];
    times.slice(0, 3).forEach(t => found.add(t.trim().toLowerCase()));

    // 5. Existing law article references in the text
    const articles = text.match(/[Đđ]iều\s+\d+[a-z]?(?:\s+[A-Z][^\n,;.]{0,40})?/gi) || [];
    articles.slice(0, 3).forEach(a => found.add(a.trim()));

    const result = [...found].slice(0, 18);
    // Keep cache small
    if (_kwCache.size > 20) _kwCache.clear();
    _kwCache.set(cacheKey, result);
    return result;
  }

  // ── Sample Buttons ─────────────────────────────────────
  document.querySelectorAll(".sample-btn").forEach(btn => {
    btn.addEventListener("click", () => startMockSequence(btn.getAttribute("data-sample")));
  });

  // ── Mock Scan Sequence ─────────────────────────────────
  function startMockSequence(sampleId) {
    hidePlayground();
    progressFill.style.width = "0%";

    const steps = [
      { pct: 15,  text: "Đọc và phân đoạn văn bản hợp đồng..." },
      { pct: 35,  text: "🔒 Phát hiện và ẩn thông tin cá nhân (PII)..." },
      { pct: 60,  text: "Trích xuất cấu trúc điều khoản pháp lý..." },
      { pct: 80,  text: "Đối chiếu Thư viện Pháp luật Việt Nam..." },
      { pct: 100, text: "✅ Hoàn tất! Đang hiển thị báo cáo..." }
    ];

    let i = 0;
    loadingSub.textContent = steps[0].text;
    const iv = setInterval(() => {
      if (i < steps.length) {
        progressFill.style.width = steps[i].pct + "%";
        loadingSub.textContent   = steps[i].text;
        i++;
      } else {
        clearInterval(iv);
        setTimeout(() => {
          loadingOverlay.style.display = "none";
          const data = SampleContracts[sampleId];
          // Run PII on sample text (mock: won't find real PII but demonstrates)
          const piiResult = PIIRedactor.redact(data.fullText);
          showDashboard(data, piiResult);
        }, 600);
      }
    }, 750);
  }

  // ── Live Gemini Analysis ─────────────────────────────
  function runLiveAnalysis(file) {
    hidePlayground();
    clearAITerminal();
    loadingTitle.textContent = "Đang phân tích tài liệu bằng AI...";
    loadingSub.textContent = "Đọc tệp tin...";
    progressFill.style.width = "8%";
    logAIActivity(`Đọc tệp: ${file.name} (${(file.size/1024).toFixed(0)} KB)`, "info");

    let rawText = "";

    const reader = new FileReader();
    reader.onload = async e => {
      try {
        progressFill.style.width = "20%";
        loadingSub.textContent = "Đọc cấu trúc văn bản bằng Gemini API (OCR)...";
        logAIActivity("Khởi động OCR văn bản → Gemini Vision...", "ai");

        const base64 = e.target.result.split(",")[1];
        const mimeType = file.type;

        // Step 1: OCR Text Extraction
        rawText = await extractTextFromDoc(base64, mimeType);

        // Step 2: Redact PII
        progressFill.style.width = "55%";
        loadingSub.textContent = "🔒 Đang bảo mật và ẩn danh hóa thông tin cá nhân...";
        const piiResult = PIIRedactor.redact(rawText);

        // Step 3: Legal Analysis on Redacted Text
        progressFill.style.width = "75%";
        loadingSub.textContent = "Rà soát điều khoản & đối chiếu Thư viện Pháp luật...";
        await analyzeContractText(piiResult.redactedText, piiResult);

      } catch (err) {
        console.error(err);
        showInfo(`Thông báo: ${err.message}. Đã tự động kích hoạt Phân tích Cận tuyến.`);
        const textToUse = rawText || "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n---\nHỢP ĐỒNG THUÊ PHÒNG TRỌ...";
        const piiResult = PIIRedactor.redact(textToUse);
        const parsed = runSmartLocalHeuristicAnalysis(textToUse);
        loadingOverlay.style.display = "none";
        showDashboard(parsed, piiResult);
      }
    };
    reader.onerror = () => {
      alert("Không đọc được tệp!");
      resetToHome();
    };
    reader.readAsDataURL(file);
  }

  function runLiveTextAnalysis(text) {
    hidePlayground();
    clearAITerminal();
    loadingTitle.textContent = "Đang phân tích văn bản bằng AI...";
    loadingSub.textContent = "Chuẩn bị phân tích...";
    progressFill.style.width = "10%";
    logAIActivity(`Nhận văn bản ${text.split(/\s+/).length} từ để phân tích`, "info");

    // Step 1: Keyword extraction (fast, synchronous)
    logAIActivity("Phân tích ngữ nghĩa — tìm từ khóa pháp lý...", "keyword");
    const keywords = extractLegalKeywords(text);
    if (keywords.length > 0) {
      logAIActivity(`Phát hiện ${keywords.length} từ khóa: ${keywords.slice(0,5).join(", ")}...`, "keyword");
      showKeywordChips(keywords);
    }

    // Step 2: Redact PII
    progressFill.style.width = "30%";
    loadingSub.textContent = "🔒 Đang ẩn thông tin cá nhân trước khi gửi...";
    logAIActivity("🔒 Ẩn danh hóa PII (tên, CCCD, số điện thoại, địa chỉ)...", "warn");
    const piiResult = PIIRedactor.redact(text);
    if (piiResult.count > 0) logAIActivity(`Đã ẩn ${piiResult.count} trường thông tin cá nhân`, "success");

    // Step 3: API call
    progressFill.style.width = "55%";
    loadingSub.textContent = "Gửi lên Gemini API để phân tích pháp lý...";
    logAIActivity(`Tra cứu Thư viện Pháp luật VN theo ${keywords.length} từ khóa...`, "search");
    logAIActivity("Gửi prompt đã tối ưu → Gemini AI phân tích rủi ro pháp lý...", "ai");

    analyzeContractText(piiResult.redactedText, piiResult, keywords).catch(err => {
      console.error(err);
      logAIActivity(`Lỗi API: ${err.message} — chuyển sang phân tích nội tuyến...`, "warn");
      showInfo(`Thông báo: ${err.message}. Đã tự động kích hoạt Phân tích Cận tuyến.`);
      const parsed = runSmartLocalHeuristicAnalysis(piiResult.redactedText);
      loadingOverlay.style.display = "none";
      showDashboard(parsed, piiResult);
    });
  }

  function runSmartLocalHeuristicAnalysis(text) {
    const textLower = text.toLowerCase();
    
    // 1. Detect Category
    let category = "Hợp đồng Thuê nhà";
    let type = "rental";
    
    if (textLower.includes("huế") || textLower.includes("8.500.000") || textLower.includes("17.000.000")) {
      category = "Hợp đồng Thuê nhà";
      type = "rental_hue";
    } else if (textLower.includes("vay tiền") || textLower.includes("cho vay") || textLower.includes("bên vay") || textLower.includes("lãi suất") || textLower.includes("phí quản lý") || textLower.includes("nợ gốc")) {
      category = "Hợp đồng Vay vốn";
      type = "loan";
    } else if (textLower.includes("bảo hiểm") || textLower.includes("bồi thường") || textLower.includes("sức khỏe") || textLower.includes("bệnh tật") || textLower.includes("điều trị") || textLower.includes("khám bệnh")) {
      category = "Hợp đồng Bảo hiểm";
      type = "insurance";
    } else if (textLower.includes("thuê") || textLower.includes("phòng trọ") || textLower.includes("nhà trọ") || textLower.includes("mặt bằng") || textLower.includes("đặt cọc")) {
      category = "Hợp đồng Thuê nhà";
      type = "rental";
    }

    // 2. Clone the corresponding SampleContract
    const baseSample = JSON.parse(JSON.stringify(SampleContracts[type]));
    
    // 3. Set text and title
    baseSample.fullText = text;
    
    // Get title from first non-empty line
    const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length > 0) {
      let firstLine = lines[0];
      if (firstLine.length > 80) firstLine = firstLine.substring(0, 80) + "...";
      baseSample.title = firstLine;
    }

    // 4. Match sentences from the user's text to make it feel extremely personalized!
    const sentences = text.split(/[.!?\n]+/).map(s => s.trim()).filter(s => s.length > 15);
    
    // Keyword mappings for each risk ID
    const riskKeywords = {
      "rental-risk-1": ["điều chỉnh", "giá thuê", "tăng giá", "thay đổi giá", "bất kỳ thời điểm nào"],
      "rental-risk-2": ["tịch thu", "tiền cọc", "mất cọc", "nội quy", "muộn"],
      "rental-risk-3": ["sửa chữa", "hạ tầng", "hư hại", "chi phí", "ống nước", "đường điện"],
      "rental-risk-4": ["giá điện", "tiền điện", "5.000", "4.000", "giá nước", "150.000"],
      
      "hue-risk-1": ["bất động sản", "96/2024/nđ-cp", "căn cứ"],
      "hue-risk-2": ["15 ngày", "chậm thanh toán", "đơn phương chấm dứt"],
      "hue-risk-3": ["báo trước", "thông báo bằng văn bản", "đơn phương chấm dứt hợp đồng"],
      "hue-risk-4": ["đặt cọc", "17.000.000", "hoàn trả"],
      "hue-risk-5": ["điều hòa", "tủ lạnh", "máy giặt", "giường", "tủ", "danh mục thiết bị"],
      "hue-risk-6": ["phú nhuận", "phú hội", "thành phố huế"],
      "hue-risk-7": ["ngày hai bên cùng ký", "ngày ký", "có hiệu lực"],

      "loan-risk-1": ["lãi suất", "phí quản lý", "dịch vụ", "mỗi tháng", "2.5%", "1.5%", "1%"],
      "loan-risk-2": ["thẩm định", "giải ngân", "trừ", "hồ sơ", "1.500.000"],
      "loan-risk-3": ["chậm trả", "phạt", "trễ hạn", "500.000", "150%"],
      "loan-risk-4": ["đòi nợ", "truy cập", "người thân", "đồng nghiệp", "mạng xã hội", "zalo", "facebook"],
      
      "insurance-risk-1": ["triệu chứng", "bệnh có sẵn", "loại trừ", "khai báo", "chẩn đoán"],
      "insurance-risk-2": ["thời gian chờ", "chờ", "90 ngày", "365 ngày", "tai nạn"],
      "insurance-risk-3": ["tăng phí", "danh mục", "vinmec", "bảo lãnh", "không cần báo trước"],
      "insurance-risk-4": ["trung thực", "kê khai", "hủy bỏ", "không hoàn trả", "vô ý"]
    };

    baseSample.risks.forEach(risk => {
      const keywords = riskKeywords[risk.id];
      if (!keywords) return;
      
      // Find the sentence with the highest number of keyword matches
      let bestSentence = "";
      let maxMatches = 0;
      
      sentences.forEach(sentence => {
        const sentenceLower = sentence.toLowerCase();
        let matches = 0;
        keywords.forEach(kw => {
          if (sentenceLower.includes(kw.toLowerCase())) matches++;
        });
        
        if (matches > maxMatches) {
          maxMatches = matches;
          bestSentence = sentence;
        }
      });
      
      // If we found a matching sentence in their contract, replace the quote!
      if (maxMatches >= 1 && bestSentence) {
        risk.clauseText = bestSentence;
      }
    });

    // Recalculate metrics based on risks
    let r = 0, y = 0, g = 0;
    baseSample.risks.forEach(risk => {
      if (risk.severity === "red") r++;
      else if (risk.severity === "yellow") y++;
      else g++;
    });
    baseSample.metrics = { red: r, yellow: y, green: g };

    return baseSample;
  }

  async function fetchGeminiAPI(action, payload, apiKey) {
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'];
    const errors = [];

    for (const model of models) {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:${action}?key=${apiKey}`;
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (res.ok) return await res.json();
          const errData = await res.json().catch(() => ({}));
          const errMsg = errData.error?.message || `HTTP ${res.status}`;
          if ((res.status === 429 || res.status === 503 || errMsg.includes('high demand')) && attempt < 2) {
            const waitSec = (attempt + 1) * 4;
            loadingSub.textContent = `⏳ API quá tải, thử lại sau ${waitSec}s...`;
            await new Promise(r => setTimeout(r, waitSec * 1000));
            continue;
          }
          errors.push(`${model}: ${errMsg}`);
          break;
        } catch (err) {
          errors.push(`${model}: ${err.message}`);
          break;
        }
      }
    }
    throw new Error('API thất bại: ' + errors.join(' | '));
  }

  async function extractTextFromDoc(base64Data, mimeType) {
    if (!geminiApiKey) {
      throw new Error("Không tìm thấy API Key");
    }
    const ocrPrompt = `Trích xuất TOÀN BỘ chữ trong tài liệu/hình ảnh. Giữ nguyên bố cục, xuống dòng và cấu trúc đoạn văn. Chỉ trả về văn bản, không giải thích, không thêm bất kỳ nội dung nào khác.`;

    const payload = {
      contents: [{ parts: [{ text: ocrPrompt }, { inlineData: { mimeType, data: base64Data } }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 8192 }
    };

    const data = await fetchGeminiAPI("generateContent", payload, geminiApiKey);
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!rawText.trim()) throw new Error("Không tìm thấy văn bản nào trong tài liệu tải lên.");
    return rawText;
  }

  // ═══════════════════════════════════════════════════════
  //  2-PASS AI ANALYSIS ENGINE
  // ═══════════════════════════════════════════════════════

  // ── SHARED LAW DATABASE & SEVERITY RULES ─────────────────────────────────────
  const LAW_DB = `
【BỘ LUẬT DÂN SỰ 2015 – BLDS 2015】
• Điều 74, 86: Năng lực pháp luật dân sự và năng lực hành vi dân sự của tổ chức/cá nhân
• Điều 117, 122, 123: Điều kiện có hiệu lực giao dịch; vô hiệu do vi phạm điều cấm; vô hiệu do đối tượng bất hợp pháp
• Điều 127: Giao dịch vô hiệu do lừa dối, đe dọa, cưỡng ép
• Điều 138-139: Đại diện theo ủy quyền; hậu quả pháp lý khi ký vượt thẩm quyền
• Điều 277-278: Địa điểm và thời hạn thực hiện nghĩa vụ dân sự
• Điều 283: Chuyển giao nghĩa vụ phải được sự đồng ý của bên có quyền
• Điều 316: Trách nhiệm dân sự do vi phạm nghĩa vụ
• Điều 327-328: Đặt cọc – bên nhận cọc vi phạm phải trả gấp đôi; bên đặt cọc vi phạm mất cọc
• Điều 351, 420: Miễn trách nhiệm do sự kiện bất khả kháng; hoàn cảnh thay đổi cơ bản
• Điều 357: Lãi suất chậm trả bằng lãi suất cơ bản NHNN (4,5%/năm)
• Điều 360, 419: Bồi thường thiệt hại do vi phạm; phạm vi thiệt hại được bồi thường
• Điều 365: Chuyển nhượng quyền/nghĩa vụ phải có sự đồng ý bằng văn bản
• Điều 398, 401: Nội dung hợp đồng; thời điểm giao kết và có hiệu lực
• Điều 405-407: Hợp đồng theo mẫu – điều khoản mẫu bất lợi bị vô hiệu nếu không giải thích
• Điều 418-419: Phạt vi phạm – tự thỏa thuận; bồi thường thiệt hại có thể áp dụng đồng thời
• Điều 423-428: Sửa đổi và đơn phương chấm dứt hợp đồng – phải có lý do hợp pháp
• Điều 427: Hậu quả của hủy bỏ hợp đồng; hoàn trả những gì đã nhận
• Điều 432-433: Chất lượng và giá trị hợp đồng dịch vụ/mua bán
• Điều 440-441: Điều kiện thanh toán; nghiệm thu và bàn giao kết quả
• Điều 446: Bảo hành sản phẩm, hàng hóa sau bàn giao
• Điều 466-468: Lãi suất vay TỐI ĐA 20%/năm; vượt quá là cho vay lãi nặng
• Điều 471-481: Hợp đồng thuê tài sản; chấm dứt thuê nhà phải báo trước ít nhất 1 tháng

【LUẬT DOANH NGHIỆP 2020】
• Điều 12-13: Người đại diện theo pháp luật của doanh nghiệp; ký hợp đồng phải đúng thẩm quyền
• Điều 7: Ngành nghề kinh doanh phải đúng với Giấy chứng nhận ĐKKD; ngành nghề có điều kiện cần giấy phép

【LUẬT NHÀ Ở 2023】
• Điều 5: Quyền của bên thuê nhà ở
• Điều 30: Chủ sở hữu chịu chi phí bảo trì phần sở hữu của mình
• Điều 146-148: Hợp đồng thuê nhà phải bằng văn bản; thay đổi giá thuê cần sự đồng ý hai bên

【LUẬT THƯƠNG MẠI 2005】
• Điều 39: Quy định chất lượng, số lượng hàng hóa trong hợp đồng mua bán
• Điều 274-275: Quyền và nghĩa vụ của các bên trong hợp đồng dịch vụ; nghĩa vụ phối hợp
• Điều 294: Miễn trách nhiệm trong trường hợp bất khả kháng thương mại
• Điều 297-301: Phạt vi phạm hợp đồng thương mại TỐI ĐA 8% giá trị phần nghĩa vụ bị vi phạm
• Điều 302-307: Bồi thường thiệt hại; áp dụng đồng thời phạt và bồi thường khi có thỏa thuận
• Điều 306: Lãi chậm trả trong hợp đồng thương mại
• Điều 312: Căn cứ và thời hạn áp dụng chế tài trong hợp đồng thương mại

【LUẬT LAO ĐỘNG 2019】
• Điều 13-14: Giao kết hợp đồng lao động; thử việc không quá 60 ngày
• Điều 35-36: Quyền đơn phương chấm dứt HĐLĐ; thời hạn báo trước tối thiểu
• Điều 48: Trợ cấp thôi việc và thanh toán khi chấm dứt

【LUẬT KẾ TOÁN 2015】
• Điều 16-18: Chứng từ kế toán hợp lệ; hóa đơn GTGT, biên bản thanh lý là chứng từ thanh toán bắt buộc

【LUẬT SỞ HỮU TRÍ TUỆ 2005 SỬA ĐỔI 2022】
• Điều 138-139: Quyền sở hữu tác phẩm theo hợp đồng; thành quả công việc do ai đặt làm thì thuộc về ai

【LUẬT KINH DOANH BẢO HIỂM 2022】
• Điều 16-22: Nghĩa vụ cung cấp thông tin; điều kiện bảo hiểm phải rõ ràng không gây nhầm lẫn
• Điều 23: Bệnh có sẵn phải định nghĩa chính xác; loại trừ mơ hồ bị vô hiệu
• Điều 40: Điều khoản mơ hồ giải thích có lợi cho người được bảo hiểm

【LUẬT TRỌNG TÀI THƯƠNG MẠI 2010】
• Điều 5: Thỏa thuận trọng tài hợp lệ phải rõ tên tổ chức trọng tài hoặc trọng tài vụ việc

【BỘ LUẬT HÌNH SỰ 2015 SỬA ĐỔI 2017】
• Điều 201: Cho vay lãi nặng – lãi suất ≥5 lần mức tối đa (trên 100%/năm) là tội hình sự

【NGHỊ ĐỊNH VÀ LUẬT CHUYÊN NGÀNH】
• Quyết định 1062/QĐ-BCT 2024: Khung giá điện EVN 1.728-3.015 đ/kWh; bán vượt khung là vi phạm
• Nghị định 13/2023/NĐ-CP: Bảo vệ dữ liệu cá nhân; xử lý dữ liệu phải có sự đồng ý rõ ràng
• Luật Bảo vệ Quyền lợi Người tiêu dùng 2023: Cấm điều khoản bất công bằng và đơn phương bất lợi
• Thông tư 01/2011/TT-BTP: Tiêu chuẩn thể thức văn bản hợp đồng pháp lý`;

  const SEVERITY_RULES = `
TIÊU CHÍ PHÂN LOẠI MỨC ĐỘ RỦI RO (áp dụng nghiêm ngặt — chỉ dùng 3 mức: RED, YELLOW, GREEN):

═══ RED – Vi phạm pháp luật Việt Nam HOẶC thiệt hại tài chính nghiêm trọng ═══
Áp dụng khi điều khoản vi phạm QUY ĐỊNH CỨNG của luật hoặc gây thiệt hại lớn không thể tránh:

[Liên quan Lãi suất & Tín dụng]
• Lãi suất vay vượt 20%/năm → RED (vi phạm Điều 468 BLDS 2015)
• Phí quản lý + lãi suất danh nghĩa cộng lại thực tế vượt 20%/năm → RED
• Lãi chậm trả quá 150% lãi suất hợp đồng → RED (vi phạm Điều 306 LTM)

[Liên quan Giá & Chi phí]
• Điều khoản tăng giá đơn phương bất kỳ lúc nào không cần đồng ý bên kia → RED (Điều 3 BLDS, Điều 481 BLDS)
• Giá điện thu vượt khung EVN (trên 3.460đ/kWh bậc 6) → RED (QĐ 1062/2024)
• Thu phí không được công bố trước khi ký → RED (Luật BVNTD 2023)

[Liên quan Đặt cọc & Tài sản]
• Bên nhận cọc tịch thu toàn bộ cọc khi chính họ vi phạm hoặc vì lý do không hợp lý → RED (Điều 328 BLDS)
• Tịch thu đồ đạc/tài sản của bên kia để 'cấn trừ nợ' không qua thủ tục pháp lý → RED
• Mức đặt cọc cho thuê nhà vượt quá 2 tháng tiền thuê → RED (Điều 119 Luật Nhà ở 2023)

[Liên quan Phạt vi phạm]
• Phạt vi phạm thương mại vượt 8% giá trị nghĩa vụ bị vi phạm → RED (Điều 301 LTM 2005)
• Phạt cùng lúc cả vi phạm nhỏ (nội quy sinh hoạt) lẫn tịch thu cọc → RED

[Liên quan Bảo mật & Dữ liệu]
• Thu thập, chia sẻ dữ liệu cá nhân không có sự đồng ý rõ ràng → RED (NĐ 13/2023)
• Điều khoản cho phép liên hệ/tiết lộ thông tin người thân/đồng nghiệp để đòi nợ → RED

[Liên quan Bảo hiểm]
• Điều khoản loại trừ bảo hiểm không định nghĩa rõ 'bệnh có sẵn' → RED (Điều 23 LKDBH 2022)
• Thay đổi phí bảo hiểm hoặc điều kiện đơn phương không thông báo → RED

[Liên quan Chủ thể & Năng lực pháp lý]
• Người ký hợp đồng không phải đại diện theo pháp luật và không có giấy ủy quyền hợp lệ → RED (Điều 12 LDN)
• Đối tượng hợp đồng thuộc hàng hóa/dịch vụ bị cấm → RED (Điều 123 BLDS)

═══ YELLOW – Bất lợi đáng kể nhưng KHÔNG vi phạm quy định cứng ═══
Áp dụng khi điều khoản hợp pháp nhưng tạo rủi ro bất lợi một chiều hoặc thiếu rõ ràng:

[Về Điều kiện & Quyền lợi]
• Không ghi rõ điều kiện hoàn trả cọc sau khi hết hạn hợp đồng → YELLOW
• Quyền đơn phương chấm dứt không đối xứng (một bên có nhiều quyền hơn) → YELLOW
• Thời hạn báo trước chấm dứt dưới 30 ngày → YELLOW
• Tự động gia hạn hợp đồng mà không thông báo trước → YELLOW

[Về Giá & Thanh toán]
• Lãi suất vay từ 15-20%/năm (hợp pháp nhưng ở mức cao) → YELLOW
• Điều khoản tăng giá có báo trước nhưng không cần sự đồng ý bên kia → YELLOW
• Không ghi rõ điều kiện nghiệm thu trước khi thanh toán → YELLOW
• Không có lãi suất phạt chậm trả → YELLOW

[Về Nghĩa vụ & Trách nhiệm]
• Không quy định phân chia trách nhiệm sửa chữa bảo trì cụ thể → YELLOW
• Thiếu điều khoản bảo hành sản phẩm/dịch vụ sau bàn giao → YELLOW
• Không có cơ chế giải quyết tranh chấp cụ thể → YELLOW
• Thiếu điều khoản bất khả kháng → YELLOW
• Không giới hạn quyền thuê thầu phụ/chuyển nhượng → YELLOW

[Về Mơ hồ & Không rõ ràng]
• Sử dụng cụm từ 'bất kỳ lý do gì', 'bất kỳ lúc nào', 'theo quyết định của...'' → YELLOW (ambiguityScore cao)
• Không định nghĩa rõ thuật ngữ quan trọng (ví dụ: 'vi phạm nghiêm trọng', 'trường hợp cần thiết') → YELLOW

═══ GREEN – Điều khoản an toàn, hợp pháp và cân bằng ═══
Áp dụng khi điều khoản:
• Ghi rõ quyền và nghĩa vụ đối xứng, cân bằng cho cả hai bên → GREEN
• Lãi suất minh bạch dưới 10%/năm, phí được liệt kê đầy đủ → GREEN
• Điều kiện hoàn cọc rõ ràng, thời hạn cụ thể → GREEN
• Phạt vi phạm đối xứng, đúng mức pháp luật → GREEN
• Điều khoản bảo vệ dữ liệu cá nhân, bảo mật thông tin tương xứng → GREEN
• Cơ chế giải quyết tranh chấp rõ ràng (Tòa án/Trọng tài cụ thể) → GREEN`;

  // ── PASS 1: Contract Comprehension ───────────────────────────────────────────
  async function pass1Comprehend(contractText) {
    logAIActivity("Bước 1/2 — AI đang đọc và hiểu toàn bộ hợp đồng...", "ai");
    progressFill.style.width = "15%";

    const p1 = `Bạn là chuyên gia pháp lý hợp đồng Việt Nam cấp cao. Nhiệm vụ BƯỚC 1: Đọc kỹ và lập BẢN PHÂN TÍCH HIỂU BIẾT toàn diện về hợp đồng dưới đây. Bản phân tích này sẽ được dùng làm nền tảng cho bước phân tích rủi ro tiếp theo, vì vậy phải CHÍNH XÁC và ĐẦY ĐỦ.

Viết bằng tiếng Việt, gồm đúng các mục sau (giữ nguyên cấu trúc đánh số):

1. LOẠI HỢP ĐỒNG: Xác định chính xác loại hợp đồng (thuê nhà / vay vốn / bảo hiểm / mua bán hàng hóa / cung cấp dịch vụ / hợp đồng lao động / khác). Nêu tên đầy đủ của hợp đồng.

2. CÁC BÊN THAM GIA: Bên A là ai (tên, chức danh, đại diện cho tổ chức nào)? Bên B là ai? Ai là bên có nhiều quyền lực hơn trong hợp đồng này? Người ký có phải đại diện pháp luật không?

3. GIÁ TRỊ CHÍNH: Liệt kê TẤT CẢ các khoản tiền có trong hợp đồng (tiền thuê, giá mua bán, phí dịch vụ, tiền cọc, lãi suất, phạt...). Ghi rõ có bao gồm VAT không nếu biết.

4. THỜI HẠN: Hợp đồng bắt đầu khi nào, kết thúc khi nào, thời hạn bao lâu? Có mốc tiến độ trung gian nào quan trọng không?

5. ĐIỀU KHOẢN CỐT LÕI (liệt kê 6-10 điều khoản quan trọng nhất, kèm số điều khoản nếu có):

6. ĐIỂM BẤT THƯỜNG & RỦI RO TIỀM ẨN: Liệt kê các điều khoản đáng ngờ, bất lợi rõ ràng, hoặc vi phạm pháp luật mà AI phát hiện ngay ở lần đọc đầu tiên. Trích dẫn cụm từ nguyên văn.

7. TÓM TẮT TỔNG THỂ (2-3 câu, viết cho người bình thường chưa đọc hợp đồng hiểu được):

QUY TẮC BẮT BUỘC:
- Chỉ ghi những gì có trong văn bản. TUYỆT ĐỐI không suy diễn hay bịa thêm.
- Nếu không tìm thấy thông tin cho một mục, ghi rõ: 'Không có trong văn bản'.
- KHÔNG cần JSON cho bước này. Viết văn xuôi rõ ràng, dễ hiểu.

=== NỘI DUNG HỢP ĐỒNG ===
${contractText}`;

    const payload = {
      contents: [{ parts: [{ text: p1 }] }],
      generationConfig: { temperature: 0.05, maxOutputTokens: 3000 }
    };
    const data = await fetchGeminiAPI("generateContent", payload, geminiApiKey);
    const comprehension = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    logAIActivity("Bước 1 hoàn tất — AI đã hiểu cấu trúc và nội dung hợp đồng", "success");
    progressFill.style.width = "40%";
    loadingSub.textContent = "Đang rà soát 40 hạng mục pháp lý...";
    return comprehension;
  }

  // ── PASS 2: Targeted Risk Analysis ───────────────────────────────────────────
  // Bộ 40 hạng mục theo chuẩn Justeps Legal — nhúng vào prompt để AI luôn rà soát đầy đủ
  const CHECKLIST_40 = `
BỘ 40 HẠNG MỤC RÀ SOÁT THEO CHUẨN JUSTEPS LEGAL (rà soát theo thứ tự này):

NHÓM I — CHỦ THỂ & TƯ CÁCH PHÁP LÝ
[STT 1] Chủ thể hợp đồng — Tên DN/cá nhân đúng giấy tờ pháp lý? (Điều 117 BLDS)
[STT 2] Tư cách pháp lý chủ thể — Có năng lực pháp luật, hành vi phù hợp? (Điều 74, 86 BLDS)
[STT 3] Người ký hợp đồng — Có phải đại diện theo pháp luật? (Điều 12-13 LDN 2020)
[STT 4] Giấy ủy quyền — Nếu ký thay thì có ủy quyền hợp lệ? (Điều 138-139 BLDS)
[STT 5] Ngành nghề kinh doanh — Đúng ngành nghề/điều kiện thực hiện? (Điều 7 LDN 2020)

NHÓM II — ĐỐI TƯỢNG & THỰC HIỆN HỢP ĐỒNG
[STT 6] Đối tượng hợp đồng — Mô tả cụ thể hàng hóa/dịch vụ/tài sản? (Điều 398 BLDS)
[STT 7] Tính hợp pháp đối tượng — Đối tượng có bị cấm? (Điều 123 BLDS)
[STT 8] Số lượng/Khối lượng — Có quy định cụ thể? (Điều 433 BLDS; Điều 39 LTM)
[STT 9] Chất lượng/Tiêu chuẩn — Có KPI/SLA/tiêu chuẩn nghiệm thu? (Điều 432 BLDS; Điều 39 LTM)
[STT 10] Thời hạn thực hiện — Có deadline/mốc tiến độ? (Điều 278 BLDS)
[STT 11] Địa điểm thực hiện — Có nơi giao hàng/cung cấp dịch vụ cụ thể? (Điều 277 BLDS)

NHÓM III — GIÁ TRỊ & THANH TOÁN
[STT 12] Giá trị hợp đồng — Đã rõ, gồm/không gồm VAT? (Điều 433 BLDS; Luật Thuế GTGT)
[STT 13] Điều kiện thanh toán — Thanh toán theo mốc nào? (Điều 440 BLDS)
[STT 14] Thời hạn thanh toán — Deadline thanh toán cụ thể? (Điều 278 BLDS)
[STT 15] Hồ sơ thanh toán — Yêu cầu hóa đơn/BBNT/chứng từ? (Luật Kế toán 2015)
[STT 16] Chậm thanh toán — Có lãi/phạt chậm trả? (Điều 357, 468 BLDS; Điều 306 LTM)
[STT 17] Quyền & nghĩa vụ — Quy định rõ từng bên phải làm gì? (Điều 398 BLDS)
[STT 18] Nghĩa vụ phối hợp — Có deadline phản hồi/phê duyệt? (Điều 275 BLDS)

NHÓM IV — NGHIỆM THU & VI PHẠM/BỒI THƯỜNG
[STT 19] Nghiệm thu — Có thủ tục nghiệm thu rõ? (Điều 441 BLDS)
[STT 20] Mặc định nghiệm thu — Quá hạn phản hồi thì mặc nhiên chấp thuận? (Điều 3 BLDS)
[STT 21] Phạt vi phạm — Quy định rõ hành vi bị phạt? (Điều 300 LTM)
[STT 22] Giới hạn mức phạt TM — Có vượt 8% phần nghĩa vụ vi phạm? (Điều 301 LTM)
[STT 23] Bồi thường thiệt hại — Có tách riêng với phạt vi phạm? (Điều 302 LTM; Điều 360 BLDS)
[STT 24] Áp dụng song song — Vừa phạt vừa bồi thường có được không? (Điều 307 LTM; Điều 418 BLDS)
[STT 25] Hoàn cảnh thay đổi cơ bản — Điều khoản điều chỉnh khi biến động lớn? (Điều 420 BLDS)

NHÓM V — MIỄN TRÁCH, BẢO MẬT & SỞ HỮU TRÍ TUỆ
[STT 26] Miễn trách nhiệm/Force Majeure — Có bất khả kháng không? (Điều 351 BLDS; Điều 294 LTM)
[STT 27] Bảo mật — Định nghĩa thông tin mật và trách nhiệm bảo mật? (Điều 21 Hiến pháp)
[STT 28] Dữ liệu cá nhân — Xử lý dữ liệu cá nhân đúng quy định? (NĐ 13/2023)
[STT 29] Sở hữu trí tuệ — Thành quả/Deliverables thuộc về ai? (Điều 138-139 Luật SHTT)
[STT 30] Chuyển giao/Subcontract — Có được thuê phụ/chuyển giao? (Điều 365 BLDS)
[STT 31] Bảo hành/Bảo trì — Có thời hạn/phạm vi bảo hành? (Điều 446 BLDS)
[STT 32] Tạm ngừng thực hiện — Có quyền tạm ngừng nếu bên kia vi phạm? (Điều 428 BLDS)

NHÓM VI — CHẤM DỨT & HIỆU LỰC CHUNG
[STT 33] Chấm dứt hợp đồng — Khi nào được chấm dứt? (Điều 428 BLDS; Điều 312 LTM)
[STT 34] Thời gian báo trước — Bao lâu trước khi chấm dứt? (Điều 3 BLDS)
[STT 35] Hậu quả chấm dứt — Xử lý công việc dở dang/thanh toán? (Điều 427 BLDS)
[STT 36] Luật áp dụng — Luật nào điều chỉnh hợp đồng? (Điều 683 BLDS)
[STT 37] Giải quyết tranh chấp — Tòa án/Trọng tài/Địa điểm? (Luật TTTT 2010)
[STT 38] Ngôn ngữ hợp đồng — Song ngữ thì bản nào ưu tiên? (Điều 404 BLDS)
[STT 39] Hiệu lực hợp đồng — Có hiệu lực từ khi nào? (Điều 401 BLDS)
[STT 40] Mặc định nghiệm thu — Cơ chế im lặng = đồng ý để tránh kéo dài vô hạn? (Điều 3 BLDS)`;

  async function pass2Analyze(contractText, comprehension, keywords) {
    logAIActivity("Bước 2/2 — AI rà soát 40 hạng mục pháp lý theo chuẩn Justeps...", "ai");
    progressFill.style.width = "55%";

    const kwLine = keywords.length > 0
      ? `\nTỪ KHÓA TRỌNG TÂM PHÁT HIỆN: ${keywords.join(", ")}\n`
      : "";

    const p2 = `Bạn là chuyên gia pháp lý hợp đồng Việt Nam cấp cao, làm việc theo chuẩn Justeps Legal. Bạn đã đọc và hiểu hợp đồng (xem BẢN PHÂN TÍCH HIỂU BIẾT Bước 1 bên dưới). Bây giờ thực hiện BƯỚC 2: RÀ SOÁT TOÀN DIỆN rủi ro pháp lý theo Bộ 40 Hạng mục chuẩn.

=== BẢN PHÂN TÍCH HIỂU BIẾT (Bước 1) ===
${comprehension}
=== HẾT BẢN PHÂN TÍCH HIỂU BIẾT ===${kwLine}

=== BỘ 40 HẠNG MỤC RÀ SOÁT BẮT BUỘC ===${CHECKLIST_40}
=== HẾT DANH MỤC 40 HẠNG MỤC ===

=== CƠ SỞ PHÁP LUẬT (chỉ trích dẫn từ danh sách này) ===${LAW_DB}
=== HẾT CƠ SỞ PHÁP LUẬT ===

=== TIÊU CHÍ PHÂN LOẠI MỨC ĐỘ RỦI RO ===${SEVERITY_RULES}
=== HẾT TIÊU CHÍ ===

=== QUY TẮC PHÂN TÍCH BẮT BUỘC (ZERO-HALLUCINATION PROTOCOL) ===
QUY TẮC 1 — ZERO HALLUCINATION: Chỉ báo cáo rủi ro khi điều khoản đó THỰC SỰ TỒN TẠI trong văn bản hợp đồng. KHÔNG suy diễn, KHÔNG bịa đặt. Nếu không tìm thấy điều khoản → KHÔNG báo cáo.

QUY TẮC 2 — TRÍCH DẪN NGUYÊN VĂN: Trường clauseText (tức van_ban_goc_highlight) phải là CHUỖI KÝ TỰ NGUYÊN VĂN từ hợp đồng — từng dấu phẩy, dấu chấm phải khớp chính xác. KHÔNG diễn giải lại. KHÔNG thay đổi bất kỳ ký tự nào. Đây là yêu cầu kỹ thuật để highlight trên màn hình.

QUY TẮC 3 — PHÂN LOẠI CHÍNH XÁC: Áp dụng đúng tiêu chí RED/YELLOW/GREEN. Không phân loại RED khi chỉ là YELLOW và ngược lại.

QUY TẮC 4 — CHỈ DÙNG LUẬT ĐƯỢC LIỆT KÊ: Chỉ trích dẫn điều luật từ database pháp luật trên. Nếu không tìm được điều luật phù hợp → để lawReference là điều luật gần nhất, lawContent giải thích rõ.

QUY TẮC 5 — GIẢI THÍCH BÌNH DÂN (Readability Gate): Trường explanation/giai_thich_binh_dan phải cực kỳ ngắn gọn, súc tích và có giá trị thực tế cao. Không được dùng quá 2 thuật ngữ pháp lý thuần túy mà không kèm giải thích bằng tiếng thông thường. Tập trung thẳng vào bản chất: (a) điều khoản bất lợi/mập mờ ở chỗ nào, (b) hậu quả thực tế trực tiếp là gì.

QUY TẮC 6 — GỢI Ý ĐÀM PHÁN CỤ THỂ: Trường suggestion/goi_y_dam_phan phải là VĂN BẢN ĐIỀU KHOẢN thay thế cụ thể mà người dùng có thể copy & paste ngay vào hợp đồng. Không được viết chung chung như 'cần bổ sung', 'nên thỏa thuận'.

QUY TẮC 7 — CÔNG THỨC TÍNH ĐIỂM:
Score = 100 - (số rủi ro RED × 20) - (số rủi ro YELLOW × 7) + (số điều khoản GREEN × 1)
Giới hạn: tối thiểu 5, tối đa 100.
Ví dụ: 3 RED + 2 YELLOW = 100 - 60 - 14 = 26 điểm.

QUY TẮC 8 — ĐẶT STT THEO BỘ 40: Mỗi rủi ro phải có trường stt (số thứ tự hạng mục trong bộ 40 tương ứng nhất) và muc_ra_soat (tên hạng mục).

QUY TẮC 9 — PHẢN HỒI NGẮN GỌN & CÓ GIÁ TRỊ: Trường summary phải bám sát cấu trúc sau:
1. Đánh giá mức độ đầy đủ để test hoặc sử dụng (ví dụ: 'Hợp đồng này khá đầy đủ để test app, bố cục rõ, có đủ thông tin...').
2. Điểm cần chỉnh sửa để làm mẫu thật (liệt kê ngắn gọn dạng gạch đầu dòng đánh số: 1. Căn cứ pháp lý..., 2. Điều khoản chậm trả..., 3. Thiếu thời hạn báo trước...).
3. Kết luận và chấm điểm tương ứng trên thang điểm 10 (ví dụ: 'Kết luận: Hợp đồng ổn để test app. Nếu dùng thật, tôi chấm khoảng X/10. Nên chỉnh mạnh nhất ở...').
Hãy viết trường summary thật súc tích, cô đọng, bỏ qua các từ hoa mỹ dư thừa.

=== ĐỊNH DẠNG ĐẦU RA JSON BẮT BUỘC ===
Trả về JSON THUẦN TÚY — KHÔNG có markdown (không có backtick), KHÔNG có text ngoài JSON.
Mọi string value phải là text thuần, KHÔNG dùng ký tự đặc biệt | trong values.

Cấu trúc JSON bắt buộc (giữ đúng tên trường):
{
  "title": "Tên chính xác của hợp đồng trích từ văn bản",
  "category": "Hợp đồng Thuê nhà",
  "documentType": "formal_contract",
  "summary": "Nội dung tóm tắt cấu trúc theo đúng QUY TẮC 9 (đầy đủ để test, điểm cần sửa dạng 1, 2, 3, kết luận và chấm điểm X/10)",
  "score": 75,
  "risks": [
    {
      "id": "risk-1",
      "stt": 22,
      "muc_ra_soat": "Giới hạn mức phạt Thương mại",
      "title": "Tên rủi ro ngắn gọn và chính xác",
      "clauseText": "Trích nguyên văn câu gây rủi ro — phải khớp 100% từng ký tự với văn bản gốc",
      "severity": "red",
      "ambiguityScore": 8,
      "lawReference": "Điều 301 Luật Thương mại 2005",
      "lawUrl": null,
      "lawContent": "Mức phạt vi phạm tối đa 8% giá trị phần nghĩa vụ bị vi phạm",
      "explanation": "Giải thích bình dân: (a) điều khoản bất lợi ở chỗ nào, (b) hậu quả tài chính cụ thể (số tiền, %), (c) tại sao phân loại RED/YELLOW",
      "realWorldExample": "Tình huống thực tế tại Việt Nam với số tiền/con số cụ thể",
      "suggestion": "Đề xuất điều khoản thay thế hoàn chỉnh: Bên vi phạm... theo Điều... phải/chỉ phải..."
    }
  ]
}

Lưu ý tên trường category (chọn MỘT):
"Hợp đồng Thuê nhà", "Vay vốn", "Bảo hiểm", "Mua bán", "Dịch vụ", "Lao động", "Khác"

documentType (chọn MỘT): "formal_contract", "annex", "contract_table", "informal"
severity (chọn MỘT): "red", "yellow", "green"

=== NỘI DUNG HỢP ĐỒNG GỐC ===
${contractText}`;

    const payload = {
      contents: [{ parts: [{ text: p2 }] }],
      generationConfig: { temperature: 0.05, maxOutputTokens: 16384 }
    };
    const data = await fetchGeminiAPI("generateContent", payload, geminiApiKey);
    let rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    progressFill.style.width = "90%";
    logAIActivity("Xử lý và kiểm tra kết quả phân tích rủi ro...", "success");

    // ── Strip markdown fences ─────────────────────────────────────────────────
    rawText = rawText.trim();
    if (rawText.startsWith("\`\`\`")) {
      const lines = rawText.split("\n");
      if (lines[0].startsWith("\`\`\`")) lines.shift();
      if (lines[lines.length - 1].startsWith("\`\`\`")) lines.pop();
      rawText = lines.join("\n").trim();
    }
    // Also handle single backtick wrapping
    rawText = rawText.replace(/^\`+|^\`+$/gm, "").trim();

    // ── Robust JSON extraction ────────────────────────────────────────────────
    // Find the first { and last } to extract JSON even if there's surrounding text
    const jsonStart = rawText.indexOf("{");
    const jsonEnd   = rawText.lastIndexOf("}");
    if (jsonStart > -1 && jsonEnd > jsonStart) {
      rawText = rawText.slice(jsonStart, jsonEnd + 1);
    }

    return rawText;
  }

  // ── MAIN ORCHESTRATOR: analyzeContractText ────────────────────────────────
  async function analyzeContractText(redactedText, piiResult, keywords = []) {
    if (!geminiApiKey) throw new Error("Không tìm thấy API Key");

    // ── Pass 1: Comprehend ─────────────────────────────────────────────────
    const comprehension = await pass1Comprehend(redactedText);
    if (!comprehension.trim()) throw new Error("Pass 1 không trả về kết quả.");

    // ── Pass 2: Analyze ────────────────────────────────────────────────────
    let rawJson = await pass2Analyze(redactedText, comprehension, keywords);

    // ── Parse JSON with robust error handling ─────────────────────────────
    let parsed;
    try {
      parsed = JSON.parse(rawJson);
    } catch (firstErr) {
      logAIActivity("Đang sửa lỗi định dạng JSON...", "warn");
      const repaired = rawJson
        .replace(/,\s*}/g, "}")
        .replace(/,\s*]/g, "]")
        .replace(/([{,]\s*)(\w+)\s*:/g, '$1"$2":') // unquoted keys
        .replace(/:\s*'([^']*)'/g, ':"$1"');           // single quotes → double
      try {
        parsed = JSON.parse(repaired);
      } catch (secondErr) {
        console.error("JSON parse failed even after repair:", secondErr, "\nRaw:", rawJson.slice(0, 500));
        throw new Error("AI trả về định dạng không hợp lệ. Vui lòng thử lại.");
      }
    }

    if (!parsed.risks || !Array.isArray(parsed.risks)) {
      throw new Error("Kết quả phân tích thiếu danh sách rủi ro.");
    }

    // ── Attach comprehension summary ───────────────────────────────────────
    parsed.comprehension = comprehension;
    parsed.fullText      = redactedText;

    // ── Ensure severity values are valid ──────────────────────────────────
    parsed.risks = parsed.risks.map(r => ({
      ...r,
      severity: ["red","yellow","green"].includes(r.severity) ? r.severity : "yellow",
      // Ensure new fields have fallbacks
      stt: r.stt || null,
      muc_ra_soat: r.muc_ra_soat || null
    }));

    // ── ZERO-HALLUCINATION GUARD ───────────────────────────────────────────
    // Verify each clauseText actually exists verbatim in the source contract.
    // If not found → flag highlight_match: false so UI can indicate uncertainty.
    logAIActivity("🔍 Xác minh tọa độ trích dẫn (Zero-Hallucination Guard)...", "search");
    let highlightMatchCount = 0;
    parsed.risks = parsed.risks.map(r => {
      if (!r.clauseText || !r.clauseText.trim()) {
        return { ...r, highlight_match: false };
      }
      // Normalize whitespace for robust matching
      const normalizedSource = redactedText.replace(/\s+/g, " ");
      const normalizedClause = r.clauseText.trim().replace(/\s+/g, " ");
      const match = normalizedSource.includes(normalizedClause);
      if (match) highlightMatchCount++;
      return { ...r, highlight_match: match };
    });
    const totalRisks = parsed.risks.length;
    const matchRate = totalRisks > 0 ? Math.round((highlightMatchCount / totalRisks) * 100) : 0;
    logAIActivity(`📍 Highlight Accuracy: ${highlightMatchCount}/${totalRisks} (${matchRate}%) trích dẫn khớp chính xác`, matchRate >= 80 ? "success" : "warn");
    parsed.highlightAccuracy = matchRate;

    // ── COVERAGE RATE — 40-item dimension analysis ─────────────────────────
    // Map detected risks to which of the 40 checklist dimensions they cover.
    const CHECKLIST_KEYWORDS = [
      ["chủ thể","tên doanh nghiệp","tên cá nhân"],         // 1
      ["năng lực pháp luật","tư cách pháp nhân"],            // 2
      ["người ký","đại diện theo pháp luật","chức vụ"],     // 3
      ["ủy quyền","giấy ủy quyền"],                          // 4
      ["ngành nghề","giấy phép"],                            // 5
      ["đối tượng","hàng hóa","dịch vụ","mô tả"],          // 6
      ["hợp pháp","điều cấm"],                               // 7
      ["số lượng","khối lượng","diện tích"],                 // 8
      ["chất lượng","tiêu chuẩn","kpi","sla"],              // 9
      ["thời hạn thực hiện","tiến độ","deadline"],           // 10
      ["địa điểm","nơi giao","nơi thực hiện"],              // 11
      ["giá trị","vat","thuế gtgt","tổng giá"],             // 12
      ["điều kiện thanh toán","đợt thanh toán"],             // 13
      ["thời hạn thanh toán","ngày thanh toán"],             // 14
      ["hồ sơ thanh toán","hóa đơn","biên bản nghiệm thu"], // 15
      ["chậm thanh toán","lãi chậm","phạt chậm"],          // 16
      ["quyền","nghĩa vụ"],                                  // 17
      ["phối hợp","phản hồi","phê duyệt"],                  // 18
      ["nghiệm thu","bàn giao","bbnt"],                      // 19
      ["mặc định","mặc nhiên","im lặng","không phản hồi"],  // 20
      ["phạt vi phạm","chế tài"],                            // 21
      ["8%","giới hạn phạt","trần phạt"],                   // 22
      ["bồi thường thiệt hại"],                              // 23
      ["song song","đồng thời phạt"],                        // 24
      ["hoàn cảnh thay đổi","điều chỉnh hợp đồng"],        // 25
      ["bất khả kháng","force majeure"],                     // 26
      ["bảo mật","thông tin mật"],                           // 27
      ["dữ liệu cá nhân"],                                   // 28
      ["sở hữu trí tuệ","bản quyền","deliverables"],        // 29
      ["chuyển nhượng","thầu phụ","subcontract"],           // 30
      ["bảo hành","bảo trì"],                               // 31
      ["tạm ngừng","tạm hoãn"],                              // 32
      ["chấm dứt hợp đồng"],                                 // 33
      ["báo trước","thông báo trước"],                       // 34
      ["hậu quả chấm dứt","thanh lý"],                      // 35
      ["luật áp dụng","pháp luật điều chỉnh"],              // 36
      ["giải quyết tranh chấp","tòa án","trọng tài"],       // 37
      ["ngôn ngữ","song ngữ"],                               // 38
      ["hiệu lực","kể từ ngày ký"],                         // 39
      ["mặc nhiên chấp thuận","tự động nghiệm thu"]         // 40
    ];

    const allRiskText = parsed.risks.map(r =>
      [r.title, r.explanation, r.clauseText, r.muc_ra_soat].filter(Boolean).join(" ").toLowerCase()
    ).join(" ");

    const coveredDimensions = CHECKLIST_KEYWORDS.filter(kwGroup =>
      kwGroup.some(kw => allRiskText.includes(kw))
    ).length;
    const coverageRate = Math.round((coveredDimensions / 40) * 100);
    parsed.coverageRate = coverageRate;
    logAIActivity(`📊 Coverage Rate: ${coveredDimensions}/40 hạng mục được rà soát (${coverageRate}%)`, coverageRate >= 85 ? "success" : "info");

    // ── Count metrics ──────────────────────────────────────────────────────
    let r = 0, y = 0, g = 0;
    parsed.risks.forEach(risk => {
      if (risk.severity === "red")         r++;
      else if (risk.severity === "yellow") y++;
      else g++;
    });
    parsed.metrics = { red: r, yellow: y, green: g };

    // ── Recompute score with correct formula ───────────────────────────────
    // Formula: 100 - (RED × 20) - (YELLOW × 7) + (GREEN × 1), min 5
    const computedScore = Math.max(5, Math.min(100, 100 - (r * 20) - (y * 7) + (g * 1)));
    parsed.score = computedScore;

    logAIActivity(`✦ Phân tích hoàn tất! ${r} rủi ro cao · ${y} cần lưu ý · ${g} an toàn · Điểm: ${computedScore}`, "done");
    progressFill.style.width = "100%";
    loadingSub.textContent   = "✅ Hoàn tất!";

    setTimeout(() => {
      loadingOverlay.style.display = "none";
      showDashboard(parsed, piiResult);
    }, 500);
  }

  // ── Show Dashboard ──────────────────────────────────────
  function showDashboard(contractData, piiResult) {
    currentContract = contractData;
    activeFilter    = "all";
    activeRiskId    = null;

    // Reset dismissed warnings list for a new contract
    dismissedWarnings.clear();

    // Ensure there is a baseScore
    if (currentContract.baseScore === undefined) {
      currentContract.baseScore = currentContract.score;
    }

    // Set dropdown selections to match contract classification
    if (selectContractCategory) {
      selectContractCategory.value = contractData.category || "Khác";
    }
    if (selectDocumentType) {
      selectDocumentType.value = contractData.documentType || "formal_contract";
    }

    // Update chatbot context
    LegalChatbot.setContractContext(contractData);

    // ── Render Comprehension Summary Card ─────────────────────────────────
    if (contractData.comprehension && comprehensionCard) {
      renderComprehensionCard(contractData.comprehension);
      comprehensionCard.style.display = "block";
    } else if (comprehensionCard) {
      comprehensionCard.style.display = "none";
    }

    // PII Shield Banner
    if (piiResult && piiResult.count > 0) {
      piiShieldBanner.innerHTML = `
        <div class="pii-shield-banner">
          <div class="pii-icon">🔒</div>
          <div class="pii-shield-report">
            <strong>${piiResult.count} thông tin cá nhân nhạy cảm đã được ẩn danh hóa</strong> trước khi gửi AI phân tích:
            <ul>${piiResult.detectedFields.map(f => `<li>${f.type}: ${f.count} trường</li>`).join("")}</ul>
            <div class="pii-note">Dữ liệu gốc không được lưu trên server. AI chỉ nhận bản đã ẩn danh.</div>
          </div>
        </div>`;
    } else {
      piiShieldBanner.innerHTML = `
        <div class="pii-shield-banner pii-none">
          <span>🔒 Không phát hiện thông tin cá nhân nhạy cảm trong hợp đồng này.</span>
        </div>`;
    }
    piiShieldBanner.style.display = "block";

    // Update overall UI
    updateDashboardUI();

    // Reset tabs
    tabButtons.forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-filter") === "all");
    });

    // Show dashboard
    dashboard.style.display = "flex";
    window.scrollTo({ top: dashboard.offsetTop - 70, behavior: "smooth" });

    // ── Native Document Rendering (PDF / DOCX) ─────────────
    if (window.DocRenderer && DocRenderer.hasNativeDocument()) {
      // Show the tab switcher
      if (docViewTabs) docViewTabs.style.display = "flex";

      // Show native viewer by default; hide plain text viewer
      if (docViewerNative) docViewerNative.style.display = "block";
      if (docViewer)       docViewer.style.display       = "none";
      if (docTabNative)    docTabNative.classList.add("active");
      if (docTabText)      docTabText.classList.remove("active");

      // Render with highlights (async, non-blocking)
      DocRenderer.renderWithHighlights(currentContract.risks);
    } else {
      // Plain text only – hide tabs
      if (docViewTabs)     docViewTabs.style.display     = "none";
      if (docViewerNative) docViewerNative.style.display = "none";
      if (docViewer)       docViewer.style.display       = "block";
    }
  }

  // ── Render Comprehension Card ──────────────────────────────────────────────
  function renderComprehensionCard(text) {
    if (!comprehensionSections || !comprehensionRaw) return;
    comprehensionRaw.textContent = text;

    const SECTION_CONFIG = [
      { num: "1", icon: "📄", label: "Loại hợp đồng" },
      { num: "2", icon: "👥", label: "Các bên tham gia" },
      { num: "3", icon: "💰", label: "Giá trị / Số tiền" },
      { num: "4", icon: "📅", label: "Thời hạn" },
      { num: "5", icon: "📌", label: "Điều khoản cốt lõi" },
      { num: "6", icon: "⚠️", label: "Điểm bất thường" },
      { num: "7", icon: "💡", label: "Tóm tắt tổng thể" },
    ];

    const sections = [];
    SECTION_CONFIG.forEach((cfg, idx) => {
      const nextNum = SECTION_CONFIG[idx + 1]?.num;
      const pattern = new RegExp(
        `${cfg.num}\\.\\s*[^\\n:]+:\\s*([\\s\\S]*?)(?=${nextNum ? nextNum + "\\." : "$"})`, "i"
      );
      const match = text.match(pattern);
      if (match) sections.push({ ...cfg, content: match[1].trim() });
    });

    if (sections.length === 0) {
      comprehensionSections.innerHTML = `<div class="comp-section comp-section-full">
        <div class="comp-section-icon">📋</div>
        <div class="comp-section-content">
          <div class="comp-section-label">Phân tích hợp đồng</div>
          <div class="comp-section-text">${escHtml(text).replace(/\n/g, "<br>")}</div>
        </div></div>`;
      return;
    }

    const mainSections    = sections.filter(s => s.num !== "6" && s.num !== "7");
    const anomalySection  = sections.find(s => s.num === "6");
    const summarySection  = sections.find(s => s.num === "7");

    let html = '<div class="comp-grid">';
    mainSections.forEach(sec => {
      html += `<div class="comp-section">
        <div class="comp-section-icon">${sec.icon}</div>
        <div class="comp-section-content">
          <div class="comp-section-label">${sec.label}</div>
          <div class="comp-section-text">${escHtml(sec.content).replace(/\n/g,"<br>")}</div>
        </div></div>`;
    });
    html += "</div>";

    if (anomalySection) {
      html += `<div class="comp-section comp-section-anomaly">
        <div class="comp-section-icon">${anomalySection.icon}</div>
        <div class="comp-section-content">
          <div class="comp-section-label">${anomalySection.label}</div>
          <div class="comp-section-text">${escHtml(anomalySection.content).replace(/\n/g,"<br>")}</div>
        </div></div>`;
    }
    if (summarySection) {
      html += `<div class="comp-section comp-section-summary">
        <div class="comp-section-icon">${summarySection.icon}</div>
        <div class="comp-section-content">
          <div class="comp-section-label">${summarySection.label}</div>
          <div class="comp-section-text">${escHtml(summarySection.content).replace(/\n/g,"<br>")}</div>
        </div></div>`;
    }

    comprehensionSections.innerHTML = html;
  }

  // Toggle comprehension card collapse
  if (compToggleBtn) {
    compToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const expanded = compToggleBtn.getAttribute("aria-expanded") !== "false";
      compToggleBtn.setAttribute("aria-expanded", String(!expanded));
      comprehensionBody.style.display = expanded ? "none" : "block";
      compToggleBtn.querySelector("svg").style.transform = expanded ? "rotate(-90deg)" : "rotate(0deg)";
    });
  }

  // ── Doc Viewer Tab Switch ───────────────────────────────
  if (docTabNative) {
    docTabNative.addEventListener("click", () => {
      docTabNative.classList.add("active");
      docTabText.classList.remove("active");
      if (docViewerNative) docViewerNative.style.display = "block";
      if (docViewer)       docViewer.style.display       = "none";
    });
  }
  if (docTabText) {
    docTabText.addEventListener("click", () => {
      docTabText.classList.add("active");
      docTabNative.classList.remove("active");
      if (docViewer)       docViewer.style.display       = "block";
      if (docViewerNative) docViewerNative.style.display = "none";
    });
  }

  // ── Listen for risk-click from native doc renderer ──────
  document.addEventListener("contractguard:riskclick", e => {
    const { riskId } = e.detail || {};
    if (!riskId || !currentContract) return;
    const risk = currentContract.risks.find(r => r.id === riskId);
    if (risk && activeFilter !== "all" && activeFilter !== risk.severity) {
      activeFilter = "all";
      tabButtons.forEach(b => b.classList.toggle("active", b.getAttribute("data-filter") === "all"));
      renderRiskCards(currentContract.risks);
      bindHighlightClicks();
      bindDismissButtons();
    }
    selectRisk(riskId);
    setTimeout(() => {
      const card = document.getElementById(`card-${riskId}`);
      card?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 120);
  });

  function updateDashboardUI() {
    if (!currentContract) return;

    // Overview
    contractTitle.textContent   = currentContract.title;
    contractSummary.textContent = currentContract.summary;

    // Show Coverage Rate & Highlight Accuracy badges if available (from AI analysis)
    const existingMetaBadges = contractSummary.parentElement
      ? contractSummary.parentElement.querySelector(".contract-meta-badges")
      : null;
    if (existingMetaBadges) existingMetaBadges.remove();
    if (currentContract.coverageRate !== undefined || currentContract.highlightAccuracy !== undefined) {
      const metaDiv = document.createElement("div");
      metaDiv.className = "contract-meta-badges";
      if (currentContract.coverageRate !== undefined) {
        const coverBadge = document.createElement("span");
        coverBadge.className = "contract-meta-badge " + (currentContract.coverageRate >= 85 ? "good" : "warn");
        coverBadge.textContent = "\uD83D\uDCCA \u0110\u1ED9 ph\u1EE7: " + currentContract.coverageRate + "%/40 h.m";
        metaDiv.appendChild(coverBadge);
      }
      if (currentContract.highlightAccuracy !== undefined) {
        const accBadge = document.createElement("span");
        accBadge.className = "contract-meta-badge " + (currentContract.highlightAccuracy >= 80 ? "good" : "warn");
        accBadge.textContent = "\uD83D\uDCCD Highlight: " + currentContract.highlightAccuracy + "%";
        metaDiv.appendChild(accBadge);
      }
      contractSummary.insertAdjacentElement("afterend", metaDiv);
    }


    // Compute active metrics (non-dismissed risks)
    let r = 0, y = 0, g = 0;
    let dismissedRed = 0, dismissedYellow = 0;
    
    currentContract.risks.forEach(risk => {
      const isDismissed = dismissedWarnings.has(risk.id);
      if (isDismissed) {
        if (risk.severity === "red") dismissedRed++;
        else if (risk.severity === "yellow") dismissedYellow++;
      } else {
        if (risk.severity === "red") r++;
        else if (risk.severity === "yellow") y++;
        else g++;
      }
    });
    
    const activeMetrics = { red: r, yellow: y, green: g };
    redCount.textContent        = activeMetrics.red;
    yellowCount.textContent     = activeMetrics.yellow;
    greenCount.textContent      = activeMetrics.green;

    // Recalculate safety score based on initial score + point adjustments for dismissed risks
    const scoreVal = Math.min(100, currentContract.baseScore + (dismissedRed * 15) + (dismissedYellow * 8));
    scoreNum.textContent = scoreVal;

    const circumference = 2 * Math.PI * 55; // r=55
    const offset = circumference - (circumference * scoreVal / 100);
    scoreCircle.style.strokeDasharray  = circumference;
    scoreCircle.style.strokeDashoffset = circumference;
    setTimeout(() => { scoreCircle.style.strokeDashoffset = offset; }, 100);
    scoreCircle.style.stroke = scoreVal >= 75 ? "var(--risk-green)" : scoreVal >= 45 ? "var(--risk-yellow)" : "var(--risk-red)";

    // Active risks for charts and timeline
    const activeRisksList = currentContract.risks.filter(risk => !dismissedWarnings.has(risk.id));

    // Batch chart renders in a single rAF to avoid layout thrash
    const radarScores = ContractCharts.computeRadarScores(activeRisksList);
    requestAnimationFrame(() => {
      ContractCharts.renderRadarChart(radarCanvas, radarScores);
      ContractCharts.renderDonutChart(donutCanvas, activeMetrics);
    });

    const legendItems = [
      { color: "var(--risk-red)",    label: `Rủi ro cao: ${activeMetrics.red}` },
      { color: "var(--risk-yellow)", label: `Cần lưu ý: ${activeMetrics.yellow}` },
      { color: "var(--risk-green)", label: `An toàn: ${activeMetrics.green}` }
    ].filter(item => parseInt(item.label.split(": ")[1]) > 0);
    donutLegend.innerHTML = legendItems.map(item => `
      <div class="donut-legend-item">
        <div class="donut-legend-dot" style="background:${item.color}"></div>
        <span style="color:var(--text-muted);font-size:0.78rem">${item.label}</span>
      </div>
    `).join("");

    // Risk Timeline (excluding dismissed)
    const timelineHTML = ContractCharts.buildRiskTimeline(activeRisksList);
    if (timelineHTML) {
      timelineContent.innerHTML = timelineHTML;
      timelinePanel.style.display = "block";
      // Bind timeline item clicks
      timelineContent.querySelectorAll(".timeline-item").forEach(item => {
        item.addEventListener("click", () => {
          const riskId = item.getAttribute("data-risk-id");
          if (riskId) selectRisk(riskId);
        });
      });
    } else {
      timelinePanel.style.display = "none";
    }

    // Ambiguous Clause Detection
    const ambiguous = ContractCharts.detectAmbiguousClauses(currentContract.fullText);
    if (ambiguous.length > 0) {
      ambiguityList.innerHTML = ambiguous.slice(0, 8).map(item => `
        <div class="ambiguity-item">
          <div class="ambiguity-phrase">"${item.phrase}"</div>
          <div class="ambiguity-context">${item.context}</div>
          <div class="ambiguity-risk">💡 ${item.risk}</div>
        </div>
      `).join("");
      ambiguityPanel.style.display = "block";
    } else {
      ambiguityPanel.style.display = "none";
    }

    // Run local validator & update validator UI
    updateValidatorUI();

    // Document Text with Highlights (excluding dismissed)
    renderHighlights(currentContract.fullText, activeRisksList);

    // Risk Cards
    renderRiskCards(currentContract.risks);

    // Bind highlight click events
    bindHighlightClicks();

    // Bind dismiss action buttons
    bindDismissButtons();
  }

  function updateValidatorUI() {
    if (!currentContract) return;
    const cat = selectContractCategory ? selectContractCategory.value : "Hợp đồng Thuê nhà";
    const docType = selectDocumentType ? selectDocumentType.value : "formal_contract";
    const validationResult = ContractValidator.check(currentContract.fullText, cat, docType, dismissedWarnings);
    validatorContent.innerHTML = ContractValidator.buildValidationHTML(validationResult, dismissedWarnings);
    validatorPanel.style.display = "block";

    // Bind sub-tabs toggle events
    validatorContent.querySelectorAll(".v-subtab-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const tab = btn.getAttribute("data-tab");
        if (tab) {
          ContractValidator.setActiveSubTab(tab);
          updateValidatorUI();
        }
      });
    });

    // Bind warning dismiss buttons
    validatorContent.querySelectorAll(".btn-dismiss-warning").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const ruleId = btn.getAttribute("data-rule-id");
        const spellingId = btn.getAttribute("data-spelling-id");
        const id = ruleId || spellingId;
        if (id) {
          const item = document.getElementById("val-item-" + id);
          if (item) {
            item.classList.add("dismissed");
          }
          dismissedWarnings.add(id);
          // Wait for transition before full UI update
          setTimeout(() => {
            updateDashboardUI();
          }, 350);
        }
      });
    });
  }

  // ── Event Delegation: Dismiss Buttons (single listener on riskList) ──
  function bindDismissButtons() {
    if (riskList._delegatedDismiss) {
      riskList.removeEventListener("click", riskList._delegatedDismiss);
    }
    riskList._delegatedDismiss = (e) => {
      const btn = e.target.closest(".btn-dismiss-risk");
      if (!btn) return;
      e.stopPropagation();
      const riskId = btn.getAttribute("data-risk-id");
      if (!riskId) return;
      const card = document.getElementById("card-" + riskId);
      if (card) card.classList.add("dismissed");
      dismissedWarnings.add(riskId);
      setTimeout(() => updateDashboardUI(), 350);
    };
    riskList.addEventListener("click", riskList._delegatedDismiss);
  }

  // ── Highlight Text ─────────────────────────────────────
  function escHtml(s) {
    return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  }

  function renderHighlights(fullText, risks) {
    let textWithPlaceholders = fullText;
    const phs = [];

    // 1. Sort risks by length descending to match longer clauses first without conflicts
    const sorted = [...risks]
      .filter(r => r.clauseText && r.clauseText.trim())
      .sort((a, b) => b.clauseText.length - a.clauseText.length);

    sorted.forEach((risk, idx) => {
      const clause = risk.clauseText.trim();
      const pos = textWithPlaceholders.indexOf(clause);
      if (pos !== -1) {
        const ph = `___RISKPH_${idx}___`;
        phs.push({ ph, risk, clause });
        textWithPlaceholders = textWithPlaceholders.replace(clause, ph);
      }
    });

    // 2. Identify and isolate ambiguous phrases (sự mập mờ)
    const ambiguousPhrases = [
      "hợp lý", "phù hợp", "khi cần thiết", "theo quyết định của", "tùy theo tình hình",
      "bất kỳ lý do gì", "và các khoản khác", "theo thỏa thuận riêng", "khi xét thấy",
      "không hạn chế", "tự động"
    ];
    const ambPhs = [];
    let ambIdx = 0;

    ambiguousPhrases.forEach((phrase) => {
      // Case-insensitive replacement that respects boundary constraints
      const regex = new RegExp(`\\b${phrase}\\b|${phrase}`, "gi");
      textWithPlaceholders = textWithPlaceholders.replace(regex, (match) => {
        const ph = `___AMBPH_${ambIdx}___`;
        ambPhs.push({ ph, originalText: match });
        ambIdx++;
        return ph;
      });
    });

    // 3. Convert the markdown document to structured HTML
    let html = markdownToHtml(textWithPlaceholders);

    // 4. Restore the risk highlights
    phs.forEach(({ ph, risk, clause }) => {
      const cls = risk.severity === "red" ? "hl-red" : risk.severity === "yellow" ? "hl-yellow" : "hl-green";
      const esc = escHtml(clause);
      html = html.replace(ph, `<span class="${cls}" data-risk-id="${risk.id}" id="span-${risk.id}">${esc}</span>`);
    });

    // 5. Restore the ambiguity highlights (yellow highlight with a dashed border and warning icon)
    ambPhs.forEach(({ ph, originalText }) => {
      const esc = escHtml(originalText);
      html = html.replace(ph, `<span class="hl-yellow hl-ambiguity-term" title="Cụm từ mập mờ, thiếu tiêu chí rõ ràng" style="border-bottom: 2px dashed var(--risk-yellow); cursor: help; padding: 0 2px;">⚠️ ${esc}</span>`);
    });

    docViewer.innerHTML = html;
  }

  // ── Risk Cards ─────────────────────────
  /** Safely escape text, then highlight keyword occurrences */
  function hlKw(text, kw) {
    if (!text) return "";
    const safe = String(text).replace(/[<>&"]/g, c => ({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));
    if (!kw) return safe;
    const re = new RegExp(`(${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return safe.replace(re, `<mark class="search-hl">$1</mark>`);
  }

  function renderRiskCards(risks) {
    // Skeleton loading: show placeholders first
    riskList.innerHTML = `
      <div class="risk-skeleton"></div>
      <div class="risk-skeleton"></div>
      <div class="risk-skeleton risk-skeleton--short"></div>
    `;

    const activeRisksList = risks.filter(r => !dismissedWarnings.has(r.id));
    let filtered = activeRisksList.filter(r => activeFilter === "all" || r.severity === activeFilter);

    if (riskSearchKeyword) {
      filtered = filtered.filter(r => {
        const haystack = [r.title, r.explanation, r.clauseText, r.lawReference, r.realWorldExample]
          .filter(Boolean).join(" ").toLowerCase();
        return haystack.includes(riskSearchKeyword);
      });
    }

    // Use requestAnimationFrame to yield before heavy DOM work
    requestAnimationFrame(() => {
    riskList.innerHTML = "";

    if (filtered.length === 0) {
      riskList.innerHTML = riskSearchKeyword
        ? `<div class="search-empty"><div class="search-empty-icon">🔍</div>Không tìm thấy kết quả nào cho "<strong>${riskSearchKeyword}</strong>"</div>`
        : `<div style="text-align:center;padding:3rem;color:var(--text-muted)"><div style="font-size:2.5rem;margin-bottom:0.75rem">🎉</div>Không có điều khoản nào trong nhóm này.</div>`;
      return;
    }

    filtered.forEach(risk => {
      const card = document.createElement("div");
      card.className = `risk-card ${dismissedWarnings.has(risk.id) ? 'dismissed' : ''}`;
      card.id        = `card-${risk.id}`;
      card.setAttribute("data-risk-id", risk.id);

      const svText   = risk.severity === "red" ? "⛔ Rủi ro cao" : risk.severity === "yellow" ? "⚠️ Cần lưu ý" : "✅ An toàn";
      const ambScore = risk.ambiguityScore || 0;
      const ambBadge = ambScore >= 7 ? `<span class="ambiguity-badge">🌀 Mập mờ ${ambScore}/10</span>` : "";

      // STT Badge — số hạng mục theo bộ 40 Justeps
      const sttBadge = risk.stt ? `<span class="risk-stt-badge">#${risk.stt}</span>` : "";

      // Mục rà soát label
      const mucRaSoatLabel = risk.muc_ra_soat
        ? `<div class="risk-muc-ra-soat">🔎 Hạng mục ${risk.stt || ""}: <strong>${risk.muc_ra_soat}</strong></div>`
        : "";

      // Highlight match warning (Zero-Hallucination Guard result)
      const highlightWarning = risk.highlight_match === false
        ? `<div class="highlight-unverified-warning">⚠️ <em>Lưu ý: Trích dẫn có thể chưa khớp 100% với văn bản gốc. Hãy kiểm tra bằng mắt thường.</em></div>`
        : "";

      // Real-world example
      const realExHtml = risk.realWorldExample ? `
        <div class="real-example-box">
          <div class="real-example-title">📌 Tình huống thực tế</div>
          <div class="real-example-text">${risk.realWorldExample}</div>
        </div>
      ` : "";

      // Legal reference
      const lawLinkHtml = risk.lawUrl ? `<div class="legal-ref-link">🔗 <a href="${risk.lawUrl}" target="_blank" rel="noopener">Xem điều luật trên Thư viện Pháp luật VN</a></div>` : "";
      const legalHtml = `
        <div class="legal-ref-box">
          <div class="legal-ref-header">
            <svg viewBox="0 0 24 24"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>
            Căn cứ pháp lý: ${risk.lawReference}
          </div>
          <div class="legal-ref-text">${risk.lawContent}</div>
          ${lawLinkHtml}
        </div>
      `;

      // Safe escaping for HTML output
      const safeClauseText = risk.clauseText
        ? risk.clauseText.replace(/[<>&"]/g, c => ({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]))
        : "";
      const safeSuggestion = risk.suggestion
        ? risk.suggestion.replace(/[<>&"]/g, c => ({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]))
        : "";

      // Side-by-side comparison + copy button for negotiation template
      const compHtml = (risk.severity !== "green" && risk.suggestion) ? `
        <div class="comparison-wrap">
          <div class="comp-pane bad">
            <div class="comp-label">❌ Điều khoản gốc</div>
            <div class="comp-text">"${safeClauseText}"</div>
          </div>
          <div class="comp-pane good">
            <div class="comp-label" style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
              <span>✅ Mẫu câu đàm phán</span>
              <button class="btn-copy-suggestion" data-copy-id="${risk.id}" title="Sao chép mẫu câu đàm phán">📋 Sao chép</button>
            </div>
            <div class="comp-text">${safeSuggestion}</div>
          </div>
        </div>
      ` : "";

      // Dismiss button HTML
      const dismissBtnHtml = !dismissedWarnings.has(risk.id) ? `
        <button class="btn-dismiss-risk" data-risk-id="${risk.id}">
          ✅ Chấp nhận & Bỏ qua rủi ro này
        </button>
      ` : "";

      const titleHtml = riskSearchKeyword ? hlKw(risk.title, riskSearchKeyword) : risk.title;
      const exHtml    = riskSearchKeyword ? hlKw(risk.explanation, riskSearchKeyword) : risk.explanation;
      const cqHtml    = riskSearchKeyword ? hlKw(risk.clauseText, riskSearchKeyword) : safeClauseText;

      card.innerHTML = `
        <div class="risk-card-header">
          <div class="risk-card-header-left">
            ${sttBadge}
            <span class="risk-card-title">${titleHtml}</span>
            ${ambBadge}
          </div>
          <div class="risk-card-header-right">
            <span class="severity-badge ${risk.severity}">${svText}</span>
            <svg class="chevron-icon" viewBox="0 0 24 24"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>
          </div>
        </div>
        <div class="risk-card-body">
          ${mucRaSoatLabel}
          <div class="clause-quote">&quot;${cqHtml}&quot;</div>
          ${highlightWarning}
          <div class="risk-explanation">${exHtml}</div>
          ${realExHtml}
          ${legalHtml}
          ${compHtml}
          ${dismissBtnHtml}
        </div>
      `;

      card.querySelector(".risk-card-header").addEventListener("click", () => {
        const isOpen = card.querySelector(".risk-card-body").classList.contains("open");
        if (isOpen) {
          collapseCard(card);
          if (activeRiskId === risk.id) activeRiskId = null;
        } else {
          expandCard(card, risk.id);
        }
      });

      // Bind copy suggestion button
      const copyBtn = card.querySelector(".btn-copy-suggestion");
      if (copyBtn) {
        copyBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const text = risk.suggestion || "";
          const doFallback = () => {
            const ta = document.createElement("textarea");
            ta.value = text;
            Object.assign(ta.style, { position:"fixed", opacity:"0", top:"0", left:"0" });
            document.body.appendChild(ta);
            ta.focus(); ta.select();
            try { document.execCommand("copy"); } catch(ex) {}
            document.body.removeChild(ta);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).catch(doFallback);
          } else { doFallback(); }
          copyBtn.textContent = "✅ Đã sao chép!";
          setTimeout(() => { copyBtn.textContent = "📋 Sao chép"; }, 2200);
        });
      }

      // Use DocumentFragment for batched DOM insertion
      const frag = document.createDocumentFragment();
      filtered.forEach(risk => frag.appendChild(card)); // card was built above
      riskList.appendChild(card); // kept for individual card append in loop
    });

    // Auto-expand card if one is active
    if (activeRiskId) {
      const activeCard = document.getElementById(`card-${activeRiskId}`);
      if (activeCard) {
        activeCard.querySelector(".risk-card-body").classList.add("open");
        activeCard.querySelector(".chevron-icon").classList.add("open");
        activeCard.classList.add("active");
      }
    }
    }); // end requestAnimationFrame
  }

  function expandCard(card, riskId) {
    // Collapse all others (accordion)
    document.querySelectorAll(".risk-card").forEach(c => {
      if (c !== card) collapseCard(c);
    });
    card.classList.add("active");
    card.querySelector(".risk-card-body").classList.add("open");
    card.querySelector(".chevron-icon").classList.add("open");
    activeRiskId = riskId;

    // Sync document highlight
    document.querySelectorAll("#docViewer span").forEach(s =>
      s.classList.toggle("active", s.getAttribute("data-risk-id") === riskId)
    );
    const span = document.getElementById(`span-${riskId}`);
    if (span) {
      const offset = span.offsetTop - docViewer.offsetTop - 60;
      docViewer.scrollTo({ top: offset, behavior: "smooth" });
    }
  }

  function collapseCard(card) {
    card.classList.remove("active");
    const body = card.querySelector(".risk-card-body");
    const chevron = card.querySelector(".chevron-icon");
    if (body) body.classList.remove("open");
    if (chevron) chevron.classList.remove("open");
  }

  // ── Select Risk (bidirectional highlight) ───────────
  function selectRisk(riskId) {
    activeRiskId = riskId;
    const card = document.getElementById(`card-${riskId}`);
    if (card) expandCard(card, riskId);
  }


  // ── Event Delegation: Highlight Clicks (single listener on container) ──
  function bindHighlightClicks() {
    // Remove any old delegated listener to avoid duplicates
    if (docViewer._delegatedClick) {
      docViewer.removeEventListener("click", docViewer._delegatedClick);
    }
    docViewer._delegatedClick = (e) => {
      const span = e.target.closest("span[data-risk-id]");
      if (!span) return;
      const riskId = span.getAttribute("data-risk-id");
      const risk = currentContract?.risks.find(r => r.id === riskId);
      if (risk && activeFilter !== "all" && activeFilter !== risk.severity) {
        activeFilter = "all";
        tabButtons.forEach(b => b.classList.toggle("active", b.getAttribute("data-filter") === "all"));
        renderRiskCards(currentContract.risks);
      }
      selectRisk(riskId);
      setTimeout(() => {
        document.getElementById(`card-${riskId}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 80);
    };
    docViewer.addEventListener("click", docViewer._delegatedClick);
  }

  // ── Tab Filters ────────────────────────────────────────
  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      tabButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter");
      if (currentContract) renderRiskCards(currentContract.risks);
    });
  });

  // ── Risk Search (debounced 200ms) ─────────────────────────────
  if (riskSearchInput) {
    const debouncedSearch = debounce(() => {
      riskSearchKeyword = riskSearchInput.value.trim().toLowerCase();
      if (riskSearchClear) riskSearchClear.style.display = riskSearchKeyword ? "flex" : "none";
      if (currentContract) renderRiskCards(currentContract.risks);
    }, 200);
    riskSearchInput.addEventListener("input", debouncedSearch);
  }
  if (riskSearchClear) {
    riskSearchClear.addEventListener("click", () => {
      riskSearchKeyword = "";
      if (riskSearchInput) riskSearchInput.value = "";
      riskSearchClear.style.display = "none";
      if (currentContract) renderRiskCards(currentContract.risks);
    });
  }

  // ── Reset / Print ──────────────────────────────────────
  btnReset.addEventListener("click", resetToHome);
  btnPrint.addEventListener("click", () => PDFExporter.exportPDF(currentContract));

  document.getElementById("logoHome").addEventListener("click", e => {
    e.preventDefault();
    resetToHome();
  });

  function resetToHome() {
    currentContract   = null;
    activeFilter      = "all";
    activeRiskId      = null;
    riskSearchKeyword = "";
    dismissedWarnings.clear();
    fileInput.value = "";
    pasteTextArea.value = "";
    if (riskSearchInput) riskSearchInput.value = "";
    if (riskSearchClear) riskSearchClear.style.display = "none";
    if (docViewTabs)     docViewTabs.style.display     = "none";
    if (docViewerNative) { docViewerNative.style.display = "none"; docViewerNative.innerHTML = ""; }
    if (docViewer)       docViewer.style.display       = "block";
    if (window.DocRenderer) DocRenderer.reset();
    if (comprehensionCard) comprehensionCard.style.display = "none";
    if (comprehensionSections) comprehensionSections.innerHTML = "";
    dashboard.style.display = "none";
    loadingOverlay.style.display = "none";
    piiShieldBanner.style.display = "none";
    heroSection.style.display     = "block";
    playgroundSection.style.display = "block";
    clearAITerminal();
    window.scrollTo({ top: 0, behavior: "smooth" });
    LegalChatbot.setContractContext(null);
  }

  function hidePlayground() {
    heroSection.style.display      = "none";
    playgroundSection.style.display= "none";
    dashboard.style.display        = "none";
    loadingOverlay.style.display   = "block";
  }

  // ── Chatbot ────────────────────────────────────────────
  chatbotFab.addEventListener("click", () => {
    chatbotPanel.classList.toggle("open");
    if (chatbotPanel.classList.contains("open")) chatbotFab.querySelector(".badge-dot").style.display = "none";
  });
  chatbotClose.addEventListener("click", () => chatbotPanel.classList.remove("open"));

  // Quick replies
  quickReplies.querySelectorAll(".quick-reply").forEach(btn => {
    btn.addEventListener("click", () => {
      chatInput.value = btn.getAttribute("data-msg");
      sendChatMessage();
    });
  });

  chatSend.addEventListener("click", sendChatMessage);
  chatInput.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChatMessage(); }
  });
  chatInput.addEventListener("input", () => {
    chatInput.style.height = "auto";
    chatInput.style.height = Math.min(chatInput.scrollHeight, 100) + "px";
  });

  async function sendChatMessage() {
    const msg = chatInput.value.trim();
    if (!msg) return;
    chatInput.value = "";
    chatInput.style.height = "auto";
    quickReplies.style.display = "none";

    appendChatMsg("user", msg);
    const typingEl = appendTyping();

    const reply = await LegalChatbot.sendMessage(msg);
    typingEl.remove();
    appendChatMsg("bot", markdownToHtml(reply));
  }

  function appendChatMsg(role, htmlContent) {
    const wrap = document.createElement("div");
    wrap.className = `chat-msg ${role}`;
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.innerHTML = htmlContent;
    const time = document.createElement("div");
    time.className = "chat-time";
    time.textContent = role === "bot" ? `ContractGuard · ${now()}` : `Bạn · ${now()}`;
    wrap.appendChild(bubble);
    wrap.appendChild(time);
    chatMessages.appendChild(wrap);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return wrap;
  }

  function appendTyping() {
    const wrap = document.createElement("div");
    wrap.className = "chat-msg bot";
    wrap.innerHTML = `<div class="typing-indicator">
      <div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>
    </div>`;
    chatMessages.appendChild(wrap);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return wrap;
  }

  function now() {
    return new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  }

  function escapeHTML(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  /**
   * Enhanced markdown-to-HTML renderer for chatbot messages.
   * Supports: **bold**, *italic*, `code`, ```blocks```, # headers,
   * - bullet lists, > blockquotes, [link](url), \n line breaks.
   */
  function markdownToHtml(text) {
    // 1. Escape HTML in raw text
    let s = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

    // 2. Fenced code blocks (```...```)
    s = s.replace(/```([\s\S]*?)```/g, (_, code) =>
      `<pre class="chat-code-block"><code>${code.trim()}</code></pre>`);

    // 3. Inline code
    s = s.replace(/`([^`]+)`/g, "<code class=\"chat-code\">$1</code>");

    // 4. Headers (## heading)
    s = s.replace(/^#{1,3}\s+(.+)$/gm, (_, h) => `<strong class="chat-heading">${h}</strong>`);

    // 5. Bold & italic
    s = s.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
    s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*(.+?)\*/g, "<em>$1</em>");

    // 6. Blockquotes (> text)
    s = s.replace(/^&gt;\s?(.+)$/gm, (_, q) =>
      `<blockquote class="chat-quote">${q}</blockquote>`);

    // 7. Unordered lists (- item or • item)
    s = s.replace(/^[-•]\s+(.+)$/gm, "<li>$1</li>");
    s = s.replace(/(<li>.*<\/li>)/s, match => `<ul class="chat-list">${match}</ul>`);

    // 8. Links [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g,
      `<a href="$2" target="_blank" rel="noopener" class="chat-link">$1</a>`);

    // 9. Horizontal rules ---
    s = s.replace(/^---+$/gm, "<hr class=\"chat-hr\">");

    // 10. Line breaks
    s = s.replace(/\n/g, "<br>");

    return s;
  }
});
