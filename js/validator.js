/**
 * ContractGuard AI - Contract Spell & Format Validator
 * Checks if a Vietnamese contract follows official legal formatting standards.
 * References: Thông tư 01/2011/TT-BTP and Justeps Legal checklist standards.
 */

const ContractValidator = (() => {

  let activeSubTab = "checklist"; // default sub-tab

  function getActiveSubTab() {
    return activeSubTab;
  }

  function setActiveSubTab(tab) {
    activeSubTab = tab;
  }

  // ─── Original Formatting Rules ──────────────────────────────────────────────
  const formatRules = [
    {
      id: "header-republic",
      name: "Tiêu đề Quốc hiệu",
      check: text => /CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM/i.test(text),
      severity: "error",
      message: "Thiếu Quốc hiệu 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM' ở đầu văn bản.",
      suggestion: "Thêm dòng 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM' làm dòng đầu tiên của hợp đồng."
    },
    {
      id: "header-motto",
      name: "Tiêu đề Lời thề",
      check: text => /Độc lập\s*-\s*Tự do\s*-\s*Hạnh phúc/i.test(text),
      severity: "error",
      message: "Thiếu câu 'Độc lập - Tự do - Hạnh phúc' ngay dưới Quốc hiệu.",
      suggestion: "Thêm dòng 'Độc lập - Tự do - Hạnh phúc' ngay sau dòng Quốc hiệu."
    },
    {
      id: "contract-title",
      name: "Tên hợp đồng",
      check: text => /HỢP\s*ĐỒNG/i.test(text),
      severity: "error",
      message: "Văn bản không có tiêu đề 'HỢP ĐỒNG' rõ ràng.",
      suggestion: "Thêm tiêu đề hợp đồng rõ ràng, ví dụ: 'HỢP ĐỒNG THUÊ NHÀ Ở' viết hoa in đậm."
    },
    {
      id: "date-place",
      name: "Ngày và địa điểm ký",
      check: text => /(?:Hôm nay|ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4})/i.test(text),
      severity: "error",
      message: "Không xác định được ngày và địa điểm ký kết hợp đồng.",
      suggestion: "Thêm dòng 'Hôm nay, ngày ... tháng ... năm ..., tại ...' ở đầu phần nội dung."
    },
    {
      id: "party-a",
      name: "Thông tin Bên A",
      check: text => /BÊN\s*(?:CHO\s*THUÊ|CHO\s*VAY|BẢO\s*HIỂM|A)[:\s]/i.test(text),
      severity: "error",
      message: "Không có thông tin Bên A (Bên cho thuê/cho vay) rõ ràng.",
      suggestion: "Bổ sung thông tin đầy đủ của Bên A: Tên, Địa chỉ, CCCD/CMND, Ngày sinh."
    },
    {
      id: "party-b",
      name: "Thông tin Bên B",
      check: text => /BÊN\s*(?:THUÊ|VAY|MUA\s*BẢO\s*HIỂM|B)[:\s]/i.test(text),
      severity: "error",
      message: "Không có thông tin Bên B (Bên thuê/vay) rõ ràng.",
      suggestion: "Bổ sung thông tin đầy đủ của Bên B: Tên, Địa chỉ, CCCD/CMND, Ngày sinh."
    },
    {
      id: "effective-date",
      name: "Điều khoản hiệu lực",
      check: text => /(?:có\s*hiệu\s*lực|hiệu\s*lực\s*kể\s*từ|kể\s*từ\s*ngày\s*(?:hai\s*bên\s*)?ký)/i.test(text),
      severity: "warning",
      message: "Không có điều khoản ghi rõ thời điểm hợp đồng có hiệu lực.",
      suggestion: "Bổ sung câu 'Hợp đồng có hiệu lực kể từ ngày hai bên cùng ký.' vào điều khoản cuối."
    },
    {
      id: "signature-section",
      name: "Phần chữ ký",
      check: text => /(?:CHỮ\s*KÝ|[Cc]hữ\s*ký|ĐẠI\s*DIỆN\s*BÊN|XÁC\s*NHẬN)/i.test(text),
      severity: "error",
      message: "Không có phần chữ ký của các bên ở cuối hợp đồng.",
      suggestion: "Thêm phần 'ĐẠI DIỆN BÊN A / ĐẠI DIỆN BÊN B' với ô chữ ký, họ tên và dấu (nếu có pháp nhân)."
    },
    {
      id: "copy-count",
      name: "Số bản hợp đồng",
      check: text => /(?:\d+|hai|ba)\s*(?:\(?\d+\)?\s*)?bản/i.test(text),
      severity: "warning",
      message: "Không ghi rõ số bản hợp đồng được lập.",
      suggestion: "Thêm câu 'Hợp đồng được lập thành 02 bản có giá trị pháp lý như nhau, mỗi bên giữ 01 bản.'"
    },
    {
      id: "dispute-resolution",
      name: "Điều khoản giải quyết tranh chấp",
      check: text => /(?:tranh\s*chấp|thỏa\s*thuận|Tòa\s*án|trọng\s*tài|hòa\s*giải)/i.test(text),
      severity: "warning",
      message: "Không có điều khoản giải quyết tranh chấp.",
      suggestion: "Thêm điều khoản: 'Mọi tranh chấp phát sinh từ hợp đồng này ưu tiên giải quyết bằng thương lượng, hòa giải. Trường hợp không thỏa thuận được, đưa ra Tòa án nhân dân có thẩm quyền để giải quyết.'"
    }
  ];

  // ─── Spelling Checks ───────────────────────────────────────────────────────
  const spellingRules = [
    { wrong: /CỘNG HOÀ|CỘNG HOA\b/g, correct: "CỘNG HÒA", note: "Lỗi chính tả Quốc hiệu" },
    { wrong: /Độc lập - Tự Do - Hạnh Phúc/g, correct: "Độc lập - Tự do - Hạnh phúc", note: "Sai viết hoa lời thề" },
    { wrong: /hợp đồng thuê nhà ở/gi, correct: "HỢP ĐỒNG THUÊ NHÀ Ở", note: "Tên hợp đồng phải viết hoa in đậm" },
    { wrong: /điều\s+khoản/gi, correct: "điều khoản", note: "Thống nhất cách viết 'điều khoản'" },
    { wrong: /bên A\b/g, correct: "Bên A", note: "Viết hoa 'Bên'" },
    { wrong: /bên B\b/g, correct: "Bên B", note: "Viết hoa 'Bên'" },
    { wrong: /đồng\/tháng|đ\/tháng/gi, correct: "đồng/tháng", note: "Đơn vị tiền tệ cần viết đầy đủ" },
    { wrong: /VNĐ|vnđ/g, correct: "VND hoặc đồng", note: "Thống nhất đơn vị tiền tệ: dùng 'VND' hoặc 'đồng'" }
  ];

  // ─── Checklist Rules (39 Items) ────────────────────────────────────────────
  const checklistRules = [
    // I. Chủ thể & Tư cách pháp lý (1-5)
    {
      stt: 1,
      section: "Chủ thể & Tư cách pháp lý",
      name: "Chủ thể hợp đồng",
      details: "Tên doanh nghiệp/cá nhân có đúng giấy tờ pháp lý không",
      law: "Điều 117 BLDS 2015",
      risk: "Sai chủ thể có thể làm hợp đồng vô hiệu hoặc khó xác định bên chịu trách nhiệm",
      check: text => /(?:Bên A|Bên B|Bên cho thuê|Bên thuê|Bên vay|Bên cho vay|Bên bán|Bên mua|Bên cung cấp|Bên sử dụng|Cá nhân|Doanh nghiệp|MST|Mã số thuế|CCCD|CMND)/i.test(text),
      message: "Chưa rõ thông tin pháp lý của các bên.",
      suggestion: "Cần bổ sung chi tiết tên doanh nghiệp/cá nhân, địa chỉ, mã số thuế/CCCD theo đúng giấy tờ đăng ký."
    },
    {
      stt: 2,
      section: "Chủ thể & Tư cách pháp lý",
      name: "Tư cách pháp lý chủ thể",
      details: "Chủ thể có năng lực pháp luật, năng lực hành vi phù hợp không",
      law: "Điều 74, 86 BLDS 2015",
      risk: "Ký với chủ thể không đủ tư cách → rủi ro vô hiệu / không thực hiện được",
      check: text => /(?:năng lực pháp luật|năng lực hành vi|tư cách pháp nhân|đại diện hợp pháp|đăng ký kinh doanh|giấy chứng nhận)/i.test(text),
      message: "Thiếu điều khoản khẳng định tư cách pháp lý và năng lực hành vi của chủ thể.",
      suggestion: "Bổ sung tuyên bố: 'Hai bên cam kết có đầy đủ năng lực pháp luật và năng lực hành vi để ký kết và thực hiện hợp đồng này.'"
    },
    {
      stt: 3,
      section: "Chủ thể & Tư cách pháp lý",
      name: "Người ký hợp đồng",
      details: "Có phải đại diện theo pháp luật không",
      law: "Điều 12, 13 Luật Doanh nghiệp 2020",
      risk: "Người ký không đúng thẩm quyền → hợp đồng có thể bị từ chối thực hiện",
      check: text => /(?:đại diện theo pháp luật|người đại diện theo pháp luật|đại diện pháp luật|chức vụ)/i.test(text),
      message: "Chưa xác minh thẩm quyền của người ký hợp đồng.",
      suggestion: "Kiểm tra chức danh của người ký (Giám đốc, Tổng giám đốc...) trên văn bản để đảm bảo đúng thẩm quyền đại diện pháp luật."
    },
    {
      stt: 4,
      section: "Chủ thể & Tư cách pháp lý",
      name: "Giấy ủy quyền",
      details: "Nếu ký thay thì có ủy quyền hợp lệ không",
      law: "Điều 138, 139 BLDS 2015",
      risk: "Ký vượt thẩm quyền → giao dịch không ràng buộc DN",
      check: text => /(?:ủy quyền|giấy ủy quyền|văn bản ủy quyền|đại diện ủy quyền|đại diện theo ủy quyền)/i.test(text),
      message: "Nếu ký thay, cần dẫn chiếu Giấy ủy quyền hợp lệ.",
      suggestion: "Nếu ký thay, hãy bổ sung thông tin Giấy ủy quyền (số, ngày ký, người ủy quyền) và kiểm tra thời hạn, phạm vi ủy quyền."
    },
    {
      stt: 5,
      section: "Chủ thể & Tư cách pháp lý",
      name: "Ngành nghề kinh doanh",
      details: "Có đúng ngành nghề/điều kiện để thực hiện giao dịch không",
      law: "Điều 7 Luật Doanh nghiệp 2020; luật chuyên ngành",
      risk: "Giao dịch có thể vô hiệu / không thực hiện được do thiếu điều kiện",
      check: text => /(?:ngành nghề|lĩnh vực|kinh doanh|phù hợp|giấy phép con|điều kiện kinh doanh)/i.test(text),
      message: "Chưa lưu ý kiểm tra sự tương thích về ngành nghề kinh doanh.",
      suggestion: "Yêu cầu đối tác cung cấp thông tin ngành nghề và đảm bảo giao dịch nằm trong phạm vi được phép kinh doanh."
    },
    // II. Đối tượng & Thực hiện (6-11)
    {
      stt: 6,
      section: "Đối tượng & Thực hiện",
      name: "Đối tượng hợp đồng",
      details: "Có mô tả cụ thể hàng hóa/dịch vụ/tài sản không",
      law: "Điều 398 BLDS 2015",
      risk: "Không rõ đối tượng → không xác định được nghĩa vụ phải thực hiện",
      check: text => /(?:đối tượng|phạm vi công việc|hàng hóa|tài sản|dịch vụ|mô tả)/i.test(text),
      message: "Không thấy mô tả cụ thể về đối tượng hợp đồng.",
      suggestion: "Ghi rõ danh mục hàng hóa, chi tiết dịch vụ hoặc mô tả cụ thể tài sản bàn giao trong điều khoản đối tượng."
    },
    {
      stt: 7,
      section: "Đối tượng & Thực hiện",
      name: "Tính hợp pháp của đối tượng",
      details: "Đối tượng giao dịch có bị cấm không",
      law: "Điều 123 BLDS 2015",
      risk: "Giao dịch vô hiệu nếu đối tượng vi phạm điều cấm",
      check: text => /(?:hợp pháp|phù hợp pháp luật|không vi phạm|quy định pháp luật)/i.test(text),
      message: "Cần khẳng định tính hợp pháp của đối tượng giao dịch.",
      suggestion: "Bổ sung cam kết của bên cung cấp rằng đối tượng hợp đồng là hoàn toàn hợp pháp và thuộc quyền sở hữu/sử dụng hợp pháp của mình."
    },
    {
      stt: 8,
      section: "Đối tượng & Thực hiện",
      name: "Số lượng/Khối lượng",
      details: "Có quy định cụ thể không",
      law: "Điều 433 BLDS 2015; Điều 39 LTM 2005",
      risk: "Tránh tranh chấp 'đã giao đủ chưa'",
      check: text => /(?:số lượng|khối lượng|diện tích|m2|mét vuông|đơn vị tính|chiếc|cái|tấn|kg|sản phẩm)/i.test(text),
      message: "Chưa quy định rõ số lượng hoặc khối lượng giao dịch.",
      suggestion: "Quy định cụ thể số lượng, khối lượng bằng cả số và chữ, kèm theo đơn vị đo lường chuẩn xác."
    },
    {
      stt: 9,
      section: "Đối tượng & Thực hiện",
      name: "Chất lượng/Tiêu chuẩn",
      details: "Có KPI/spcc/SLA/tiêu chuẩn nghiệm thu không",
      law: "Điều 432 BLDS 2015; Điều 39 LTM 2005",
      risk: "Không có chuẩn → không đánh giá được đạt/chưa đạt",
      check: text => /(?:chất lượng|tiêu chuẩn|yêu cầu kỹ thuật|thông số|KPI|SLA|quy chuẩn)/i.test(text),
      message: "Hợp đồng thiếu các tiêu chuẩn đánh giá chất lượng sản phẩm/dịch vụ.",
      suggestion: "Xây dựng bảng tiêu chuẩn kỹ thuật chi tiết hoặc chỉ số đo lường hiệu quả công việc (SLA/KPI) cụ thể."
    },
    {
      stt: 10,
      section: "Đối tượng & Thực hiện",
      name: "Thời hạn thực hiện",
      details: "Có deadline/mốc tiến độ không",
      law: "Điều 278 BLDS 2015",
      risk: "Không xác định được khi nào chậm tiến độ",
      check: text => /(?:thời hạn thực hiện|tiến độ|ngày hoàn thành|bàn giao|mốc thời gian|deadline)/i.test(text),
      message: "Chưa xác định rõ các mốc tiến độ thực hiện công việc.",
      suggestion: "Bổ sung thời hạn hoàn thành công việc cụ thể cho từng giai đoạn, hoặc quy định rõ ngày bàn giao cuối cùng."
    },
    {
      stt: 11,
      section: "Đối tượng & Thực hiện",
      name: "Địa điểm thực hiện",
      details: "Có quy định nơi giao hàng/cung cấp dịch vụ không",
      law: "Điều 277 BLDS 2015",
      risk: "Tránh tranh cãi về nơi thực hiện nghĩa vụ",
      check: text => /(?:địa điểm giao|địa điểm thực hiện|nơi giao|nơi cung cấp|bàn giao tại)/i.test(text),
      message: "Chưa quy định địa điểm thực hiện hợp đồng/giao nhận.",
      suggestion: "Ghi rõ địa chỉ cụ thể của kho bãi giao nhận hoặc văn phòng thực hiện dịch vụ."
    },
    // III. Giá trị & Thanh toán (12-18)
    {
      stt: 12,
      section: "Giá trị & Thanh toán",
      name: "Giá trị hợp đồng",
      details: "Giá trị đã rõ chưa, gồm/không gồm VAT?",
      law: "Điều 433 BLDS 2015; Luật Thuế GTGT",
      risk: "Tránh phát sinh tranh chấp giá trị thực trả",
      check: text => /(?:giá trị hợp đồng|tổng giá trị|đơn giá|thanh toán|thuế GTGT|VAT)/i.test(text),
      message: "Chưa phân định rõ giá trị hợp đồng đã bao gồm thuế VAT hay chưa.",
      suggestion: "Ghi rõ giá trị hợp đồng bằng số và bằng chữ, khẳng định rõ: 'đã bao gồm thuế GTGT' hoặc 'chưa bao gồm thuế GTGT'."
    },
    {
      stt: 13,
      section: "Giá trị & Thanh toán",
      name: "Điều kiện thanh toán",
      details: "Thanh toán theo mốc nào",
      law: "Điều 440 BLDS 2015",
      risk: "Không rõ điều kiện → khó đòi tiền",
      check: text => /(?:mốc thanh toán|đợt thanh toán|phương thức thanh toán|tạm ứng|chuyển khoản)/i.test(text),
      message: "Hợp đồng thiếu các điều kiện hoặc đợt thanh toán rõ ràng.",
      suggestion: "Phân chia thanh toán thành các mốc cụ thể gắn liền với tiến độ công việc hoặc sản phẩm hoàn thành."
    },
    {
      stt: 14,
      section: "Giá trị & Thanh toán",
      name: "Thời hạn thanh toán",
      details: "Deadline thanh toán cụ thể",
      law: "Điều 278 BLDS 2015",
      risk: "Không có deadline → khó xác định vi phạm",
      check: text => /(?:thời hạn thanh toán|trong vòng|ngày làm việc|kể từ ngày nhận)/i.test(text),
      message: "Chưa quy định rõ số ngày phải thanh toán sau khi đủ điều kiện.",
      suggestion: "Quy định rõ thời hạn thanh toán, ví dụ: 'Trong vòng 07 ngày làm việc kể từ ngày nhận đủ hồ sơ thanh toán hợp lệ.'"
    },
    {
      stt: 15,
      section: "Giá trị & Thanh toán",
      name: "Hồ sơ thanh toán",
      details: "Có yêu cầu hóa đơn/BBNT/chứng từ gì không",
      law: "Luật Kế toán 2015; Luật Thuế",
      risk: "Thiếu hồ sơ → bị từ chối thanh toán",
      check: text => /(?:hồ sơ thanh toán|chứng từ thanh toán|hóa đơn tài chính|biên bản nghiệm thu|BBNT|đề nghị thanh toán)/i.test(text),
      message: "Thiếu quy định cụ thể về danh mục hồ sơ thanh toán cần cung cấp.",
      suggestion: "Nêu rõ các chứng từ bắt buộc phải có để thanh toán: Hóa đơn GTGT, Biên bản nghiệm thu, Giấy đề nghị thanh toán..."
    },
    {
      stt: 16,
      section: "Giá trị & Thanh toán",
      name: "Chậm thanh toán",
      details: "Có lãi/phạt chậm trả không",
      law: "Điều 357, 468 BLDS 2015; Điều 306 LTM 2005",
      risk: "Tăng áp lực thanh toán, bù đắp chi phí vốn",
      check: text => /(?:chậm thanh toán|trễ hạn thanh toán|lãi chậm trả|lãi suất chậm|phạt chậm thanh toán)/i.test(text),
      message: "Không thấy chế tài đối với việc chậm thanh toán.",
      suggestion: "Bổ sung điều khoản phạt chậm thanh toán hoặc lãi chậm trả (ví dụ tính theo lãi suất cơ bản NHNN hoặc thỏa thuận cố định)."
    },
    {
      stt: 17,
      section: "Giá trị & Thanh toán",
      name: "Quyền & nghĩa vụ các bên",
      details: "Có quy định rõ từng bên phải làm gì không",
      law: "Điều 398 BLDS 2015",
      risk: "Tránh nghĩa vụ viết chung chung không enforce được",
      check: text => /(?:quyền của bên A|nghĩa vụ của bên A|quyền của bên B|nghĩa vụ của bên B|trách nhiệm của bên)/i.test(text),
      message: "Chưa quy định chi tiết phân định quyền và nghĩa vụ cho mỗi bên.",
      suggestion: "Tách bạch rõ ràng phần Quyền và Nghĩa vụ của Bên A, và Quyền và Nghĩa vụ của Bên B thành các khoản riêng."
    },
    {
      stt: 18,
      section: "Giá trị & Thanh toán",
      name: "Nghĩa vụ phối hợp",
      details: "Có deadline phản hồi/phê duyệt/tài liệu không",
      law: "Điều 275 BLDS 2015",
      risk: "Một bên trì hoãn nhưng không chịu trách nhiệm",
      check: text => /(?:phối hợp|hỗ trợ|phản hồi|phê duyệt|cung cấp tài liệu)/i.test(text),
      message: "Thiếu điều khoản ràng buộc nghĩa vụ phối hợp và thời hạn phản hồi thông tin.",
      suggestion: "Quy định thời hạn tối đa để bên kia phản hồi ý kiến hoặc phê duyệt tài liệu (ví dụ: trong vòng 03 ngày làm việc)."
    },
    // IV. Nghiệm thu & Vi phạm/Bồi thường (19-25)
    {
      stt: 19,
      section: "Nghiệm thu & Vi phạm/Bồi thường",
      name: "Nghiệm thu & Bàn giao",
      details: "Có nghiệm thu không",
      law: "Điều 441 BLDS 2015",
      risk: "Tránh tranh chấp thời điểm chuyển rủi ro, hoàn thành nghĩa vụ",
      check: text => /(?:nghiệm thu|bàn giao|biên bản nghiệm thu|kiểm tra nghiệm thu|BBNT)/i.test(text),
      message: "Hợp đồng chưa quy định về quy trình nghiệm thu hoặc bàn giao.",
      suggestion: "Bổ sung quy định về thời hạn, thành phần nghiệm thu và việc ký Biên bản nghiệm thu/bàn giao để ghi nhận hoàn thành nghĩa vụ."
    },
    {
      stt: 20,
      section: "Nghiệm thu & Vi phạm/Bồi thường",
      name: "Đặt cọc & Bảo đảm nghĩa vụ",
      details: "Có tiền đặt cọc và điều kiện hoàn trả cọc rõ ràng không",
      law: "Điều 328 BLDS 2015",
      risk: "Tránh mất cọc oan hoặc tranh chấp hoàn cọc",
      check: text => /(?:đặt cọc|tiền cọc|hoàn trả cọc|tịch thu cọc|biện pháp bảo đảm)/i.test(text),
      message: "Thiếu điều khoản quy định chi tiết về đặt cọc hoặc bảo đảm nghĩa vụ thực hiện.",
      suggestion: "Quy định rõ số tiền cọc, thời hạn hoàn trả cọc sau khi hoàn tất hợp đồng và các hành vi vi phạm dẫn đến tịch thu cọc."
    },
    {
      stt: 21,
      section: "Nghiệm thu & Vi phạm/Bồi thường",
      name: "Chế tài Phạt vi phạm",
      details: "Có thỏa thuận phạt vi phạm không",
      law: "Điều 418 BLDS 2015, Điều 301 Luật Thương mại 2005",
      risk: "Ràng buộc trách nhiệm và răn đe vi phạm",
      check: text => /(?:phạt vi phạm|vi phạm hợp đồng|phạt hợp đồng|biện pháp xử lý vi phạm)/i.test(text),
      message: "Không có quy định về phạt vi phạm hợp đồng.",
      suggestion: "Bổ sung điều khoản phạt vi phạm để nâng cao tính ràng buộc trách nhiệm của các bên khi xảy ra sai phạm."
    },
    {
      stt: 22,
      section: "Nghiệm thu & Vi phạm/Bồi thường",
      name: "Mức phạt vi phạm tối đa",
      details: "Mức phạt vi phạm có đúng luật không (tối đa 8% với thương mại)",
      law: "Điều 301 Luật Thương mại 2005",
      risk: "Tránh điều khoản bị vô hiệu do phạt quá mức quy định",
      check: text => /(?:tối đa 8%|không quá 8%|giới hạn mức phạt|8% giá trị)/i.test(text),
      message: "Cần lưu ý quy định giới hạn mức phạt vi phạm để tránh bị coi là trái luật và vô hiệu.",
      suggestion: "Nếu hợp đồng thương mại, hãy điều chỉnh mức phạt vi phạm không vượt quá 8% giá trị phần nghĩa vụ bị vi phạm."
    },
    {
      stt: 23,
      section: "Nghiệm thu & Vi phạm/Bồi thường",
      name: "Bồi thường thiệt hại",
      details: "Có thỏa thuận bồi thường thiệt hại không",
      law: "Điều 360, 419 BLDS 2015, Điều 302 Luật Thương mại 2005",
      risk: "Bù đắp thiệt hại thực tế phát sinh do vi phạm",
      check: text => /(?:bồi thường|thiệt hại|bồi thường thiệt hại|đền bù thiệt hại)/i.test(text),
      message: "Chưa quy định rõ về nghĩa vụ bồi thường thiệt hại khi vi phạm.",
      suggestion: "Thêm điều khoản: 'Bên vi phạm có nghĩa vụ bồi thường toàn bộ thiệt hại thực tế phát sinh cho bên bị vi phạm.'"
    },
    {
      stt: 24,
      section: "Nghiệm thu & Vi phạm/Bồi thường",
      name: "Áp dụng song song phạt và bồi thường",
      details: "Có thỏa thuận vừa phạt vừa bồi thường không",
      law: "Điều 418 BLDS 2015, Điều 307 Luật Thương mại 2005",
      risk: "Phải thỏa thuận rõ mới được áp dụng cả hai",
      check: text => /(?:vừa phạt vi phạm vừa bồi thường|song song cả phạt|phạt vi phạm và bồi thường)/i.test(text),
      message: "Chưa làm rõ mối quan hệ giữa phạt vi phạm và bồi thường thiệt hại.",
      suggestion: "Bổ sung quy định cho phép áp dụng song song cả phạt vi phạm lẫn yêu cầu bồi thường thiệt hại để bảo vệ tối đa quyền lợi."
    },
    {
      stt: 25,
      section: "Nghiệm thu & Vi phạm/Bồi thường",
      name: "Hoàn cảnh thay đổi cơ bản",
      details: "Có điều khoản điều chỉnh hợp đồng khi hoàn cảnh thay đổi cơ bản không",
      law: "Điều 420 BLDS 2015",
      risk: "Cơ sở để đàm phán lại khi biến động lớn về kinh tế/xã hội",
      check: text => /(?:hoàn cảnh thay đổi cơ bản|hoàn cảnh thay đổi|đàm phán lại|điều chỉnh hợp đồng)/i.test(text),
      message: "Thiếu điều khoản xử lý khi hoàn cảnh thực tế thay đổi cơ bản.",
      suggestion: "Thêm điều khoản quy định khi hoàn cảnh thay đổi cơ bản theo Điều 420 BLDS, các bên có quyền yêu cầu đàm phán lại hợp đồng."
    },
    // V. Miễn trách nhiệm, Bảo mật & SHTT (26-32)
    {
      stt: 26,
      section: "Miễn trách nhiệm, Bảo mật & SHTT",
      name: "Miễn trách nhiệm",
      details: "Có force majeure không",
      law: "Điều 351, 420 BLDS 2015; Điều 294 LTM 2005",
      risk: "Bảo vệ khi có sự kiện khách quan",
      check: text => /(?:bất khả kháng|force majeure|miễn trách nhiệm|sự kiện khách quan)/i.test(text),
      message: "Không thấy quy định chi tiết về sự kiện bất khả kháng.",
      suggestion: "Bổ sung điều khoản về Sự kiện bất khả kháng và nghĩa vụ thông báo kịp thời cho bên kia để được miễn trách nhiệm."
    },
    {
      stt: 27,
      section: "Miễn trách nhiệm, Bảo mật & SHTT",
      name: "Bảo mật",
      details: "Có định nghĩa thông tin mật và trách nhiệm bảo mật không",
      law: "Điều 21 Hiến pháp; BLDS; Luật SHTT",
      risk: "Bảo vệ thông tin nội bộ",
      check: text => /(?:bảo mật|thông tin mật|bí mật|không tiết lộ|confidential)/i.test(text),
      message: "Hợp đồng thiếu điều khoản bảo mật thông tin trao đổi.",
      suggestion: "Thêm nghĩa vụ bảo mật thông tin đối với cả hai bên trong quá trình thực hiện hợp đồng và sau khi chấm dứt."
    },
    {
      stt: 28,
      section: "Miễn trách nhiệm, Bảo mật & SHTT",
      name: "Dữ liệu cá nhân",
      details: "Có xử lý dữ liệu cá nhân không",
      law: "Điều 13-23 Nghị định 13/2023/NĐ-CP",
      risk: "Tránh vi phạm quy định bảo vệ dữ liệu",
      check: text => /(?:dữ liệu cá nhân|thông tin cá nhân|bảo vệ dữ liệu|nghị định 13)/i.test(text),
      message: "Chưa quy định nghĩa vụ bảo vệ dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP.",
      suggestion: "Bổ sung điều khoản cam kết bảo mật và xử lý dữ liệu cá nhân khách hàng đúng quy định pháp luật."
    },
    {
      stt: 29,
      section: "Miễn trách nhiệm, Bảo mật & SHTT",
      name: "SHTT",
      details: "Thành quả công việc/Deliverables thuộc về ai",
      law: "Điều 138, 139 Luật SHTT 2005 sửa đổi",
      risk: "Tránh tranh chấp quyền sở hữu sản phẩm",
      check: text => /(?:sở hữu trí tuệ|SHTT|bản quyền|tác quyền|thành quả công việc|deliverables)/i.test(text),
      message: "Hợp đồng chưa làm rõ quyền sở hữu trí tuệ đối với các thành phẩm làm ra.",
      suggestion: "Ghi rõ quyền sở hữu trí tuệ đối với thành quả công việc (deliverables) thuộc về bên thuê hay bên cung cấp dịch vụ."
    },
    {
      stt: 30,
      section: "Miễn trách nhiệm, Bảo mật & SHTT",
      name: "Chuyển giao/Subcontract",
      details: "Có được thuê phụ/chuyển giao không",
      law: "Điều 283, 365 BLDS 2015",
      risk: "Tránh đối tác tự ý giao cho bên khác",
      check: text => /(?:chuyển nhượng hợp đồng|thuê thầu phụ|nhà thầu phụ|subcontract|chuyển giao nghĩa vụ)/i.test(text),
      message: "Chưa giới hạn quyền thuê nhà thầu phụ hoặc chuyển nhượng nghĩa vụ hợp đồng.",
      suggestion: "Quy định rõ: 'Mọi việc thuê thầu phụ hoặc chuyển giao quyền, nghĩa vụ phải được sự đồng ý bằng văn bản của bên kia.'"
    },
    {
      stt: 31,
      section: "Miễn trách nhiệm, Bảo mật & SHTT",
      name: "Bảo hành/Bảo trì",
      details: "Có thời hạn/phạm vi bảo hành không",
      law: "Điều 446 BLDS 2015",
      risk: "Bảo vệ quyền sau bàn giao",
      check: text => /(?:bảo hành|bảo trì|hỗ trợ kỹ thuật|sửa chữa lỗi|khắc phục sự cố)/i.test(text),
      message: "Thiếu điều khoản bảo hành sản phẩm/dịch vụ sau khi bàn giao.",
      suggestion: "Quy định cụ thể thời hạn bảo hành (ví dụ: 12 tháng kể từ ngày nghiệm thu) và trách nhiệm khắc phục lỗi của bên cung cấp."
    },
    {
      stt: 32,
      section: "Miễn trách nhiệm, Bảo mật & SHTT",
      name: "Tạm ngừng thực hiện",
      details: "Có quyền tạm ngừng nếu bên kia vi phạm?",
      law: "Điều 428 BLDS 2015",
      risk: "Bảo vệ khi bị nợ tiền/vi phạm",
      check: text => /(?:tạm ngừng|tạm ngừng thực hiện|ngừng thực hiện|tạm hoãn thực hiện)/i.test(text),
      message: "Hợp đồng thiếu cơ chế tạm ngừng thực hiện khi có bên vi phạm nghĩa vụ.",
      suggestion: "Bổ sung quyền tạm ngừng thực hiện nghĩa vụ tương ứng nếu bên kia chậm trễ nghĩa vụ hoặc vi phạm hợp đồng."
    },
    // VI. Chấm dứt & Hiệu lực chung (33-39)
    {
      stt: 33,
      section: "Chấm dứt & Hiệu lực chung",
      name: "Chấm dứt hợp đồng",
      details: "Khi nào được chấm dứt",
      law: "Điều 428 BLDS 2015; Điều 312 LTM 2005",
      risk: "Cần exit mechanism rõ ràng",
      check: text => /(?:chấm dứt hợp đồng|hủy bỏ hợp đồng|đơn phương chấm dứt|chấm dứt trước hạn)/i.test(text),
      message: "Các trường hợp chấm dứt hợp đồng chưa được quy định chi tiết.",
      suggestion: "Liệt kê rõ các căn cứ được chấm dứt hợp đồng: do vi phạm, do thỏa thuận, do hoàn thành nghĩa vụ."
    },
    {
      stt: 34,
      section: "Chấm dứt & Hiệu lực chung",
      name: "Thời gian báo trước",
      details: "Bao lâu trước khi chấm dứt",
      law: "Tự do thỏa thuận - Điều 3 BLDS 2015",
      risk: "Tránh chấm dứt đột ngột",
      check: text => /(?:báo trước|thông báo trước|trước ít nhất|trước\s*\d+\s*(?:ngày|tháng))/i.test(text),
      message: "Thiếu thời hạn thông báo trước khi đơn phương chấm dứt hợp đồng.",
      suggestion: "Quy định cụ thể thời gian báo trước (ví dụ: phải thông báo bằng văn bản trước ít nhất 30 ngày)."
    },
    {
      stt: 35,
      section: "Chấm dứt & Hiệu lực chung",
      name: "Hậu quả chấm dứt",
      details: "Xử lý công việc dở dang/thanh toán thế nào",
      law: "Điều 427 BLDS 2015",
      risk: "Tránh tranh chấp hậu chấm dứt",
      check: text => /(?:hậu quả chấm dứt|công việc dở dang|nghĩa vụ còn lại|thanh lý hợp đồng|hoàn trả lại)/i.test(text),
      message: "Chưa quy định rõ việc thanh quyết toán phần việc dở dang khi chấm dứt hợp đồng.",
      suggestion: "Bổ sung điều khoản về bàn giao tài sản, thanh toán phần việc đã thực hiện và nghĩa vụ bảo mật sau chấm dứt."
    },
    {
      stt: 36,
      section: "Chấm dứt & Hiệu lực chung",
      name: "Luật áp dụng",
      details: "Luật nào điều chỉnh",
      law: "Điều 683 BLDS 2015 (nếu có yếu tố nước ngoài)",
      risk: "Xác định framework pháp lý",
      check: text => /(?:luật áp dụng|pháp luật điều chỉnh|luật điều chỉnh|pháp luật việt nam|luật việt nam)/i.test(text),
      message: "Hợp đồng chưa nêu rõ hệ thống pháp luật điều chỉnh.",
      suggestion: "Bổ sung điều khoản: 'Hợp đồng này được điều chỉnh và giải thích theo quy định của pháp luật Việt Nam.'"
    },
    {
      stt: 37,
      section: "Chấm dứt & Hiệu lực chung",
      name: "Giải quyết tranh chấp",
      details: "Tòa án/Trọng tài / Địa điểm",
      law: "Luật Trọng tài TM 2010; BLTTDS 2015",
      risk: "Xác định cơ chế xử lý tranh chấp",
      check: text => /(?:giải quyết tranh chấp|tòa án|trọng tài|hòa giải|phán quyết)/i.test(text),
      message: "Chưa quy định cơ quan giải quyết tranh chấp cụ thể.",
      suggestion: "Quy định rõ tranh chấp sẽ được giải quyết tại Tòa án nhân dân có thẩm quyền hoặc Trọng tài thương mại."
    },
    {
      stt: 38,
      section: "Chấm dứt & Hiệu lực chung",
      name: "Ngôn ngữ hợp đồng",
      details: "Song ngữ thì bản nào ưu tiên",
      law: "Điều 404 BLDS 2015",
      risk: "Tránh conflict diễn giải",
      check: text => /(?:ngôn ngữ|song ngữ|tiếng anh|tiếng việt|bản dịch|ưu tiên|prevail)/i.test(text),
      message: "Nếu hợp đồng có yếu tố song ngữ, cần quy định bản ngôn ngữ ưu tiên.",
      suggestion: "Nêu rõ bản ngôn ngữ nào (ví dụ: tiếng Việt) sẽ được ưu tiên áp dụng khi có sự khác biệt về cách diễn giải."
    },
    {
      stt: 39,
      section: "Chấm dứt & Hiệu lực chung",
      name: "Hiệu lực hợp đồng",
      details: "Có hiệu lực từ khi nào",
      law: "Điều 401 BLDS 2015",
      risk: "Xác định thời điểm phát sinh nghĩa vụ",
      check: text => /(?:có hiệu lực|ngày ký|kể từ ngày|hiệu lực hợp đồng)/i.test(text),
      message: "Không thấy điều khoản quy định rõ thời điểm phát sinh hiệu lực của hợp đồng.",
      suggestion: "Bổ sung câu: 'Hợp đồng này có hiệu lực kể từ ngày đại diện hợp pháp của hai bên ký tên và đóng dấu.'"
    },
    {
      stt: 40,
      section: "Chấm dứt & Hiệu lực chung",
      name: "Mặc định nghiệm thu",
      details: "Quá hạn phản hồi mà không có ý kiến thì có cơ chế mặc nhiên chấp thuận không",
      law: "Điều 3 BLDS 2015 (Tự do thỏa thuận) + Điều 441 BLDS 2015",
      risk: "Ngăn khách hàng kéo dài nghiệm thu vô hạn để trì hoãn thanh toán; thiếu cơ chế này bên cung cấp dịch vụ sẽ không có căn cứ pháp lý đòi thanh toán khi bên kia im lặng",
      check: text => /(?:mặc nhiên|mặc định.*chấp thuận|không.*phản hồi.*xem như|hết hạn.*coi như|tự động.*nghiệm thu|không.*ý kiến.*coi như đồng ý)/i.test(text),
      message: "Thiếu cơ chế 'mặc định nghiệm thu' — nếu bên mua không phản hồi trong thời hạn quy định thì được coi là đã chấp thuận.",
      suggestion: "Bổ sung điều khoản: 'Nếu trong vòng 05 ngày làm việc kể từ ngày nhận được đề nghị nghiệm thu, Bên B không có văn bản phản hồi ý kiến, thì được coi là Bên B đã chấp thuận kết quả và Bên A có quyền lập hóa đơn và yêu cầu thanh toán.'"
    }
  ];

  /**
   * Run all validation checks on contract text.
   */
  function check(text, category = "Hợp đồng Thuê nhà", documentType = "formal_contract", dismissedIds = new Set()) {
    if (!text) return { formatErrors: [], spellingErrors: [], overallScore: 0, checklistResults: [] };

    const bypassFormalRules = ["header-republic", "header-motto", "copy-count", "dispute-resolution", "contract-title"];
    const isFormal = documentType === "formal_contract";

    const formatErrors = formatRules
      .filter(rule => {
        if (!isFormal && bypassFormalRules.includes(rule.id)) {
          return false;
        }

        if (rule.id === "party-a") {
          if (documentType === "contract_table" || documentType === "informal") return false;
          return !/BÊN\s*(?:CHO\s*THUÊ|CHO\s*VAY|BẢO\s*HIỂM|BÁN|CUNG\s*CẤP|A)[:\s]/i.test(text);
        }
        if (rule.id === "party-b") {
          if (documentType === "contract_table" || documentType === "informal") return false;
          return !/BÊN\s*(?:THUÊ|VAY|MUA\s*BẢO\s*HIỂM|MUA|SỬ\s*DỤNG|B)[:\s]/i.test(text);
        }

        return !rule.check(text);
      })
      .map(rule => ({
        id: rule.id,
        name: rule.name,
        severity: rule.severity,
        message: rule.message,
        suggestion: rule.suggestion
      }));

    const spellingErrors = [];
    spellingRules.forEach(rule => {
      const spellingId = `spelling-${rule.note.replace(/\s+/g, '-').toLowerCase()}`;
      rule.wrong.lastIndex = 0;
      const matches = text.match(rule.wrong);
      if (matches) {
        spellingErrors.push({
          id: spellingId,
          found: matches[0],
          correct: rule.correct,
          note: rule.note,
          count: matches.length
        });
      }
    });

    // Run 39-item checklist
    const checklistResults = checklistRules.map(rule => {
      const passed = rule.check(text);
      return {
        stt: rule.stt,
        section: rule.section,
        name: rule.name,
        details: rule.details,
        law: rule.law,
        risk: rule.risk,
        message: rule.message,
        suggestion: rule.suggestion,
        passed: passed
      };
    });

    // Calculate overall score (formatting/spelling)
    const activeFormatErrors = formatErrors.filter(e => !dismissedIds.has(e.id));
    const activeSpellingErrors = spellingErrors.filter(e => !dismissedIds.has(e.id));

    const errorPoints = activeFormatErrors.filter(e => e.severity === "error").length * 10;
    const warnPoints = activeFormatErrors.filter(e => e.severity === "warning").length * 5;
    const spellingPoints = Math.min(20, activeSpellingErrors.length * 3);
    const overallScore = Math.max(0, 100 - errorPoints - warnPoints - spellingPoints);

    return { formatErrors, spellingErrors, overallScore, checklistResults };
  }

  /**
   * Build HTML for the validation panel.
   */
  function buildValidationHTML(result, dismissedIds = new Set()) {
    const { formatErrors, spellingErrors, overallScore, checklistResults = [] } = result;

    const activeFormatErrorsCount = formatErrors.filter(e => !dismissedIds.has(e.id)).length;
    const activeSpellingErrorsCount = spellingErrors.filter(e => !dismissedIds.has(e.id)).length;
    const activeErrorsCount = activeFormatErrorsCount + activeSpellingErrorsCount;

    // Sub-tab Navigation
    const tabsHTML = `
      <div class="validator-sub-tabs" style="display:flex; margin-bottom:1.25rem; border-bottom:1px solid var(--border-light); gap:0.5rem; padding-bottom:0.5rem;">
        <button class="v-subtab-btn ${activeSubTab === 'checklist' ? 'active' : ''}" data-tab="checklist" style="flex:1; padding:0.6rem 0.5rem; border:none; background:none; color:var(--text-muted); cursor:pointer; font-weight:700; text-align:center; border-radius:6px; font-size:0.82rem; transition:all 0.2s;">🔍 Checklist 39 Hạng mục</button>
        <button class="v-subtab-btn ${activeSubTab === 'format' ? 'active' : ''}" data-tab="format" style="flex:1; padding:0.6rem 0.5rem; border:none; background:none; color:var(--text-muted); cursor:pointer; font-weight:700; text-align:center; border-radius:6px; font-size:0.82rem; transition:all 0.2s;">✍️ Thể thức &amp; Chính tả (${activeErrorsCount})</button>
      </div>
    `;

    if (activeSubTab === "checklist") {
      const totalCount = checklistResults.length;
      const passedCount = checklistResults.filter(r => r.passed).length;
      const checklistScore = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 100;

      // Group checklist results by section
      const sectionsMap = {};
      checklistResults.forEach(r => {
        if (!sectionsMap[r.section]) {
          sectionsMap[r.section] = [];
        }
        sectionsMap[r.section].push(r);
      });

      const sectionsOrder = [
        "Chủ thể & Tư cách pháp lý",
        "Đối tượng & Thực hiện",
        "Giá trị & Thanh toán",
        "Nghiệm thu & Vi phạm/Bồi thường",
        "Miễn trách nhiệm, Bảo mật & SHTT",
        "Chấm dứt & Hiệu lực chung"
      ];

      const complianceBar = `
        <div class="checklist-compliance-bar" style="margin-bottom:1.25rem; background:rgba(255,255,255,0.03); padding:1rem; border-radius:10px; border:1px solid var(--border-light);">
          <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; font-size:0.82rem;">
            <span style="font-weight:600; color:var(--text-muted);">Độ tuân thủ checklist rà soát:</span>
            <strong style="color:${checklistScore >= 70 ? 'var(--risk-green)' : checklistScore >= 40 ? 'var(--risk-yellow)' : 'var(--risk-red)'}">${passedCount}/${totalCount} hạng mục đạt (${checklistScore}%)</strong>
          </div>
          <div class="vscore-bar" style="height:6px; background:rgba(255,255,255,0.06); border-radius:99px; overflow:hidden;">
            <div class="vscore-fill" style="width: ${checklistScore}%; height:100%; background:${checklistScore >= 70 ? 'var(--risk-green)' : checklistScore >= 40 ? 'var(--risk-yellow)' : 'var(--risk-red)'}; transition:width 0.3s ease;"></div>
          </div>
        </div>
      `;

      let indexRoman = 1;
      const romanNumerals = ["I", "II", "III", "IV", "V", "VI"];

      const checklistHTML = sectionsOrder.map((sectionName, idx) => {
        const items = sectionsMap[sectionName] || [];
        const passedSectionCount = items.filter(r => r.passed).length;
        const roman = romanNumerals[idx] || (idx + 1);

        const itemsHTML = items.map(rule => {
          return `
            <details class="checklist-item-details ${rule.passed ? 'passed' : 'warning'}" style="margin-bottom:0.5rem; background:rgba(255,255,255,0.02); border-radius:6px; border:1px solid var(--border-light); overflow:hidden;">
              <summary class="checklist-item-summary" style="display:flex; justify-content:space-between; align-items:center; padding:0.6rem 0.8rem; cursor:pointer; font-size:0.82rem; font-weight:700; user-select:none; outline:none; transition:background 0.2s;">
                <div style="display:flex; align-items:center; gap:0.4rem;">
                  <span class="checklist-status-icon">${rule.passed ? '✅' : '⚠️'}</span>
                  <span>${rule.stt}. ${rule.name}</span>
                </div>
                <span class="checklist-status-badge ${rule.passed ? 'passed' : 'warning'}" style="font-size:0.7rem; font-weight:700; padding:0.15rem 0.4rem; border-radius:4px; text-transform:uppercase; border:1px solid transparent; background:${rule.passed ? 'var(--risk-green-bg)' : 'var(--risk-yellow-bg)'}; border-color:${rule.passed ? 'var(--risk-green-border)' : 'var(--risk-yellow-border)'}; color:${rule.passed ? 'var(--risk-green)' : 'var(--risk-yellow)'};">${rule.passed ? 'Đã có' : 'Chưa rõ'}</span>
              </summary>
              <div class="checklist-item-content" style="padding:0.75rem 0.8rem; border-top:1px solid var(--border-light); font-size:0.8rem; line-height:1.5; color:var(--text-main); background:rgba(0,0,0,0.05);">
                <div style="margin-bottom:0.4rem;"><strong>Nội dung cần kiểm tra:</strong> <span style="color:var(--text-muted);">${rule.details}</span></div>
                <div style="margin-bottom:0.4rem;"><strong>Cơ sở pháp lý:</strong> <span style="font-weight:600; color:var(--secondary);">${rule.law}</span></div>
                <div style="margin-bottom:0.5rem;"><strong>Vì sao phải rà soát/Rủi ro:</strong> <em style="color:var(--text-muted);">${rule.risk}</em></div>
                <div class="checklist-suggest" style="padding:0.5rem; border-radius:4px; background:${rule.passed ? 'rgba(16,185,129,0.05)' : 'rgba(245,158,11,0.05)'}; border:1px solid ${rule.passed ? 'var(--risk-green-border)' : 'var(--risk-yellow-border)'}; color:${rule.passed ? 'var(--risk-green)' : 'var(--risk-yellow)'};">
                  💡 <strong>Gợi ý:</strong> ${rule.passed ? 'Đã phát hiện điều khoản tương tự trong văn bản hợp đồng.' : rule.suggestion}
                </div>
              </div>
            </details>
          `;
        }).join("");

        return `
          <div class="checklist-section-group" style="margin-bottom:1rem;">
            <div class="checklist-section-header" style="font-size:0.8rem; font-weight:800; text-transform:uppercase; color:var(--primary-light); letter-spacing:0.04em; margin-bottom:0.5rem; display:flex; justify-content:space-between; align-items:center;">
              <span>${roman}. ${sectionName}</span>
              <span style="font-size:0.75rem; color:var(--text-muted); font-weight:600;">${passedSectionCount}/${items.length} đạt</span>
            </div>
            ${itemsHTML}
          </div>
        `;
      }).join("");

      return tabsHTML + complianceBar + checklistHTML;
    }

    // Format & Spelling sub-tab view (original layout)
    if (activeFormatErrorsCount === 0 && activeSpellingErrorsCount === 0) {
      return tabsHTML + `
        <div class="validator-score-bar">
          <span>Điểm tuân thủ định dạng pháp lý:</span>
          <div class="vscore-bar">
            <div class="vscore-fill" style="width: ${overallScore}%; background: ${overallScore >= 70 ? "#10B981" : overallScore >= 40 ? "#F59E0B" : "#EF4444"}"></div>
          </div>
          <span class="vscore-num">${overallScore}/100</span>
        </div>
        <div class="validator-pass"><span>✅</span> Không phát hiện lỗi chính tả hoặc định dạng pháp lý nào cần xử lý!</div>
      `;
    }

    const formatItems = formatErrors.map(e => {
      const isDismissed = dismissedIds.has(e.id);
      return `
        <div class="validator-item validator-${e.severity} ${isDismissed ? 'dismissed' : ''}" id="val-item-${e.id}">
          <div class="validator-item-header" style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
            <div style="display:flex; align-items:center; gap:0.4rem;">
              <span class="validator-icon">${e.severity === "error" ? "❌" : "⚠️"}</span>
              <strong>${e.name}</strong>
            </div>
            ${!isDismissed ? `<button class="btn-dismiss-warning" data-rule-id="${e.id}">✅ Bỏ qua</button>` : ''}
          </div>
          <p class="validator-msg">${e.message}</p>
          <p class="validator-suggest">💡 <em>${e.suggestion}</em></p>
        </div>
      `;
    }).join("");

    const spellingItems = spellingErrors.length > 0 ? `
      <div class="validator-section-title" style="margin-top:1rem;">✍️ Lỗi Chính tả & Thể thức</div>
      ${spellingErrors.map(e => {
        const isDismissed = dismissedIds.has(e.id);
        return `
          <div class="validator-item validator-spelling ${isDismissed ? 'dismissed' : ''}" id="val-item-${e.id}">
            <div class="validator-item-header" style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
              <div style="display:flex; align-items:center; gap:0.4rem;">
                <span class="validator-icon">📝</span>
                <strong>${e.note}</strong>
              </div>
              ${!isDismissed ? `<button class="btn-dismiss-warning" data-spelling-id="${e.id}">✅ Bỏ qua</button>` : ''}
            </div>
            <p class="validator-msg">Phát hiện: "<span class="spelling-wrong">${e.found}</span>" (${e.count} lần) → Nên dùng: "<span class="spelling-correct">${e.correct}</span>"</p>
          </div>
        `;
      }).join("")}
    ` : "";

    return tabsHTML + `
      <div class="validator-score-bar">
        <span>Điểm tuân thủ định dạng pháp lý:</span>
        <div class="vscore-bar">
          <div class="vscore-fill" style="width: ${overallScore}%; background: ${overallScore >= 70 ? "#10B981" : overallScore >= 40 ? "#F59E0B" : "#EF4444"}"></div>
        </div>
        <span class="vscore-num">${overallScore}/100</span>
      </div>
      <div class="validator-section-title">🗂️ Lỗi Định dạng Pháp lý</div>
      ${formatItems}
      ${spellingItems}
    `;
  }

  return { check, buildValidationHTML, getActiveSubTab, setActiveSubTab };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = ContractValidator;
} else {
  window.ContractValidator = ContractValidator;
}
