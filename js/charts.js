/**
 * ContractGuard AI - Charts & Visual Analytics Engine
 * Pure Canvas API — no external CDN dependencies.
 * Renders: Radar Chart (6-axis risk), Donut Chart, Risk Timeline, Ambiguous Clause Detector.
 */

const ContractCharts = (() => {

  // ─── Radar Chart ───────────────────────────────────────────────────────────
  /**
   * Render a 6-axis radar chart on a canvas element.
   * @param {HTMLCanvasElement} canvas
   * @param {Object} scores - { financial, legal, ambiguity, userRights, penalties, unilateral }  each 0-10
   */
  function renderRadarChart(canvas, scores) {
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width || canvas.offsetWidth || 400;
    const cssH = rect.height || canvas.offsetHeight || 340;
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    ctx.scale(dpr, dpr);

    const CX = cssW / 2;
    const CY = cssH / 2;
    const R = Math.min(CX, CY) * 0.65;

    const labels = ["Tài chính", "Pháp lý", "Điều khoản\nMập mờ", "Quyền lợi\nNgười dùng", "Điều khoản\nPhạt", "Đơn phương\nChấm dứt"];
    const keys = ["financial", "legal", "ambiguity", "userRights", "penalties", "unilateral"];
    const N = labels.length;

    ctx.clearRect(0, 0, cssW, cssH);

    // Dynamic colors based on theme
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const gridColor = isLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)";
    const fillColor = isLight ? "rgba(0,0,0,0.01)" : "rgba(255,255,255,0.02)";
    const axisColor = isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.12)";

    // Draw background grid rings
    for (let level = 1; level <= 5; level++) {
      const r = (R * level) / 5;
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const angle = (2 * Math.PI * i) / N - Math.PI / 2;
        const x = CX + r * Math.cos(angle);
        const y = CY + r * Math.sin(angle);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.stroke();
      if (level % 2 === 0) {
        ctx.fillStyle = fillColor;
        ctx.fill();
      }
    }

    // Draw axis lines
    for (let i = 0; i < N; i++) {
      const angle = (2 * Math.PI * i) / N - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(CX + R * Math.cos(angle), CY + R * Math.sin(angle));
      ctx.strokeStyle = axisColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw data polygon
    const dataPoints = keys.map((key, i) => {
      const val = Math.max(0, Math.min(10, scores[key] || 0));
      const r = (R * val) / 10;
      const angle = (2 * Math.PI * i) / N - Math.PI / 2;
      return { x: CX + r * Math.cos(angle), y: CY + r * Math.sin(angle) };
    });

    ctx.beginPath();
    dataPoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    const cssStyle = getComputedStyle(document.documentElement);
    const primaryColor = cssStyle.getPropertyValue('--primary').trim() || (isLight ? '#B91C1C' : '#DC2626');
    const primaryLightColor = cssStyle.getPropertyValue('--primary-light').trim() || (isLight ? '#991B1B' : '#EF4444');
    const secondaryColor = cssStyle.getPropertyValue('--secondary').trim() || (isLight ? '#B45309' : '#E2B653');
    const textMutedColor = cssStyle.getPropertyValue('--text-muted').trim() || (isLight ? '#6E5C5C' : '#A39696');

    const grad = ctx.createRadialGradient(CX, CY, 0, CX, CY, R);
    grad.addColorStop(0, "rgba(220, 38, 38, 0.45)");
    grad.addColorStop(1, "rgba(226, 182, 83, 0.15)");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw data points
    dataPoints.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, 2 * Math.PI);
      ctx.fillStyle = primaryLightColor;
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Draw labels
    ctx.font = "bold 10px Inter, sans-serif";
    ctx.fillStyle = textMutedColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    labels.forEach((label, i) => {
      const angle = (2 * Math.PI * i) / N - Math.PI / 2;
      const labelR = R + 28;
      const lx = CX + labelR * Math.cos(angle);
      const ly = CY + labelR * Math.sin(angle);
      const lines = label.split("\n");
      lines.forEach((line, li) => {
        ctx.fillText(line, lx, ly + (li - (lines.length - 1) / 2) * 13);
      });
    });

    // Draw score values on axes
    ctx.font = "9px Inter, sans-serif";
    ctx.fillStyle = isLight ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.4)";
    keys.forEach((key, i) => {
      const val = Math.round(scores[key] || 0);
      const r = (R * (scores[key] || 0)) / 10 + 10;
      const angle = (2 * Math.PI * i) / N - Math.PI / 2;
      ctx.fillText(val + "/10", CX + r * Math.cos(angle), CY + r * Math.sin(angle));
    });
  }

  // ─── Donut Chart ───────────────────────────────────────────────────────────
  /**
   * Render a donut chart showing Red/Yellow/Green distribution.
   * @param {HTMLCanvasElement} canvas
   * @param {{ red, yellow, green }} metrics
   */
  function renderDonutChart(canvas, metrics) {
    const ctx = canvas.getContext("2d");
    const DPR = window.devicePixelRatio || 1;
    const SIZE = 220;
    canvas.width = SIZE * DPR;
    canvas.height = SIZE * DPR;
    canvas.style.width = SIZE + "px";
    canvas.style.height = SIZE + "px";
    ctx.scale(DPR, DPR);

    const CX = SIZE / 2, CY = SIZE / 2, R = 85, INNER_R = 55;
    const total = metrics.red + metrics.yellow + metrics.green || 1;
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const cssStyle = getComputedStyle(document.documentElement);
    
    const redColor = cssStyle.getPropertyValue('--risk-red').trim() || (isLight ? '#DC2626' : '#F87171');
    const yellowColor = cssStyle.getPropertyValue('--risk-yellow').trim() || (isLight ? '#D97706' : '#FBBF24');
    const greenColor = cssStyle.getPropertyValue('--risk-green').trim() || (isLight ? '#15803D' : '#34D399');
    
    const bgInnerColor = cssStyle.getPropertyValue('--bg-surface').trim() || (isLight ? "#FFFFFF" : "#171010");
    const centerTextColor = cssStyle.getPropertyValue('--text-main').trim() || (isLight ? "#331A1A" : "#FAF6F0");
    const centerSubColor = cssStyle.getPropertyValue('--text-muted').trim() || (isLight ? "#6E5C5C" : "#A39696");

    const slices = [
      { val: metrics.red, color: redColor, label: "Rủi ro cao" },
      { val: metrics.yellow, color: yellowColor, label: "Cần lưu ý" },
      { val: metrics.green, color: greenColor, label: "An toàn" }
    ].filter(s => s.val > 0);

    ctx.clearRect(0, 0, SIZE, SIZE);
    let startAngle = -Math.PI / 2;
    slices.forEach(slice => {
      const sweepAngle = (slice.val / total) * 2 * Math.PI;
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.arc(CX, CY, R, startAngle, startAngle + sweepAngle);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();
      startAngle += sweepAngle;
    });

    ctx.beginPath();
    ctx.arc(CX, CY, INNER_R, 0, 2 * Math.PI);
    ctx.fillStyle = bgInnerColor;
    ctx.fill();

    // Center text
    ctx.font = `bold 28px Outfit, sans-serif`;
    ctx.fillStyle = centerTextColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(total, CX, CY - 8);
    ctx.font = "10px Inter, sans-serif";
    ctx.fillStyle = centerSubColor;
    ctx.fillText("điều khoản", CX, CY + 12);
  }

  // ─── Risk Timeline ──────────────────────────────────────────────────────────
  /**
   * Build Risk Timeline HTML grouped into contract lifecycle phases.
   * @param {Array} risks
   * @returns {string} HTML string
   */
  function buildRiskTimeline(risks) {
    const phases = [
      { id: "signing", label: "Giai đoạn Ký kết", icon: "✍️", keywords: ["đặt cọc", "ký", "hiệu lực", "giao kết", "phí", "thẩm định"] },
      { id: "using", label: "Giai đoạn Sử dụng", icon: "🏠", keywords: ["thuê", "sử dụng", "tiền điện", "tiền nước", "nội quy", "bảo trì", "sửa chữa"] },
      { id: "termination", label: "Giai đoạn Chấm dứt", icon: "🚪", keywords: ["chấm dứt", "đơn phương", "tịch thu", "hoàn trả", "vi phạm", "phạt"] }
    ];

    return phases.map(phase => {
      const phaseRisks = risks.filter(r => {
        const text = (r.clauseText + " " + r.title + " " + r.explanation).toLowerCase();
        return phase.keywords.some(kw => text.includes(kw));
      });

      if (phaseRisks.length === 0) return "";

      const items = phaseRisks.map(risk => `
        <div class="timeline-item timeline-${risk.severity}" data-risk-id="${risk.id}">
          <div class="timeline-dot"></div>
          <div class="timeline-content">
            <span class="timeline-title">${risk.title}</span>
            <span class="timeline-badge severity-${risk.severity}">${risk.severity === "red" ? "⛔ Rủi ro cao" : risk.severity === "yellow" ? "⚠️ Cần lưu ý" : "✅ An toàn"}</span>
          </div>
        </div>
      `).join("");

      return `
        <div class="timeline-phase">
          <div class="timeline-phase-header">${phase.icon} ${phase.label}</div>
          <div class="timeline-items">${items}</div>
        </div>
      `;
    }).join("");
  }

  // ─── Ambiguous Clause Detector ─────────────────────────────────────────────
  /**
   * Scan contract text for legally ambiguous Vietnamese language patterns.
   * @param {string} text
   * @returns {Array} list of { phrase, position, context, risk }
   */
  const ambiguousTerms = [
    { phrase: /hợp lý/gi, risk: "Từ 'hợp lý' không có định nghĩa pháp lý cụ thể, dễ bị bên có quyền lực hơn diễn giải tùy ý." },
    { phrase: /phù hợp/gi, risk: "Từ 'phù hợp' mơ hồ và chủ quan, có thể gây tranh chấp về tiêu chí đánh giá." },
    { phrase: /khi cần thiết/gi, risk: "Cụm 'khi cần thiết' không xác định rõ điều kiện, tạo khoảng trống pháp lý nguy hiểm." },
    { phrase: /theo quyết định của/gi, risk: "Điều khoản trao toàn quyền quyết định cho một bên mà không cần thông báo hoặc thỏa thuận." },
    { phrase: /tùy theo tình hình/gi, risk: "Cụm từ mơ hồ, không xác định tiêu chí hay tình huống cụ thể." },
    { phrase: /bất kỳ lý do gì/gi, risk: "Không giới hạn phạm vi áp dụng, cho phép lạm dụng quyền hạn không kiểm soát được." },
    { phrase: /và các khoản khác/gi, risk: "Cụm mở 'và các khoản khác' che giấu nghĩa vụ chưa xác định, có thể bị thêm sau." },
    { phrase: /theo thỏa thuận riêng/gi, risk: "Không rõ thỏa thuận riêng là gì, dễ gây tranh chấp về nội dung phụ lục bất lợi." },
    { phrase: /khi xét thấy/gi, risk: "Quyết định chủ quan đơn phương, không có tiêu chí khách quan để kiểm soát." },
    { phrase: /không hạn chế/gi, risk: "Quyền không bị hạn chế có thể tạo rủi ro lạm quyền nghiêm trọng." },
    { phrase: /tự động/gi, risk: "Điều khoản 'tự động' (tự động gia hạn, tự động trừ tiền) cần được ghi rõ điều kiện và thông báo trước." }
  ];

  function detectAmbiguousClauses(text) {
    if (!text) return [];
    const results = [];
    ambiguousTerms.forEach(({ phrase, risk }) => {
      let match;
      phrase.lastIndex = 0;
      while ((match = phrase.exec(text)) !== null) {
        const start = Math.max(0, match.index - 60);
        const end = Math.min(text.length, match.index + match[0].length + 60);
        results.push({
          phrase: match[0],
          position: match.index,
          context: "..." + text.slice(start, end) + "...",
          risk
        });
      }
    });
    return results;
  }

  /**
   * Compute radar scores from risk array for the 6-axis chart.
   * @param {Array} risks
   * @returns {Object} scores
   */
  function computeRadarScores(risks) {
    const count = (keywords, targetRisks) => {
      return targetRisks.filter(r => {
        const combined = (r.clauseText + r.explanation + r.title + (r.lawReference || "")).toLowerCase();
        return keywords.some(kw => combined.includes(kw));
      }).length;
    };

    const total = Math.max(risks.length, 1);
    const redRisks = risks.filter(r => r.severity === "red");

    const financial = Math.min(10, Math.round((count(["tiền", "phí", "giá", "lãi suất", "phạt", "cọc", "điện", "nước", "kWh"], redRisks) / total) * 20 + 1));
    const legal = Math.min(10, Math.round((count(["luật", "điều khoản", "vi phạm", "pháp lý", "bộ luật", "nghị định"], risks) / total) * 15 + 1));
    const ambiguity = Math.min(10, Math.round((count(["hợp lý", "phù hợp", "khi cần", "tùy theo", "bất kỳ", "tự động"], risks) / total) * 20 + 1));
    const userRights = Math.min(10, Math.round(10 - (count(["quyền", "lợi ích", "bảo vệ", "hoàn trả"], risks) / total) * 12));
    const penalties = Math.min(10, Math.round((count(["phạt", "vi phạm", "chậm trả", "trễ hạn", "phạt vi phạm"], redRisks) / total) * 25 + 1));
    const unilateral = Math.min(10, Math.round((count(["đơn phương", "không cần đồng ý", "không cần thông báo", "quyền của bên a", "tịch thu"], redRisks) / total) * 25 + 1));

    return { financial, legal, ambiguity, userRights, penalties, unilateral };
  }

  return { renderRadarChart, renderDonutChart, buildRiskTimeline, detectAmbiguousClauses, computeRadarScores };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = ContractCharts;
} else {
  window.ContractCharts = ContractCharts;
}
