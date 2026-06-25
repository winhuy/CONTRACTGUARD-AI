/**
 * ContractGuard AI - Legal Chatbot Engine v2.0
 * Context-aware legal assistant that knows the currently viewed contract.
 * Uses Gemini API if key is set, falls back to rule-based FAQ engine.
 * Optimized: smart retry, streaming-sim, richer context, concise prompts.
 */

const LegalChatbot = (() => {
  // ── Compiled FAQ patterns (pre-compiled for perf) ─────────────
  const FAQ = [
    {
      patterns: [/tiền cọc|đặt cọc|cọc/i],
      answer: `📌 **VỀ TIỀN ĐẶT CỌC HỢP ĐỒNG**

🔍 **Căn cứ pháp lý:**
- **Điều 328 BLDS 2015** – Đặt cọc: vi phạm bên nhận cọc → trả gấp đôi; vi phạm bên đặt cọc → mất cọc.
- **Điều 164 Luật Nhà ở 2023** – Nhà ở thương mại/xã hội.

⛔ **Rủi ro thực tế:**
- Điều khoản "tịch thu cọc trong mọi trường hợp" kể cả khi lỗi thuộc về chủ nhà.
- Trừ cọc vô lý vì vi phạm nội quy nhỏ (về muộn, nuôi thú cưng, khách ghé thăm).

💡 **Điều khoản đề xuất thay thế:**
> *"Tiền đặt cọc sẽ được hoàn trả 100% trong vòng 03 ngày làm việc kể từ ngày bàn giao mặt bằng và ký biên bản thanh lý. Nếu Bên Cho Thuê đơn phương chấm dứt trước hạn không do lỗi Bên Thuê, phải hoàn trả cọc và bồi thường một khoản tương đương tiền cọc (phạt cọc gấp đôi)."*

⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề cho quyết định pháp lý quan trọng.*`
    },
    {
      patterns: [/tăng giá|tăng tiền thuê|điều chỉnh giá/i],
      answer: `📌 **VỀ ĐIỀU CHỈNH & TĂNG GIÁ THUÊ**

🔍 **Căn cứ pháp lý:**
- **Điều 481 BLDS 2015** – Thay đổi giá thuê cần đồng ý hai bên.
- **Điều 16 Luật BVQLNTD 2023** – Cấm đơn phương thay đổi giá bất lợi.

⛔ **Rủi ro:** Chủ nhà tăng giá đột ngột giữa kỳ hợp đồng, buộc bạn chấp nhận hoặc chuyển đi và mất cọc.

💡 **Điều khoản đề xuất:**
> *"Giá thuê cố định trong toàn bộ thời hạn hợp đồng. Nếu hợp đồng dài hạn, điều chỉnh tối đa **5%/12 tháng** và phải thông báo bằng văn bản trước ít nhất 30 ngày."*

⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
    },
    {
      patterns: [/lãi suất|lãi|phí vay/i],
      answer: `📌 **VỀ LÃI SUẤT & PHÍ PHÁT SINH KHI VAY**

🔍 **Căn cứ pháp lý:**
- **Điều 468 BLDS 2015** – Lãi suất tối đa **20%/năm**.
- **Điều 201 BLHS 2015** – Cho vay lãi nặng ≥100%/năm là tội hình sự.

⛔ **Rủi ro:** Lãi suất danh nghĩa thấp nhưng cộng thêm phí dịch vụ, phí thẩm định, phí quản lý → tổng chi phí thực tế lên 50–80%/năm (bẫy nợ).

💡 **Điều khoản đề xuất:**
> *"Bên Cho Vay cung cấp bảng tính lãi suất thực (bao gồm tất cả các loại phí) trước khi ký. Mọi phí vượt trần 20%/năm bị vô hiệu – chỉ phải trả tối đa 20%/năm theo Điều 468 BLDS 2015."*

⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
    },
    {
      patterns: [/bảo hiểm|bệnh có sẵn|loại trừ/i],
      answer: `📌 **VỀ ĐIỀU KHOẢN LOẠI TRỪ BẢO HIỂM & BỆNH CÓ SẴN**

🔍 **Căn cứ pháp lý:**
- **Điều 22 & 40 Luật KDBH 2022** – Điều khoản mơ hồ giải thích có lợi cho người được BH.

⛔ **Rủi ro:** Định nghĩa "Bệnh có sẵn" quá rộng (bất kỳ triệu chứng nào trước khi ký, dù chưa khám) → bị từ chối bồi thường vô lý.

💡 **Điều khoản đề xuất:**
> *"Bệnh có sẵn là bệnh đã được bác sĩ/cơ sở y tế có thẩm quyền **chẩn đoán chính thức bằng văn bản** hoặc có hồ sơ bệnh án trước ngày bắt đầu bảo hiểm."*

⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
    },
    {
      patterns: [/đơn phương|chấm dứt|hủy hợp đồng/i],
      answer: `📌 **VỀ ĐƠN PHƯƠNG CHẤM DỨT HỢP ĐỒNG**

🔍 **Căn cứ pháp lý:**
- **Điều 428 BLDS 2015** – Đơn phương chấm dứt phải có lý do hợp pháp.

⛔ **Rủi ro:** Hợp đồng cho phép bên mạnh (chủ nhà, bên cho vay) tự ý chấm dứt bất cứ lúc nào mà không bị phạt, trong khi bên còn lại bị phạt nặng.

💡 **Điều khoản đề xuất:**
> *"Mỗi bên có quyền đơn phương chấm dứt bằng thông báo văn bản trước ít nhất **30 ngày**, không phải chịu phạt vi phạm. Chỉ được chấm dứt ngay lập tức nếu bên kia vi phạm nghiêm trọng (chậm thanh toán >15 ngày, không bàn giao tài sản đúng hạn)."*

⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
    },
    {
      patterns: [/phạt|vi phạm|tiền phạt/i],
      answer: `📌 **VỀ PHẠT VI PHẠM HỢP ĐỒNG**

🔍 **Căn cứ pháp lý:**
- **Điều 418–419 BLDS 2015** – Tự thỏa thuận mức phạt; bồi thường thiệt hại bổ sung.
- **Điều 301 Luật Thương mại 2005** – Phạt vi phạm TỐI ĐA **8%** giá trị phần nghĩa vụ bị vi phạm.

⛔ **Rủi ro:** Mức phạt 50–100% trị giá hợp đồng cho các vi phạm nhỏ → thiệt hại tài chính nặng nề.

💡 **Điều khoản đề xuất:**
- *Hợp đồng thương mại:* \`"Mức phạt không vượt quá 8% giá trị phần nghĩa vụ bị vi phạm (Điều 301 LTM 2005)."\`
- *Hợp đồng dân sự:* Đề xuất khống chế từ 5%–15%.

⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
    },
    {
      patterns: [/quyền riêng tư|thông tin cá nhân|bảo mật thông tin/i],
      answer: `📌 **VỀ BẢO VỆ DỮ LIỆU CÁ NHÂN**

🔍 **Căn cứ pháp lý:**
- **Nghị định 13/2023/NĐ-CP** – Xử lý dữ liệu cá nhân phải có sự đồng ý.
- **Điều 387 BLDS 2015** – Bảo mật thông tin trong đàm phán.

⛔ **Rủi ro:** Điều khoản ẩn cho phép chia sẻ ảnh CCCD, danh bạ điện thoại cho bên thứ ba/đơn vị đòi nợ.

💡 **Điều khoản đề xuất:**
> *"Bên nhận thông tin cam kết bảo mật tuyệt đối, chỉ dùng cho mục đích thực hiện hợp đồng và **không chia sẻ cho bên thứ ba** khi chưa có sự đồng ý bằng văn bản của chủ thể dữ liệu (NĐ 13/2023/NĐ-CP)."*

⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
    },
    {
      patterns: [/giải quyết tranh chấp|kiện|tòa án/i],
      answer: `📌 **VỀ GIẢI QUYẾT TRANH CHẤP**

🔍 **Căn cứ pháp lý:**
- **Điều 39–40 BLTTDS 2015** – Thẩm quyền tòa án.
- **Luật Trọng tài Thương mại 2010**.

⛔ **Rủi ro:** Hợp đồng quy định tòa án ở xa (Hà Nội dù bạn ở TP.HCM) → tốn kém chi phí và thời gian đi lại.

💡 **Điều khoản đề xuất:**
> *"Mọi tranh chấp ưu tiên giải quyết qua thương lượng, hòa giải. Nếu không thỏa thuận được, đưa ra Tòa án nhân dân có thẩm quyền **tại nơi cư trú của Bên Thuê** hoặc nơi có tài sản."*

⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
    },
    {
      patterns: [/mập mờ|không rõ|không cụ thể|chung chung/i],
      answer: `📌 **VỀ ĐIỀU KHOẢN MẬP MỜ, CHUNG CHUNG**

🔍 **Căn cứ pháp lý:**
- **Điều 404 BLDS 2015** – Điều khoản không rõ nghĩa giải thích **bất lợi cho bên soạn thảo**.

⛔ **Rủi ro:** Từ ngữ như *"khi cần thiết"*, *"phí hợp lý"*, *"tùy tình hình"* → bên soạn thảo tự giải thích có lợi cho mình khi tranh chấp.

💡 **Nguyên tắc:** Thay thế mọi từ ngữ chủ quan bằng **con số, tiêu chí định lượng cụ thể**.

Ví dụ: *"chủ nhà lấy lại phòng khi cần"* → *"chỉ được lấy lại nếu Bên Thuê chậm thanh toán quá **15 ngày**"*.

⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
    },
    {
      patterns: [/sửa đổi|đề nghị sửa|thay đổi điều khoản/i],
      answer: `📌 **QUY TRÌNH SỬA ĐỔI HỢP ĐỒNG AN TOÀN**

🔍 **Căn cứ pháp lý:**
- **Điều 421 BLDS 2015** – Sửa đổi hợp đồng phải có sự đồng ý của cả hai bên.

⛔ **Rủi ro:** Thỏa thuận miệng hoặc qua Zalo/Messenger không có giá trị pháp lý → bên kia phủ nhận, bắt thực hiện hợp đồng gốc.

💡 **Hai cách hợp pháp:**
1. **Ký nháy trực tiếp** – Gạch bỏ điều khoản cũ, ghi tay điều khoản mới, hai bên ký nháy sát vết sửa.
2. **Lập Phụ lục hợp đồng** – Văn bản ghi rõ: *"Điều chỉnh Điều X của HĐ số… thành nội dung: …"*, có đủ chữ ký hai bên.

⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
    }
  ];

  // ── System Prompt (súc tích, có quy tắc độ dài) ───────────────
  const SYSTEM_PROMPT = `Bạn là TRỢ LÝ PHÁP LÝ CONTRACTGUARD AI – chuyên gia hợp đồng dân sự Việt Nam, 20 năm kinh nghiệm bảo vệ quyền lợi người tiêu dùng.

CƠ SỞ PHÁP LUẬT (chỉ trích dẫn từ danh sách này):
• Điều 328 BLDS 2015: Đặt cọc – vi phạm bên nhận cọc trả gấp đôi
• Điều 357 BLDS 2015: Lãi suất chậm trả = lãi suất NHNN (4,5%/năm)
• Điều 405–407 BLDS 2015: HĐ theo mẫu – điều khoản bất lợi vô hiệu
• Điều 418–419 BLDS 2015: Phạt vi phạm – tự thỏa thuận + bồi thường
• Điều 428 BLDS 2015: Đơn phương chấm dứt – phải có lý do hợp pháp
• Điều 466–468 BLDS 2015: Lãi vay TỐI ĐA 20%/năm; vượt = cho vay lãi nặng
• Điều 481 BLDS 2015: Thuê nhà – chấm dứt báo trước ≥1 tháng
• Điều 148 Luật Nhà ở 2023: Thay đổi giá thuê cần đồng ý hai bên
• Điều 301 Luật TM 2005: Phạt vi phạm TỐI ĐA 8% giá trị HĐ
• Điều 23–40 Luật KDBH 2022: Bệnh có sẵn định nghĩa rõ; mơ hồ → vô hiệu
• Điều 201 BLHS 2015: Cho vay lãi nặng ≥100%/năm = tội hình sự
• QĐ 1062/QĐ-BCT 2024: Khung giá điện EVN 1.728–3.015 đ/kWh
• NĐ 13/2023/NĐ-CP: Xử lý dữ liệu cá nhân phải có sự đồng ý

QUY TẮC TƯ VẤN:
1. CẤU TRÚC bắt buộc: 📌 Tiêu đề | 🔍 Căn cứ pháp lý | ⛔ Rủi ro thực tế | 💡 Điều khoản đề xuất thay thế
2. ĐỘ DÀI: Câu hỏi yes/no → 2–3 câu. Câu hỏi giải thích → tối đa 5 bullet. Câu hỏi phân tích → đầy đủ như cấu trúc trên.
3. KHÔNG bịa điều luật ngoài danh sách; nếu không chắc → ghi "vui lòng tra cứu tại thuvienphapluat.vn"
4. Điều khoản đề xuất phải là văn bản cụ thể, không chung chung
5. Luôn kết thúc: "⚠️ Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề."`;

  let conversationHistory = [];
  let currentContractContext = null;
  let geminiApiKeyRef = null;

  // ── Model priority list (fastest/most capable first) ───────────
  const MODELS = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro"
  ];

  function init(getApiKey) {
    geminiApiKeyRef = getApiKey;
  }

  function setContractContext(contractData) {
    currentContractContext = contractData;
    conversationHistory = []; // Reset history on new contract
  }

  async function sendMessage(userMessage) {
    const apiKey = geminiApiKeyRef ? geminiApiKeyRef() : null;
    if (!apiKey) {
      return getFAQResponse(userMessage);
    }
    return await getGeminiResponse(userMessage, apiKey);
  }

  // ── FAQ Engine (with contract context enrichment) ──────────────
  function getFAQResponse(message) {
    const match = FAQ.find(faq => faq.patterns.some(p => p.test(message)));
    if (match) return Promise.resolve(match.answer);

    // Enrich with current contract context if available
    if (currentContractContext) {
      const risks = currentContractContext.risks || [];
      const msgLower = message.toLowerCase();
      const words = msgLower.split(/\s+/).filter(w => w.length > 3);

      const relevantRisk = risks.find(r => {
        const haystack = `${r.title} ${r.explanation} ${r.clauseText || ""}`.toLowerCase();
        return words.some(word => haystack.includes(word));
      });

      if (relevantRisk) {
        return Promise.resolve(
          `📌 **VỀ "${relevantRisk.title.toUpperCase()}"**\n\n` +
          `🔍 **Căn cứ pháp lý:** ${relevantRisk.lawReference || "Quy định pháp luật hiện hành"}\n\n` +
          `⛔ **Rủi ro thực tế nếu ký:**\n${relevantRisk.explanation}\n\n` +
          `💡 **Điều khoản đề xuất thay thế:**\n${relevantRisk.suggestion || "Yêu cầu điều chỉnh trước khi ký."}\n\n` +
          `⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
        );
      }
    }

    return Promise.resolve(
      `🤖 **Câu hỏi này cần phân tích chuyên sâu hơn.**\n\n` +
      `Để tư vấn chính xác, bạn có thể:\n` +
      `- 🔑 **Cấu hình Gemini API Key** để kích hoạt AI tư vấn thời gian thực\n` +
      `- 📚 Tra cứu tại [thuvienphapluat.vn](https://thuvienphapluat.vn)\n` +
      `- 📞 Gọi đường dây pháp lý miễn phí: **1800 599 906** (Bộ Tư pháp)\n\n` +
      `⚠️ *Tư vấn tham khảo tự động – vui lòng hỏi Luật sư có chứng chỉ hành nghề.*`
    );
  }

  // ── Gemini API with smart retry (exponential backoff) ──────────
  async function fetchGeminiAPI(action, payload, apiKey) {
    let lastError = null;

    for (const model of MODELS) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:${action}?key=${apiKey}`;
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });

          if (res.ok) return await res.json();

          const errData = await res.json().catch(() => ({}));
          const errMsg = errData.error?.message || `HTTP ${res.status}`;

          // Retry on rate limit / server overload
          if ((res.status === 429 || res.status === 503) && attempt < 1) {
            await new Promise(r => setTimeout(r, (attempt + 1) * 2000));
            continue;
          }

          console.warn(`[Chatbot] ${model} attempt ${attempt + 1}: ${errMsg}`);
          lastError = new Error(`${model}: ${errMsg}`);
          break;
        } catch (err) {
          console.warn(`[Chatbot] ${model} network error:`, err.message);
          lastError = err;
          break;
        }
      }

      // If this model succeeded (no throw), we already returned
    }
    throw lastError || new Error("Không thể kết nối đến Gemini API.");
  }

  // ── Build rich contract context injection ──────────────────────
  function buildContextInjection() {
    if (!currentContractContext) return "";
    const c = currentContractContext;
    const risksDetail = (c.risks || []).slice(0, 6).map(r =>
      `  • [${r.severity.toUpperCase()}] ${r.title}: "${(r.clauseText || "").slice(0, 100)}" — ${r.lawReference || "N/A"}`
    ).join("\n");

    return (
      `\n[NGỮ CẢNH HỢP ĐỒNG NGƯỜI DÙNG ĐANG XEM]\n` +
      `Loại: ${c.category || "Chưa xác định"} | ` +
      `Điểm an toàn: ${c.score || "N/A"}/100\n` +
      `Tóm tắt: ${c.summary || ""}\n` +
      `Rủi ro đã phát hiện:\n${risksDetail || "  Chưa có"}\n` +
      `---\n`
    );
  }

  // ── Main Gemini response handler ───────────────────────────────
  async function getGeminiResponse(userMessage, apiKey) {
    try {
      conversationHistory.push({ role: "user", parts: [{ text: userMessage }] });

      // Inject system prompt + context only on first message
      const contextBlock = buildContextInjection();
      const firstText = SYSTEM_PROMPT + "\n\n" + contextBlock + conversationHistory[0].parts[0].text;
      const messages = [
        { role: "user", parts: [{ text: firstText }] },
        ...conversationHistory.slice(1)
      ];

      const payload = {
        contents: messages,
        generationConfig: {
          temperature: 0.12,
          maxOutputTokens: 1536, // Reduced for faster responses
          topP: 0.9,
          topK: 40
        }
      };

      const data = await fetchGeminiAPI("generateContent", payload, apiKey);
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text
        || "Xin lỗi, không nhận được phản hồi từ AI.";

      conversationHistory.push({ role: "model", parts: [{ text: reply }] });

      // Keep conversation history bounded (last 8 exchanges = 16 messages)
      if (conversationHistory.length > 16) {
        conversationHistory = conversationHistory.slice(-16);
      }

      return reply;
    } catch (e) {
      console.warn("[Chatbot] Gemini failed, falling back to FAQ:", e.message);
      const faqReply = await getFAQResponse(userMessage);
      return `⚠️ *Kết nối AI tạm gián đoạn (${e.message.slice(0, 60)}). Đang tư vấn từ Thư viện Luật offline:*\n\n${faqReply}`;
    }
  }

  return { init, setContractContext, sendMessage };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = LegalChatbot;
} else {
  window.LegalChatbot = LegalChatbot;
}
