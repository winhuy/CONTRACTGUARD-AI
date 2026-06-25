/**
 * ContractGuard AI — PDF Export Module v3.0
 * Builds a styled <div> element directly (no full HTML doc wrapper)
 * and passes it to html2pdf.js for rendering.
 */

const PDFExporter = (() => {

  // ─── Helpers ────────────────────────────────────────────
  function esc(s = "") {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function severityMeta(s) {
    if (s === "red")    return { label: "⛔ Rủi ro cao",  bg: "#FFF1F2", border: "#EF4444", text: "#991B1B", badge: "#EF4444" };
    if (s === "yellow") return { label: "⚠️ Cần lưu ý",   bg: "#FFFBEB", border: "#F59E0B", text: "#92400E", badge: "#D97706" };
    return                     { label: "✅ An toàn",      bg: "#F0FDF4", border: "#10B981", text: "#065F46", badge: "#059669" };
  }

  function scoreColor(n) {
    return n >= 75 ? "#059669" : n >= 45 ? "#D97706" : "#DC2626";
  }
  function scoreLabel(n) {
    return n >= 75 ? "An toàn" : n >= 45 ? "Cần xem lại" : "Rủi ro cao";
  }

  function nowStr() {
    return new Date().toLocaleString("vi-VN", {
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit"
    });
  }

  // ─── Section builders (return HTML strings) ─────────────

  function buildCover(data) {
    const sc = scoreColor(data.score);
    const sl = scoreLabel(data.score);
    return `
      <div style="background:linear-gradient(135deg,#B91C1C 0%,#92400E 100%);color:#fff;
                  padding:32px 36px;border-radius:14px;margin-bottom:28px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:20px;">
          <div style="flex:1;">
            <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;
                        color:#FEF3C7;font-weight:700;margin-bottom:10px;">
              ContractGuard AI · Báo cáo Rà soát Hợp đồng
            </div>
            <div style="font-size:20px;font-weight:800;line-height:1.35;margin-bottom:10px;">
              ${esc(data.title)}
            </div>
            <div style="font-size:11px;color:#CBD5E1;margin-bottom:5px;">
              📁 Loại: ${esc(data.category || "Hợp đồng Dân sự")}
            </div>
            <div style="font-size:10px;color:#94A3B8;">
              🕒 Thời điểm phân tích: ${nowStr()}
            </div>
          </div>
          <div style="text-align:center;background:rgba(255,255,255,0.12);
                      border:2px solid rgba(255,255,255,0.2);border-radius:14px;
                      padding:18px 26px;min-width:110px;flex-shrink:0;">
            <div style="font-size:44px;font-weight:900;line-height:1;color:${sc === "#059669" ? "#34D399" : sc === "#D97706" ? "#FCD34D" : "#FCA5A5"};">
              ${data.score}
            </div>
            <div style="font-size:9px;color:#CBD5E1;margin-top:3px;">/ 100 ĐIỂM</div>
            <div style="font-size:11px;font-weight:700;margin-top:6px;color:${sc === "#059669" ? "#34D399" : sc === "#D97706" ? "#FCD34D" : "#FCA5A5"};">
              ${sl}
            </div>
          </div>
        </div>
        <div style="margin-top:20px;background:rgba(255,255,255,0.08);border-radius:10px;
                    padding:14px 18px;border-left:4px solid #818CF8;">
          <div style="font-size:10px;font-weight:700;color:#A5B4FC;margin-bottom:5px;">
            💡 Nhận định tổng thể từ AI
          </div>
          <div style="font-size:11px;color:#E2E8F0;line-height:1.7;">${esc(data.summary)}</div>
        </div>
      </div>`;
  }

  function buildStats(metrics, score) {
    const sc = scoreColor(score);
    return `
      <div style="margin-bottom:24px; break-inside: avoid; page-break-inside: avoid;">
        <div style="font-size:13px;font-weight:800;color:#1E2A3C;margin-bottom:14px;
                    padding-bottom:8px;border-bottom:2px solid #E5E7EB;">
          📊 Tổng quan Kết quả Rà soát
        </div>
        <div style="display:flex;gap:12px;margin-bottom:16px;">
          ${[
            { n: score,             label: "Điểm an toàn", sub: scoreLabel(score), bg: "#F0FDF4", bc: sc,      tc: sc },
            { n: metrics.red||0,    label: "Rủi ro cao",   sub: "⛔ Xử lý ngay",   bg: "#FFF1F2", bc: "#EF4444", tc: "#DC2626" },
            { n: metrics.yellow||0, label: "Cần lưu ý",    sub: "⚠️ Thương lượng", bg: "#FFFBEB", bc: "#F59E0B", tc: "#D97706" },
            { n: metrics.green||0,  label: "An toàn",      sub: "✅ Điều khoản tốt",bg: "#F0FDF4", bc: "#10B981", tc: "#059669" }
          ].map(item => `
            <div style="background:${item.bg};border:1px solid ${item.bc}80;border-radius:12px;
                        padding:14px;text-align:center;flex:1;">
              <div style="font-size:30px;font-weight:900;color:${item.tc};line-height:1;">${item.n}</div>
              <div style="font-size:9px;font-weight:600;color:#6B7280;margin-top:3px;">${item.label}</div>
              <div style="font-size:9px;font-weight:700;color:${item.tc};margin-top:5px;">${item.sub}</div>
            </div>`).join("")}
        </div>
      </div>`;
  }

  function buildDistBar(metrics) {
    const total = (metrics.red||0) + (metrics.yellow||0) + (metrics.green||0);
    if (!total) return "";
    const rp = Math.round(metrics.red/total*100);
    const yp = Math.round(metrics.yellow/total*100);
    const gp = 100 - rp - yp;
    const seg = (w, bg, label) => w > 0
      ? `<div style="width:${w}%;background:${bg};display:flex;align-items:center;justify-content:center;height:100%;">
           <span style="font-size:9px;color:#fff;font-weight:700;">${label}</span>
         </div>` : "";
    return `
      <div style="margin-bottom:20px; break-inside: avoid; page-break-inside: avoid;">
        <div style="font-size:11px;font-weight:600;color:#374151;margin-bottom:8px;">
          Phân phối rủi ro tổng quan
        </div>
        <div style="display:flex;border-radius:8px;overflow:hidden;height:22px;">
          ${seg(rp,"#EF4444",`${rp}% Rủi ro`)}
          ${seg(yp,"#F59E0B",`${yp}% Lưu ý`)}
          ${seg(gp,"#10B981",`${gp}% An toàn`)}
        </div>
      </div>`;
  }

  function buildRadarTable(risks) {
    const dims = [
      { key: "Tài chính",   kw: ["phạt","lãi","phí","tiền","giá","cọc","thanh toán","chi phí"] },
      { key: "Quyền lợi",   kw: ["quyền","lợi","bảo vệ","nghĩa vụ","trách nhiệm"] },
      { key: "Chấm dứt HĐ", kw: ["chấm dứt","hủy","kết thúc","thanh lý","đơn phương"] },
      { key: "Bồi thường",  kw: ["bồi thường","thiệt hại","bồi hoàn","phạt vi phạm"] },
      { key: "Pháp lý",     kw: ["pháp lý","tranh chấp","tòa án","điều luật","vi phạm"] },
      { key: "Tính minh bạch", kw: ["mập mờ","không rõ","tùy ý","theo ý","khi cần","không xác định"] },
    ];
    const scores = dims.map(d => {
      let cnt = 0;
      risks.forEach(r => {
        if (r.severity !== "green") {
          const txt = (r.title+" "+r.explanation+" "+(r.clauseText||"")).toLowerCase();
          if (d.kw.some(k => txt.includes(k))) cnt++;
        }
      });
      return { key: d.key, score: Math.max(20, 100 - cnt * 22) };
    });
    return `
      <div style="margin-bottom:22px; break-inside: avoid; page-break-inside: avoid;">
        <div style="font-size:11px;font-weight:600;color:#374151;margin-bottom:10px;">
          Đánh giá rủi ro 6 chiều
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:10px;border-radius:8px;overflow:hidden;border:1px solid #E5E7EB;">
          <thead>
            <tr style="background:#F9FAFB;">
              <th style="padding:10px 14px;text-align:left;color:#4B5563;font-weight:700;border-bottom:1px solid #E5E7EB;">Chiều đánh giá</th>
              <th style="padding:10px 14px;color:#4B5563;font-weight:700;border-bottom:1px solid #E5E7EB;width:200px;">Mức độ an toàn</th>
              <th style="padding:10px 14px;text-align:center;color:#4B5563;font-weight:700;border-bottom:1px solid #E5E7EB;width:55px;">Điểm</th>
            </tr>
          </thead>
          <tbody>
            ${scores.map((d,i) => {
              const bc = d.score >= 70 ? "#10B981" : d.score >= 40 ? "#F59E0B" : "#EF4444";
              return `
                <tr style="background:${i%2===0?"#FAFAFA":"#FFFFFF"};border-bottom:1px solid #F1F5F9;">
                  <td style="padding:10px 14px;color:#1F2937;font-weight:600;">${d.key}</td>
                  <td style="padding:10px 14px;vertical-align:middle;">
                    <div style="background:#E5E7EB;border-radius:6px;height:8px;overflow:hidden;width:100%;">
                      <div style="width:${d.score}%;background:${bc};height:100%;border-radius:6px;"></div>
                    </div>
                  </td>
                  <td style="padding:10px 14px;text-align:center;font-weight:800;color:${bc};font-size:11px;">${d.score}</td>
                </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>`;
  }

  function buildChecklist(risks) {
    const highs = risks.filter(r => r.severity === "red");
    if (!highs.length) return "";
    return `
      <div style="margin-bottom:28px; break-inside: avoid; page-break-inside: avoid;">
        <div style="background:#FFF1F2;border:1px solid #FECACA;border-radius:12px;padding:18px 20px;">
          <div style="font-size:13px;font-weight:800;color:#991B1B;margin-bottom:14px;display:flex;align-items:center;gap:6px;">
            ⚡ Checklist hành động khẩn cấp — ${highs.length} vấn đề cần xử lý trước khi ký
          </div>
          ${highs.map((r,i) => `
            <div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:8px;
                        padding:12px 14px;background:#fff;border-radius:8px;border:1px solid #FEE2E2;">
              <div style="min-width:20px;height:20px;border-radius:50%;background:#EF4444;color:#fff;
                          display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:10px;font-weight:800;">
                ${i+1}
              </div>
              <div style="flex:1;">
                <div style="font-size:11px;font-weight:700;color:#991B1B;margin-bottom:3px;">
                  ${esc(r.title)}
                </div>
                <div style="font-size:10px;color:#7F1D1D;line-height:1.5;">
                  ${r.suggestion
                    ? "→ " + esc(r.suggestion.substring(0,150)) + (r.suggestion.length>150?"...":"")
                    : "Yêu cầu chỉnh sửa điều khoản trước khi ký."}
                </div>
              </div>
            </div>`).join("")}
        </div>
      </div>`;
  }

  function buildRiskCards(risks, groupLabel, groupBg, groupBorder, groupTextColor) {
    if (!risks.length) return "";
    return `
      <div style="margin-bottom:28px;">
        <div style="font-size:13px;font-weight:800;color:${groupTextColor};margin-bottom:14px;
                    padding:10px 16px;background:${groupBg};border-radius:10px;
                    border-left:4px solid ${groupBorder}; break-inside: avoid; page-break-inside: avoid;">
          ${groupLabel} (${risks.length} mục)
        </div>
        ${risks.map((r,idx) => {
          const m = severityMeta(r.severity);
          const amb = r.ambiguityScore||0;
          return `
            <div style="border:1px solid ${m.border}80;border-radius:12px;margin-bottom:14px;
                        overflow:hidden;background:#fff; break-inside: avoid; page-break-inside: avoid;
                        box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
              <!-- Header -->
              <div style="background:${m.bg};padding:12px 16px;
                          display:flex;justify-content:space-between;align-items:center;
                          border-bottom:1px solid ${m.border}30;">
                <div style="font-size:12px;font-weight:700;color:${m.text};flex:1;">
                  ${idx+1}. ${esc(r.title)}
                  ${amb>=7
                    ? `<span style="background:#7C3AED;color:#fff;font-size:9px;padding:2px 7px;
                                   border-radius:10px;margin-left:8px;font-weight:600;">
                         🌀 Mập mờ ${amb}/10
                       </span>`
                    : ""}
                </div>
                <span style="background:${m.badge};color:#fff;font-size:10px;font-weight:700;
                             padding:3px 10px;border-radius:20px;white-space:nowrap;margin-left:10px;">
                  ${m.label}
                </span>
              </div>
              <!-- Body -->
              <div style="padding:14px 16px;">
                <!-- Clause quote -->
                <div style="background:#F9FAFB;border-left:3px solid ${m.border};
                            padding:10px 14px;border-radius:0 6px 6px 0;margin-bottom:12px;">
                  <div style="font-size:9px;font-weight:700;color:#6B7280;margin-bottom:4px;text-transform:uppercase;letter-spacing:0.5px;">
                    Trích dẫn điều khoản hợp đồng:
                  </div>
                  <div style="font-size:11px;color:#374151;font-style:italic;line-height:1.6;">
                    "${esc(r.clauseText)}"
                  </div>
                </div>
                <!-- Explanation -->
                <div style="font-size:11px;color:#4B5563;line-height:1.7;margin-bottom:12px;">
                  ${esc(r.explanation)}
                </div>
                <!-- Legal ref -->
                ${r.lawReference ? `
                  <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;
                              padding:12px 14px;margin-bottom:12px;">
                    <div style="font-size:10px;font-weight:700;color:#334155;margin-bottom:6px;display:flex;align-items:center;gap:4px;">
                      📚 Căn cứ pháp lý: ${esc(r.lawReference)}
                    </div>
                    ${r.lawContent
                      ? `<div style="font-size:10px;color:#475569;line-height:1.6;">${esc(r.lawContent)}</div>`
                      : ""}
                    ${r.lawUrl
                      ? `<div style="font-size:10px;color:#4F46E5;margin-top:6px;font-weight:600;">🔗 Link văn bản: ${esc(r.lawUrl)}</div>`
                      : ""}
                  </div>` : ""}
                <!-- Real world -->
                ${r.realWorldExample ? `
                  <div style="background:#FFF7ED;border-left:3px solid #F97316;
                              padding:12px 14px;border-radius:0 8px 8px 0;margin-bottom:12px;">
                    <div style="font-size:10px;font-weight:700;color:#C2410C;margin-bottom:4px;">
                      📌 Tình huống thực tế (Minh họa)
                    </div>
                    <div style="font-size:10px;color:#7C2D12;line-height:1.6;">
                      ${esc(r.realWorldExample)}
                    </div>
                  </div>` : ""}
                <!-- Comparison -->
                ${(r.severity !== "green" && r.suggestion) ? `
                  <div style="display:flex;gap:12px;margin-top:6px;">
                    <div style="background:#FFF1F2;border:1px solid #FECACA;border-radius:8px;padding:12px;flex:1;">
                      <div style="font-size:10px;font-weight:700;color:#991B1B;margin-bottom:6px;">
                        ❌ Điều khoản gốc
                      </div>
                      <div style="font-size:10px;color:#7F1D1D;font-style:italic;line-height:1.5;">
                        "${esc(r.clauseText)}"
                      </div>
                    </div>
                    <div style="background:#F0FDF4;border:1px solid #A7F3D0;border-radius:8px;padding:12px;flex:1;">
                      <div style="font-size:10px;font-weight:700;color:#065F46;margin-bottom:6px;">
                        ✅ Đề xuất an toàn từ AI
                      </div>
                      <div style="font-size:10px;color:#064E3B;line-height:1.5;">
                        ${esc(r.suggestion)}
                      </div>
                    </div>
                  </div>` : ""}
              </div>
            </div>`;
        }).join("")}
      </div>`;
  }

  function buildFooter() {
    return `
      <div style="margin-top:36px;padding:16px 20px;background:#F8FAFC;
                  border-radius:10px;border:1px solid #E5E7EB; break-inside: avoid; page-break-inside: avoid;">
        <div style="font-size:10px;color:#6B7280;line-height:1.7;">
          <strong style="color:#374151;">⚠️ Tuyên bố miễn trách nhiệm pháp lý:</strong>
          Báo cáo này được tạo tự động bởi ContractGuard AI. Kết quả chỉ mang tính chất
          <strong>tham khảo</strong> và không thay thế tư vấn của
          <strong>Luật sư chuyên nghiệp có chứng chỉ hành nghề</strong>.
          Trước khi ký kết hợp đồng, hãy tham khảo ý kiến Luật sư.
          <br><br>
          <span style="color:#9CA3AF;">
            Tạo bởi ContractGuard AI · Thư viện Pháp luật Việt Nam · ${nowStr()}
          </span>
        </div>
      </div>`;
  }

  // ─── Build root element ──────────────────────────────────
  function buildElement(contractData) {
    const { metrics, score, risks } = contractData;
    const reds    = risks.filter(r => r.severity === "red");
    const yellows = risks.filter(r => r.severity === "yellow");
    const greens  = risks.filter(r => r.severity === "green");

    const wrapper = document.createElement("div");
    wrapper.id = "pdf-export-root";
    wrapper.style.cssText = [
      "font-family:system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
      "font-size:12px",
      "color:#1F2937",
      "background:#fff",
      "padding:40px 48px",
      "width:794px",
      "box-sizing:border-box",
      "line-height:1.5"
    ].join(";");

    wrapper.innerHTML = [
      buildCover(contractData),
      buildStats(metrics, score),
      buildDistBar(metrics),
      buildRadarTable(risks),
      buildChecklist(risks),
      buildRiskCards(reds,    "⛔ Điều khoản Rủi ro Cao",  "#FFF1F2", "#EF4444", "#991B1B"),
      buildRiskCards(yellows, "⚠️ Điều khoản Cần Lưu ý",  "#FFFBEB", "#F59E0B", "#92400E"),
      buildRiskCards(greens,  "✅ Điều khoản An toàn",      "#F0FDF4", "#10B981", "#065F46"),
      buildFooter(),
    ].join("");

    return wrapper;
  }

  // ─── Public: Export ──────────────────────────────────────
  async function exportPDF(contractData) {
    if (!contractData) {
      alert("Không có dữ liệu hợp đồng để xuất PDF!");
      return;
    }
    if (typeof html2pdf === "undefined") {
      alert("Thư viện html2pdf chưa sẵn sàng. Vui lòng tải lại trang.");
      return;
    }

    const btn = document.getElementById("btnPrint");
    const origHTML = btn.innerHTML;
    btn.innerHTML = `<svg viewBox="0 0 24 24" style="animation:spin .8s linear infinite;width:16px;height:16px;fill:currentColor">
      <path d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8c-.45-.83-.7-1.79-.7-2.8 0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z"/>
    </svg> Đang tạo PDF...`;
    btn.disabled = true;

    // Build report element and put it inside an offscreen wrapper container
    const container = document.createElement("div");
    container.style.position = "absolute";
    container.style.left = "-9999px";
    container.style.top = "0";
    container.style.width = "794px";
    container.style.overflow = "hidden";

    const el = buildElement(contractData);
    container.appendChild(el);
    document.body.appendChild(container);

    const safeName = (contractData.title || "bao-cao")
      .replace(/[^\w\s\u00C0-\u024F]/gi, "")
      .trim().replace(/\s+/g, "-")
      .substring(0, 50)
      .toLowerCase();
    const fileName = `contractguard-${safeName}-${new Date().toISOString().slice(0,10)}.pdf`;

    try {
      await html2pdf()
        .set({
          margin: 0,
          filename: fileName,
          image: { type: "jpeg", quality: 0.95 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            letterRendering: true,
            logging: false,
            backgroundColor: "#ffffff",
          },
          jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "portrait",
            compress: true,
          },
          pagebreak: { mode: ["css", "legacy"] },
        })
        .from(el)
        .save();
    } catch (err) {
      console.error("[PDFExporter] Error:", err);
      alert("Lỗi xuất PDF: " + err.message);
    } finally {
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
      btn.innerHTML = origHTML;
      btn.disabled = false;
    }
  }

  // Inject spin keyframe once
  if (!document.getElementById("pdf-spin-kf")) {
    const s = document.createElement("style");
    s.id = "pdf-spin-kf";
    s.textContent = "@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}";
    document.head.appendChild(s);
  }

  return { exportPDF };
})();
