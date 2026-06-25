/**
 * ContractGuard AI - PII (Personal Identifiable Information) Redaction Engine
 * Automatically detects and anonymizes sensitive personal data before sending to AI APIs.
 * Based on Vietnamese personal data standards (PDPD 2023, BLDS 2015 Điều 38).
 */

const PIIRedactor = (() => {
  // Vietnamese PII patterns
  const patterns = [
    // CCCD / CMND (9 hoặc 12 chữ số)
    { name: "CCCD/CMND", regex: /\b(\d{9}|\d{12})\b/g, placeholder: "[SỐ_GIẤY_TỜ_ĐÃ_ẨN]" },
    // Số điện thoại VN (0xx xxxx xxxx or +84)
    { name: "Số điện thoại", regex: /(\+84|0)(3[2-9]|5[2689]|7[06-9]|8[0-9]|9[0-9])\d{7}\b/g, placeholder: "[SĐT_ĐÃ_ẨN]" },
    // Số tài khoản ngân hàng (10-19 chữ số liên tiếp)
    { name: "Số tài khoản", regex: /\b\d{10,19}\b/g, placeholder: "[STK_ĐÃ_ẨN]" },
    // Ngày tháng năm sinh (nhiều định dạng)
    { name: "Ngày sinh", regex: /\b(0?[1-9]|[12]\d|3[01])[\/\-\.](0?[1-9]|1[0-2])[\/\-\.](19|20)\d{2}\b/g, placeholder: "[NGÀY_SINH_ĐÃ_ẨN]" },
    // Địa chỉ số nhà / căn hộ
    { name: "Số nhà", regex: /[Ss]ố\s+\d+[A-Za-z]?[,\s]+[Nnghõó]{1,3}[gô]?[õo]?\s+[\w\s]+[,\.]/g, placeholder: "[ĐỊA_CHỈ_ĐÃ_ẨN]," },
    // Họ và tên đầy đủ (phát hiện pattern "Ông/Bà/Anh/Chị: [TÊN]" trong hợp đồng)
    { name: "Họ tên", regex: /(?:(?:[Ôô]ng|[Bb]à|[Aa]nh|[Cc]hị|[Nn]gười|[Hh]ọ tên)[:\s]+)([A-ZÀÁẢÃẠĂẮẶẴẰẪÂẤẬẨẦĐÈÉẺẼẸÊẾỆỂỀỄÌÍỈĨỊÒÓỎÕỌÔỐỘỔỒỖƠỚỢỞỜỠÙÚỦŨỤƯỨỰỬỪỮỲÝỶỸỴ][a-zàáảãạăắặẵằẫâấậẩầđèéẻẽẹêếệểềễìíỉĩịòóỏõọôốộổồỗơớợởờỡùúủũụưứựửừữỳýỷỹỵA-ZÀÁẢÃẠĂẮẶẴẰẪÂẤẬẨẦĐÈÉẺẼẸÊẾỆỂỀỄÌÍỈĨỊÒÓỎÕỌÔỐỘỔỒỖƠỚỢỞỜỠÙÚỦŨỤƯỨỰỬỪỮỲÝỶỸỴ\s]{5,50})/g, placeholder: "[HỌ_TÊN_ĐÃ_ẨN]" },
    // Email
    { name: "Email", regex: /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g, placeholder: "[EMAIL_ĐÃ_ẨN]" },
    // Số hợp đồng (các mã ký tự có dạng HĐ/HĐL/HD kết hợp số)
    { name: "Mã hợp đồng", regex: /\b(?:HĐ|HĐL|HD|CV|SỐ)[\/\-]?\d{4,10}\b/gi, placeholder: "[MÃ_HĐ_ĐÃ_ẨN]" }
  ];

  /**
   * Redact all PII from a given text string.
   * @param {string} text - The raw contract text
   * @returns {{ redactedText: string, detectedFields: Array, count: number }}
   */
  function redact(text) {
    if (!text || typeof text !== "string") return { redactedText: text, detectedFields: [], count: 0 };

    let redacted = text;
    const detected = [];

    patterns.forEach(({ name, regex, placeholder }) => {
      const matches = redacted.match(regex);
      if (matches && matches.length > 0) {
        // Store unique detected values for audit log (but not shown to users)
        detected.push({ type: name, count: matches.length });
        redacted = redacted.replace(regex, placeholder);
      }
    });

    return {
      redactedText: redacted,
      detectedFields: detected,
      count: detected.reduce((sum, d) => sum + d.count, 0)
    };
  }

  /**
   * Generate a user-facing privacy shield summary.
   * @param {Array} detectedFields
   * @returns {string} HTML string
   */
  function generateShieldSummary(detectedFields) {
    if (detectedFields.length === 0) {
      return `<span class="pii-shield-ok">✅ Không phát hiện thông tin cá nhân nhạy cảm</span>`;
    }
    const list = detectedFields.map(f => `<li>${f.type}: ${f.count} trường</li>`).join("");
    return `
      <div class="pii-shield-report">
        <div class="pii-shield-title">🔒 Bảo vệ Thông tin Cá nhân</div>
        <p>Hệ thống đã tự động che ẩn <strong>${detectedFields.reduce((s, f) => s + f.count, 0)} thông tin nhạy cảm</strong> trước khi gửi cho AI phân tích:</p>
        <ul>${list}</ul>
        <p class="pii-note">Dữ liệu gốc không được lưu trên server. AI chỉ nhận bản văn bản đã được ẩn danh hóa.</p>
      </div>
    `;
  }

  /**
   * Highlight PII locations in the original text with red overlays for preview.
   * @param {string} text
   * @returns {string} HTML with spans around PII fields
   */
  function highlightForPreview(text) {
    let highlighted = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    patterns.forEach(({ regex }) => {
      regex.lastIndex = 0; // reset stateful regex
      highlighted = highlighted.replace(regex, match =>
        `<span class="pii-detected-preview">${match}</span>`
      );
    });
    return highlighted;
  }

  return { redact, generateShieldSummary, highlightForPreview };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = PIIRedactor;
} else {
  window.PIIRedactor = PIIRedactor;
}
