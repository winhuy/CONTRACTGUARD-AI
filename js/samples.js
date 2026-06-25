/**
 * ContractGuard AI v2.0 - Enhanced Mock Contracts with Real-World Examples
 * Each risk now includes: realWorldExample, ambiguityScore, and lawUrl for source citations.
 */

const SampleContracts = {
  rental: {
    id: "rental",
    title: "Hợp đồng Thuê nhà Trọ Sinh viên",
    category: "Hợp đồng Thuê nhà",
    documentType: "formal_contract",
    summary: "Hợp đồng khá đầy đủ để test app. Tuy nhiên, nếu dùng thật thì nên chỉnh: 1. Quyền tăng giá thuê đơn phương bất lợi, 2. Tịch thu cọc vô điều kiện cho lỗi vi phạm nhỏ, 3. Bắt người thuê chịu phí sửa hạ tầng, 4. Giá điện vượt khung EVN. Kết luận: Hợp đồng ổn để test app. Nếu dùng thật, chấm khoảng 4.2/10. Nên chỉnh mạnh nhất ở điều khoản tăng giá và tịch thu cọc.",
    score: 42,
    metrics: { red: 3, yellow: 1, green: 2 },
    fullText: `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
---
HỢP ĐỒNG THUÊ PHÒNG TRỌ

Hôm nay, ngày 15 tháng 08 năm 2025, tại Hà Nội, chúng tôi gồm:
BÊN CHO THUÊ (BÊN A): Nguyễn Văn A
BÊN THUÊ (BÊN B): Trần Thị B (Sinh viên trường Đại học X)

Hai bên thống nhất ký kết hợp đồng thuê phòng trọ tại số 12, ngõ 34, đường Cầu Giấy, Hà Nội với các điều khoản sau:

ĐIỀU 1: ĐỐI TƯỢNG VÀ THỜI HẠN THUÊ
1.1. Bên A đồng ý cho Bên B thuê phòng trọ số 302, diện tích 20m2.
1.2. Thời hạn thuê là 12 tháng kể từ ngày ký hợp đồng này.
1.3. Đặt cọc: Bên B giao cho Bên A số tiền đặt cọc là 5.000.000 VNĐ (Năm triệu đồng chẵn) ngay khi ký hợp đồng để bảo đảm thực hiện nghĩa vụ.

ĐIỀU 2: GIÁ THUÊ VÀ PHƯƠNG THỨC THANH TOÁN
2.1. Giá thuê phòng cố định là 2.500.000 VNĐ/tháng. Tuy nhiên, Bên cho thuê có quyền điều chỉnh giá thuê nhà vào bất kỳ thời điểm nào dựa trên biến động thị trường mà không cần sự đồng ý của Bên thuê.
2.2. Tiền nhà thanh toán vào ngày 05 hàng tháng. Nếu thanh toán trễ quá 03 ngày, Bên B sẽ bị phạt 10% tiền nhà của tháng đó.
2.3. Tiền điện được tính cố định là 5.000đ/kWh, tiền nước là 150.000đ/người/tháng.

ĐIỀU 3: BẢO TRÌ VÀ SỬ DỤNG TÀI SẢN
3.1. Bên B phải giữ gìn phòng trọ sạch sẽ, giữ trật tự chung. Không đi về quá 23h00 hàng ngày.
3.2. Bên thuê chịu hoàn toàn mọi chi phí sửa chữa các hư hại xảy ra trong nhà trong suốt thời gian thuê, bao gồm cả các hư hỏng kết cấu cơ sở hạ tầng, đường ống nước ngầm, và hệ thống điện âm tường.
3.3. Bên A có quyền kiểm tra đột xuất phòng trọ của Bên B bất kỳ lúc nào mà không cần báo trước để đảm bảo an ninh phòng chống cháy nổ.

ĐIỀU 4: ĐƠN PHƯƠNG CHẤM DỨT VÀ XỬ LÝ TIỀN CỌC
4.1. Trường hợp Bên thuê chấm dứt hợp đồng trước hạn vì bất kỳ lý do gì, hoặc vi phạm bất kỳ nội quy nào của tòa nhà (bao gồm cả việc đi về muộn sau 11h đêm), Bên cho thuê có quyền tịch thu toàn bộ 100% tiền đặt cọc mà không hoàn trả dưới bất kỳ hình thức nào.
4.2. Bên A có quyền đơn phương chấm dứt hợp đồng nếu Bên B không đóng tiền nhà quá 05 ngày. Khi chấm dứt, Bên A có quyền yêu cầu Bên B dọn ra khỏi phòng ngay lập tức và tịch thu toàn bộ đồ đạc tài sản còn lại trong phòng của Bên B để cấn trừ nợ.

ĐIỀU 5: ĐIỀU KHOẢN CHUNG
Hợp đồng được lập thành 02 bản, có giá trị pháp lý như nhau, mỗi bên giữ 01 bản để thực hiện.`,
    risks: [
      {
        id: "rental-risk-1",
        title: "Quyền đơn phương tăng giá thuê vô lý",
        clauseText: "Bên cho thuê có quyền điều chỉnh giá thuê nhà vào bất kỳ thời điểm nào dựa trên biến động thị trường mà không cần sự đồng ý của Bên thuê.",
        severity: "red",
        ambiguityScore: 9,
        lawReference: "Điều 481 Bộ luật Dân sự 2015 + Điều 16 Luật Bảo vệ quyền lợi người tiêu dùng 2010",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx#dieu481",
        lawContent: "Điều 481 BLDS 2015: Giá thuê do các bên thỏa thuận. Điều 16 Luật BVNTD: Không có hiệu lực điều khoản 'cho phép tổ chức kinh doanh đơn phương thay đổi điều kiện của hợp đồng đã thỏa thuận với người tiêu dùng'.",
        explanation: "Điều khoản này vi phạm nguyên tắc bình đẳng, tự nguyện trong hợp đồng dân sự. Từ 'bất kỳ thời điểm nào' là điều khoản mập mờ cực kỳ nguy hiểm, trao quyền tuyệt đối cho chủ nhà mà không có bất kỳ giới hạn nào.",
        realWorldExample: "🔴 Tình huống thực tế: Bạn ký thuê phòng tháng 9 với giá 2.5 triệu. Tháng 11, chủ nhà thông báo tăng lên 4 triệu vì 'thị trường tăng'. Bạn từ chối, chủ nhà tuyên bố bạn vi phạm hợp đồng và tịch thu toàn bộ 5 triệu tiền cọc. Bạn bị kẹt giữa việc chấp nhận giá vô lý hoặc mất tiền cọc, trong khi đang giữa năm học không thể chuyển đi.",
        suggestion: "Đề xuất thay thế: 'Giá thuê cố định là 2.500.000 VNĐ/tháng trong suốt thời hạn 12 tháng của hợp đồng này. Bất kỳ thay đổi giá thuê nào chỉ có hiệu lực kể từ kỳ gia hạn hợp đồng tiếp theo và phải được cả hai bên đồng ý bằng văn bản trước ít nhất 60 ngày.'"
      },
      {
        id: "rental-risk-2",
        title: "Tịch thu cọc vô điều kiện do lỗi nhỏ",
        clauseText: "Trường hợp Bên thuê chấm dứt hợp đồng trước hạn vì bất kỳ lý do gì, hoặc vi phạm bất kỳ nội quy nào của tòa nhà (bao gồm cả việc đi về muộn sau 11h đêm), Bên cho thuê có quyền tịch thu toàn bộ 100% tiền đặt cọc mà không hoàn trả dưới bất kỳ hình thức nào.",
        severity: "red",
        ambiguityScore: 8,
        lawReference: "Khoản 2 Điều 328 Bộ luật Dân sự 2015 + Điều 119 Luật Nhà ở 2023",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx#dieu328",
        lawContent: "Điều 328 BLDS 2015: Tiền cọc chỉ mất khi bên đặt cọc 'từ chối giao kết, thực hiện hợp đồng', không phải do vi phạm nội quy sinh hoạt. Điều 119 Luật Nhà ở 2023: Tiền cọc tối đa 2 tháng tiền thuê.",
        explanation: "Việc đánh đồng vi phạm nội quy nhỏ (đi về muộn) với chấm dứt hợp đồng để tịch thu cọc là bất hợp lý và trái pháp luật. Hơn nữa, mức cọc 5 triệu = 2 tháng tiền thuê là đúng luật nhưng điều kiện tịch thu thì sai hoàn toàn.",
        realWorldExample: "🔴 Tình huống thực tế: Bạn có việc cấp bách về nhà lúc 11h30 tối sau khi ôn thi. Chủ nhà phát hiện và thông báo bạn vi phạm nội quy, tuyên bố tịch thu toàn bộ 5 triệu tiền cọc. Bạn vẫn tiếp tục ở và đóng tiền thuê đúng hạn, nhưng cuối hợp đồng chủ nhà từ chối trả lại cọc với lý do 'đã vi phạm nội quy'. Bạn mất 5 triệu chỉ vì về nhà muộn một lần.",
        suggestion: "Đề xuất thay thế: 'Tiền đặt cọc được hoàn trả đầy đủ trong vòng 05 ngày làm việc sau khi Bên B trả phòng đúng hạn và không còn bất kỳ nghĩa vụ tài chính nào. Trường hợp Bên B chấm dứt hợp đồng trước hạn, phải thông báo trước 30 ngày và chỉ mất tối đa 1 tháng tiền thuê làm phí phạt. Các vi phạm nội quy nhỏ được xử lý bằng nhắc nhở lần 1, cảnh báo bằng văn bản lần 2, và chỉ xem xét chấm dứt hợp đồng từ lần vi phạm thứ 3 trở đi.'"
      },
      {
        id: "rental-risk-3",
        title: "Bắt người thuê trả tiền sửa kết cấu hạ tầng",
        clauseText: "Bên thuê chịu hoàn toàn mọi chi phí sửa chữa các hư hại xảy ra trong nhà trong suốt thời gian thuê, bao gồm cả các hư hỏng kết cấu cơ sở hạ tầng, đường ống nước ngầm, và hệ thống điện âm tường.",
        severity: "red",
        ambiguityScore: 6,
        lawReference: "Điều 477 Bộ luật Dân sự 2015",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx#dieu477",
        lawContent: "Điều 477 BLDS 2015: Bên cho thuê có nghĩa vụ 'bảo dưỡng, sửa chữa tài sản thuê theo định kỳ hoặc khi tài sản thuê bị hư hỏng không do lỗi của bên thuê'. Bên thuê chỉ chịu trách nhiệm sửa chữa hư hỏng do lỗi của mình gây ra.",
        explanation: "Cụm từ 'hoàn toàn mọi chi phí sửa chữa' và 'bao gồm cả' là điều khoản tổng quát vô lý. Hệ thống điện âm tường, ống nước ngầm, kết cấu hạ tầng là phần cố định của bất động sản thuộc sở hữu chủ nhà — hao mòn tự nhiên hoặc lỗi xây dựng không thể đổ lên người thuê.",
        realWorldExample: "🔴 Tình huống thực tế: Sau 8 tháng thuê phòng, đường ống nước ngầm trong tường bị rò rỉ (hỏng do hao mòn tự nhiên sau nhiều năm). Chủ nhà xuất trình hợp đồng và bắt bạn trả 12 triệu đồng tiền phí sửa chữa đục tường thay đường ống. Bạn không dùng nước sai cách nhưng vẫn phải trả vì điều khoản 'bao gồm cả đường ống nước ngầm'.",
        suggestion: "Đề xuất thay thế: 'Bên B chịu trách nhiệm sửa chữa và bồi thường các hư hỏng do lỗi trực tiếp của mình gây ra (ví dụ: vỡ kính cửa sổ, hỏng khóa do sử dụng sai, hỏng thiết bị vệ sinh do cố ý). Bên A chịu toàn bộ chi phí sửa chữa hệ thống điện âm tường, ống nước ngầm, thấm dột từ trần/mái, và kết cấu hạ tầng tòa nhà — trừ khi có bằng chứng Bên B cố tình gây ra hư hỏng.'"
      },
      {
        id: "rental-risk-4",
        title: "Giá điện vượt quy định Nhà nước",
        clauseText: "Tiền điện được tính cố định là 5.000đ/kWh, tiền nước là 150.000đ/người/tháng.",
        severity: "yellow",
        ambiguityScore: 3,
        lawReference: "Thông tư 12/2023/TT-BCT và Nghị định 17/2022/NĐ-CP",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Thuong-mai/Thong-tu-12-2023-TT-BCT-quy-dinh-gia-ban-le-dien-597893.aspx",
        lawContent: "Thông tư 12/2023/TT-BCT quy định biểu giá bán lẻ điện sinh hoạt bậc thang. Bậc cao nhất (trên 400 kWh) chỉ khoảng 3.460 VNĐ/kWh. Chủ nhà trọ thu vượt mức này có thể bị phạt từ 20-30 triệu đồng theo Nghị định 17/2022/NĐ-CP.",
        explanation: "Mức giá 5.000đ/kWh vượt hơn 44% so với giá bán lẻ điện sinh hoạt tối đa của EVN (~3.460đ/kWh bậc 6). Chủ nhà đang trục lợi qua giá điện — đây không chỉ là vi phạm hợp đồng mà còn vi phạm pháp luật điện lực.",
        realWorldExample: "⚠️ Tình huống thực tế: Mùa hè bạn dùng điều hòa. Tháng 7, số kWh là 200 đơn vị. Giá EVN thực tế: 200 x 2.700đ = 540.000đ. Giá chủ nhà thu: 200 x 5.000đ = 1.000.000đ. Bạn bị thu thêm 460.000đ/tháng một cách bất hợp pháp. Trong 12 tháng hè, bạn mất khoảng 2.5-4 triệu đồng tiền điện ngoài quy định.",
        suggestion: "Đề xuất thay thế: 'Tiền điện được tính theo chỉ số công tơ riêng của phòng, áp dụng đúng theo biểu giá bán lẻ điện sinh hoạt của Tập đoàn Điện lực Việt Nam (EVN) dành cho nhà trọ tại thời điểm tính. Tiền nước tính theo đồng hồ đo và theo đơn giá nước sinh hoạt của nhà nước tại địa phương.'"
      },
      {
        id: "rental-safe-1",
        title: "Xác định rõ đối tượng và diện tích thuê",
        clauseText: "Bên A đồng ý cho Bên B thuê phòng trọ số 302, diện tích 20m2.",
        severity: "green",
        ambiguityScore: 1,
        lawReference: "Điều 472 Bộ luật Dân sự 2015",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx#dieu472",
        lawContent: "Hợp đồng thuê tài sản phải xác định rõ đối tượng là tài sản nào, tại địa chỉ nào và tình trạng của tài sản đó.",
        explanation: "Điều khoản xác định rõ phòng số 302 và diện tích 20m2. Điều này giúp tránh tranh chấp về đối tượng thuê và tạo cơ sở pháp lý rõ ràng.",
        realWorldExample: "✅ Tình huống tích cực: Nếu chủ nhà sau này cố tình gán cho bạn phòng khác nhỏ hơn hoặc xấu hơn, bạn có thể viện dẫn chính xác điều khoản này để bảo vệ quyền lợi của mình.",
        suggestion: "Giữ nguyên. Có thể bổ sung thêm: mô tả tình trạng ban đầu của phòng (sàn, tường, cửa, thiết bị đi kèm) để làm căn cứ khi bàn giao lại."
      },
      {
        id: "rental-safe-2",
        title: "Số lượng bản hợp đồng rõ ràng",
        clauseText: "Hợp đồng được lập thành 02 bản, có giá trị pháp lý như nhau, mỗi bên giữ 01 bản để thực hiện.",
        severity: "green",
        ambiguityScore: 1,
        lawReference: "Điều 119 Luật Nhà ở 2023",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Bat-dong-san/Luat-Nha-o-2023-27-2023-QH15-581019.aspx",
        lawContent: "Hợp đồng thuê nhà ở phải được lập thành văn bản và mỗi bên giữ một bản có giá trị pháp lý như nhau.",
        explanation: "Điều khoản tuân thủ đúng quy định về hình thức hợp đồng thuê nhà. Việc mỗi bên giữ một bản gốc bảo vệ quyền lợi của cả hai phía.",
        realWorldExample: "✅ Tình huống tích cực: Nếu xảy ra tranh chấp, cả hai bên đều có bản hợp đồng gốc để đối chiếu. Tránh được tình trạng chủ nhà tự sửa bản hợp đồng mà bạn không giữ.",
        suggestion: "Giữ nguyên. Đây là điều khoản tốt và bắt buộc theo luật."
      }
    ]
  },

  loan: {
    id: "loan",
    title: "Hợp đồng Vay tiền Tiêu dùng Cá nhân",
    category: "Hợp đồng Vay vốn",
    documentType: "formal_contract",
    summary: "Hợp đồng có đủ thông tin số tiền và thời hạn. Tuy nhiên, nếu dùng thật thì nên chỉnh: 1. Lãi suất và phí ẩn vượt gấp 3 lần trần pháp luật (60%/năm), 2. Trừ phí thẩm định từ số tiền giải ngân, 3. Phạt chậm trả chồng chất tính trên dư nợ gốc ban đầu, 4. Biện pháp đòi nợ xâm phạm đời tư. Kết luận: Hợp đồng chỉ dùng để test app. Nếu dùng thật, chấm khoảng 2.8/10. Phải sửa triệt để điều khoản lãi suất và đòi nợ.",
    score: 28,
    metrics: { red: 3, yellow: 1, green: 1 },
    fullText: `HỢP ĐỒNG VAY TIỀN CÁ NHÂN
(Số: 8829/HĐV-CG)

Hôm nay, tại văn phòng Giao dịch Tài chính Tiện lợi, các bên gồm:
BÊN CHO VAY (Bên A): Công ty Đầu tư Tài chính Thịnh Vượng (Đại diện ứng dụng vay online EasyMoney)
BÊN VAY (Bên B): Nguyễn Văn C (Số CCCD: 00120200xxxx)

Sau khi thỏa thuận, Bên A đồng ý giải ngân khoản vay cho Bên B với các điều kiện sau:

ĐIỀU 1: KHOẢN VAY VÀ THỜI HẠN GIẢI NGÂN
1.1. Số tiền cho vay: 10.000.000 VNĐ (Mười triệu đồng chẵn).
1.2. Thời hạn vay: 06 tháng kể từ ngày 15/06/2026.
1.3. Khoản vay sẽ được giải ngân trực tiếp vào tài khoản ngân hàng của Bên B sau khi trừ đi Phí thẩm định hồ sơ ban đầu trị giá 1.500.000 VNĐ.

ĐIỀU 2: LÃI SUẤT VÀ PHÍ DỊCH VỤ
2.1. Lãi suất cho vay thỏa thuận là 2.5% mỗi tháng, cộng thêm phí quản lý khoản vay là 1.5% mỗi tháng và phí dịch vụ hồ sơ 1% mỗi tháng.
2.2. Tiền lãi và các khoản phí được Bên B thanh toán hàng tháng vào ngày giải ngân. Nếu quá hạn thanh toán dù chỉ 01 ngày, lãi suất phạt chậm trả sẽ được tính bằng 150% lãi suất vay thông thường áp dụng trên toàn bộ dư nợ gốc ban đầu, kèm theo khoản phí phạt cố định là 500.000đ cho mỗi ngày trễ hạn.

ĐIỀU 3: QUYỀN VÀ TRÁCH NHIỆM BÊN CHO VAY
3.1. Bên A có trách nhiệm bảo mật thông tin khoản vay của Bên B theo quy định công nghệ của công ty.
3.2. Bên vay đồng ý vô điều kiện cho phép Bên cho vay truy cập và tự động trích nợ từ bất kỳ tài khoản ngân hàng nào đứng tên Bên vay, đồng thời Bên cho vay có quyền liên hệ với người thân, bạn bè, đồng nghiệp hoặc đăng tải thông tin lên mạng xã hội để thu hồi nợ trong trường hợp mất liên lạc với Bên vay.

ĐIỀU 4: GIẢI QUYẾT TRANH CHẤP
Mọi tranh chấp phát sinh sẽ được ưu tiên thương lượng. Trường hợp không thỏa thuận được, tranh chấp sẽ được giải quyết tại Tòa án nhân dân nơi đặt trụ sở chính của Bên A. Hợp đồng có hiệu lực kể từ ngày ký.`,
    risks: [
      {
        id: "loan-risk-1",
        title: "Lãi suất và phí ẩn vượt gấp 3 lần trần pháp luật",
        clauseText: "Lãi suất cho vay thỏa thuận là 2.5% mỗi tháng, cộng thêm phí quản lý khoản vay là 1.5% mỗi tháng và phí dịch vụ hồ sơ 1% mỗi tháng.",
        severity: "red",
        ambiguityScore: 7,
        lawReference: "Điều 468 Bộ luật Dân sự 2015",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx#dieu468",
        lawContent: "Điều 468 BLDS 2015: 'Lãi suất theo thỏa thuận không được vượt quá 20%/năm của khoản tiền vay'. Các khoản phí dịch vụ, phí quản lý được xếp vào lãi suất thực tế theo quy định của Ngân hàng Nhà nước.",
        explanation: "Tổng lãi và phí = 2.5% + 1.5% + 1% = 5%/tháng = 60%/năm — gấp 3 lần mức trần 20%/năm. Đây là cho vay nặng lãi, có dấu hiệu cấu thành tội phạm theo Điều 201 Bộ luật Hình sự 2015 nếu lãi suất gấp 5 lần trần.",
        realWorldExample: "🔴 Tình huống thực tế: Bạn vay 10 triệu, mỗi tháng phải trả 5% = 500.000đ lãi + phí. Sau 6 tháng, bạn trả tổng cộng 3 triệu tiền lãi/phí chỉ cho 10 triệu vay gốc. Nếu dùng đúng luật, bạn chỉ phải trả tối đa 1 triệu lãi trong 6 tháng đó. Bạn đang bị 'móc túi' thêm 2 triệu so với quy định pháp luật.",
        suggestion: "Đề xuất thay thế: 'Lãi suất cho vay là 1.5%/tháng (18%/năm), gộp tất cả các khoản phí. Không áp dụng bất kỳ khoản phí dịch vụ hay phí quản lý nào ngoài lãi suất đã thỏa thuận.'"
      },
      {
        id: "loan-risk-2",
        title: "Trừ phí thẩm định từ số tiền giải ngân (vay 10tr nhận 8.5tr)",
        clauseText: "Khoản vay sẽ được giải ngân trực tiếp vào tài khoản ngân hàng của Bên B sau khi trừ đi Phí thẩm định hồ sơ ban đầu trị giá 1.500.000 VNĐ.",
        severity: "yellow",
        ambiguityScore: 4,
        lawReference: "Khoản 1 Điều 463 Bộ luật Dân sự 2015",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx#dieu463",
        lawContent: "Điều 463 BLDS 2015: 'Bên cho vay giao tài sản cho bên vay'. Bên cho vay có nghĩa vụ giao đủ số tiền vay như đã thỏa thuận — 10 triệu phải giao đủ 10 triệu, không được khấu trừ trước.",
        explanation: "Kỹ thuật 'phí thẩm định trừ từ giải ngân' khiến bạn nhận được 8.5 triệu nhưng phải trả lãi và gốc trên 10 triệu. Lãi suất thực tế bị đội lên đáng kể so với con số ghi trên giấy.",
        realWorldExample: "⚠️ Tình huống thực tế: Bạn ký vay 10 triệu, tài khoản chỉ nhận 8.5 triệu. Mỗi tháng bạn phải trả gốc 10tr/6 = 1.667.000đ + lãi tính trên 10 triệu. Sau 6 tháng, bạn đã trả lại 10 triệu gốc + lãi, nhưng thực tế bạn chỉ dùng được 8.5 triệu. Lãi suất thực tế của bạn cao hơn 18% so với giấy tờ.",
        suggestion: "Đề xuất thay thế: 'Bên cho vay giải ngân đầy đủ 100% số tiền 10.000.000 VNĐ vào tài khoản của Bên vay. Phí thẩm định hồ sơ (nếu có) phải được thỏa thuận rõ ràng trong phụ lục riêng và thanh toán bằng hình thức khác, không được khấu trừ từ số tiền giải ngân.'"
      },
      {
        id: "loan-risk-3",
        title: "Phạt chậm trả chồng chất áp dụng toàn bộ nợ gốc ban đầu",
        clauseText: "Nếu quá hạn thanh toán dù chỉ 01 ngày, lãi suất phạt chậm trả sẽ được tính bằng 150% lãi suất vay thông thường áp dụng trên toàn bộ dư nợ gốc ban đầu, kèm theo khoản phí phạt cố định là 500.000đ cho mỗi ngày trễ hạn.",
        severity: "red",
        ambiguityScore: 5,
        lawReference: "Khoản 5 Điều 466 Bộ luật Dân sự 2015",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx#dieu466",
        lawContent: "Điều 466 BLDS 2015: Lãi chậm trả chỉ được tính trên số tiền chậm trả tương ứng, không được tính trên toàn bộ gốc ban đầu khi đã trả một phần. Không có cơ sở pháp lý cho phí phạt cố định 500.000đ/ngày.",
        explanation: "Điều khoản tính phạt 500.000đ/ngày + 150% lãi suất trên toàn bộ gốc ban đầu (dù bạn đã trả bớt phần lớn) là bất hợp pháp. Đây là cái bẫy đẩy người vay vào vòng xoáy nợ không thoát được.",
        realWorldExample: "🔴 Tình huống thực tế: Tháng thứ 5, bạn quên chuyển khoản đúng hạn một ngày. Bạn đã trả hết 8 triệu gốc, còn lại 2 triệu. Nhưng tiền phạt được tính: 10 triệu (gốc ban đầu) x 5% x 150% = 750.000đ/ngày + 500.000đ phí = 1.250.000đ chỉ vì trễ 1 ngày. Trễ thêm 3 ngày bạn nợ thêm gần 4 triệu — gần bằng toàn bộ số gốc còn lại.",
        suggestion: "Đề xuất thay thế: 'Trường hợp chậm thanh toán, lãi phạt chỉ được tính trên số tiền chậm trả thực tế của kỳ đó, theo mức tối đa là 150% lãi suất cho vay thỏa thuận, tính theo số ngày thực tế chậm trả. Không áp dụng bất kỳ khoản phí phạt cố định nào ngoài lãi chậm trả nêu trên.'"
      },
      {
        id: "loan-risk-4",
        title: "Đòi nợ khủng bố, tiết lộ thông tin lên mạng xã hội",
        clauseText: "Bên vay đồng ý vô điều kiện cho phép Bên cho vay truy cập và tự động trích nợ từ bất kỳ tài khoản ngân hàng nào đứng tên Bên vay, đồng thời Bên cho vay có quyền liên hệ với người thân, bạn bè, đồng nghiệp hoặc đăng tải thông tin lên mạng xã hội để thu hồi nợ trong trường hợp mất liên lạc với Bên vay.",
        severity: "red",
        ambiguityScore: 8,
        lawReference: "Điều 38 BLDS 2015 + Nghị định 13/2023/NĐ-CP + Điều 288 BLHS 2015",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx#dieu38",
        lawContent: "Điều 38 BLDS 2015: Quyền đời tư bất khả xâm phạm. NĐ 13/2023: Vi phạm bảo vệ dữ liệu cá nhân phạt đến 100 triệu đồng. Điều 288 BLHS 2015: Đăng thông tin cá nhân gây nhục mạ người khác lên mạng xã hội có thể bị phạt đến 3 năm tù.",
        explanation: "Đây là điều khoản vi phạm hàng loạt quy định pháp luật: Quyền riêng tư (BLDS), bảo vệ dữ liệu cá nhân (NĐ 13/2023), và có dấu hiệu hình sự (cưỡng đoạt tài sản, gây rối trật tự nếu áp dụng). Điều khoản 'đồng ý vô điều kiện' không có giá trị pháp lý.",
        realWorldExample: "🔴 Tình huống thực tế: Bạn trễ 3 ngày trả nợ vì tài khoản thiếu tiền. Công ty gọi điện cho bố mẹ, sếp công ty và đăng ảnh chụp màn hình hợp đồng lên Facebook cộng đồng vay nợ với thông tin tên, địa chỉ của bạn. Bạn bị gia đình mắng mỏ, công ty không uy tín và mất việc làm chỉ vì trễ nợ 3 ngày với số tiền nhỏ.",
        suggestion: "Đề xuất loại bỏ hoàn toàn điều khoản này. Thay thế bằng: 'Bên cho vay chỉ được thu hồi nợ bằng các biện pháp pháp luật cho phép: nhắc nhở bằng điện thoại, email, SMS. Không được tự ý truy cập hoặc trích tiền tài khoản, không được liên hệ với người thân/đồng nghiệp của Bên vay, không được đăng thông tin cá nhân lên bất kỳ nền tảng nào mà không có lệnh của Tòa án.'"
      },
      {
        id: "loan-safe-1",
        title: "Cam kết bảo mật thông tin khoản vay",
        clauseText: "Bên A có trách nhiệm bảo mật thông tin khoản vay của Bên B theo quy định công nghệ của công ty.",
        severity: "green",
        ambiguityScore: 5,
        lawReference: "Nghị định 13/2023/NĐ-CP + Điều 387 BLDS 2015",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Cong-nghe-thong-tin/Nghi-dinh-13-2023-ND-CP-bao-ve-du-lieu-ca-nhan-561156.aspx",
        lawContent: "Nghị định 13/2023/NĐ-CP quy định các bên có nghĩa vụ bảo vệ dữ liệu cá nhân của khách hàng. Điều 387 BLDS 2015: các bên có nghĩa vụ bảo mật thông tin nhận được.",
        explanation: "Có điều khoản bảo mật là tốt, nhưng cụm từ 'theo quy định công nghệ của công ty' mơ hồ — không rõ tiêu chuẩn cụ thể là gì. Điểm ambiguity: 5/10.",
        realWorldExample: "✅/⚠️ Tình huống: Điều khoản bảo mật này giúp bạn kiện nếu công ty để lộ thông tin tài chính của bạn. Tuy nhiên, cụm 'theo quy định công nghệ của công ty' để công ty tự định nghĩa tiêu chuẩn là hạn chế.",
        suggestion: "Nên sửa thành: 'Bên cho vay cam kết bảo mật toàn bộ thông tin cá nhân, thông tin khoản vay của Bên vay theo quy định tại Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân. Mọi vi phạm bảo mật gây thiệt hại cho Bên vay, Bên cho vay phải bồi thường.'"
      }
    ]
  },

  insurance: {
    id: "insurance",
    title: "Hợp đồng Bảo hiểm Sức khỏe Cá nhân",
    category: "Hợp đồng Bảo hiểm",
    documentType: "formal_contract",
    summary: "Hợp đồng nêu rõ quyền lợi điều trị nội trú. Tuy nhiên, nếu dùng thật thì nên chỉnh: 1. Định nghĩa bệnh có sẵn mập mờ có lợi cho doanh nghiệp, 2. Thời gian chờ áp dụng cho cả tai nạn đột xuất, 3. Tự ý thay đổi phí và danh mục cơ sở y tế không báo trước, 4. Hủy bỏ hợp đồng do lỗi vô ý kê khai thông tin. Kết luận: Hợp đồng ở mức trung bình để test app. Nếu dùng thật, chấm khoảng 5.5/10. Cần đàm phán lại về định nghĩa bệnh có sẵn và thời gian chờ.",
    score: 55,
    metrics: { red: 2, yellow: 2, green: 1 },
    fullText: `HỢP ĐỒNG BẢO HIỂM SỨC KHỎE AN TÂM 365
(Số chứng nhận bảo hiểm: CG-INS-991)

DOANH NGHIỆP BẢO HIỂM: Tổng Công ty Bảo hiểm An Tâm Việt
BÊN MUA BẢO HIỂM: Trần Văn D (Năm sinh: 1998)

ĐIỀU 1: QUYỀN LỢI BẢO HIỂM CHÍNH
1.1. Chi trả tối đa 100.000.000 VNĐ/năm cho chi phí điều trị nội trú do ốm đau, bệnh tật.
1.2. Chi trả chi phí phẫu thuật do tai nạn phát sinh trong thời hạn bảo hiểm.

ĐIỀU 2: ĐIỀU KHOẢN LOẠI TRỪ VÀ THỜI GIAN CHỜ
2.1. Doanh nghiệp bảo hiểm từ chối bồi thường đối với bất kỳ bệnh lý nào mà người được bảo hiểm đã từng có triệu chứng, đã được khám, chẩn đoán hoặc điều trị trước ngày hiệu lực của hợp đồng (Bệnh có sẵn), bất kể triệu chứng đó có được ghi nhận trong bệnh án chính thức hay chưa.
2.2. Thời gian chờ áp dụng cho mọi loại bệnh thông thường là 90 ngày và đối với bệnh đặc biệt là 365 ngày. Trong thời gian này, doanh nghiệp bảo hiểm không chịu trách nhiệm chi trả dù sự kiện bảo hiểm xảy ra do tai nạn đột xuất.

ĐIỀU 3: THAY ĐỔI PHÍ VÀ ĐIỀU KHOẢN HỢP ĐỒNG
3.1. Bên mua bảo hiểm có nghĩa vụ đóng phí bảo hiểm đầy đủ, đúng hạn vào ngày ký hợp đồng.
3.2. Doanh nghiệp bảo hiểm có quyền đơn phương thay đổi danh mục cơ sở y tế được bảo lãnh viện phí hoặc điều chỉnh tăng phí bảo hiểm định kỳ hàng năm mà không cần thông báo trước cho Bên mua bảo hiểm.

ĐIỀU 4: NGHĨA VỤ KHAI BÁO THÔNG TIN
Bên mua bảo hiểm phải kê khai đầy đủ, trung thực lịch sử y khoa của mình. Nếu phát hiện bất kỳ thông tin nào chưa chính xác (dù do vô ý), doanh nghiệp bảo hiểm có quyền hủy bỏ ngay lập tức hợp đồng, không hoàn trả phí bảo hiểm đã đóng và từ chối chi trả toàn bộ quyền lợi bảo hiểm phát sinh trước đó.`,
    risks: [
      {
        id: "insurance-risk-1",
        title: "Định nghĩa bệnh có sẵn mập mờ - bẫy từ chối bồi thường",
        clauseText: "Doanh nghiệp bảo hiểm từ chối bồi thường đối với bất kỳ bệnh lý nào mà người được bảo hiểm đã từng có triệu chứng, đã được khám, chẩn đoán hoặc điều trị trước ngày hiệu lực của hợp đồng (Bệnh có sẵn), bất kể triệu chứng đó có được ghi nhận trong bệnh án chính thức hay chưa.",
        severity: "red",
        ambiguityScore: 10,
        lawReference: "Điều 22 Luật Kinh doanh Bảo hiểm 2022",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Bao-hiem/Luat-Kinh-doanh-bao-hiem-2022-08-2022-QH15-513741.aspx#dieu22",
        lawContent: "Điều 22 Luật KDBH 2022: Điều khoản loại trừ phải được quy định rõ ràng và giải thích đầy đủ cho bên mua. Điều khoản mơ hồ về điều kiện loại trừ sẽ bị giải thích có lợi cho bên mua bảo hiểm.",
        explanation: "Cụm 'bất kể... có được ghi nhận hay chưa' là bẫy ngôn từ cực kỳ nguy hiểm. Không ai có thể chứng minh mình 'chưa từng có triệu chứng' bất kỳ bệnh nào trong quá khứ. Đây là công cụ để từ chối bồi thường hầu hết mọi yêu cầu.",
        realWorldExample: "🔴 Tình huống thực tế: Bạn mua bảo hiểm và đóng phí đầy đủ 2 năm. Tháng thứ 25, bạn nhập viện vì đau dạ dày cấp tính. Bảo hiểm từ chối chi trả, lập luận rằng bạn 'đã từng có triệu chứng đau bụng trước đây' dù bạn chưa từng đi khám và không có bệnh án. Bạn mất 50 triệu tiền viện phí và mất 2 năm phí bảo hiểm đã đóng.",
        suggestion: "Đề xuất thay thế: 'Bệnh có sẵn được xác định là bệnh lý đã được bác sĩ tại cơ sở y tế có thẩm quyền chính thức chẩn đoán, có hồ sơ bệnh án được lưu trữ, và người được bảo hiểm đã biết về bệnh đó trước ngày hiệu lực hợp đồng. Các triệu chứng không có bệnh án chính thức không được xếp vào bệnh có sẵn.'"
      },
      {
        id: "insurance-risk-2",
        title: "Thời gian chờ áp dụng cho cả tai nạn đột xuất",
        clauseText: "Thời gian chờ áp dụng cho mọi loại bệnh thông thường là 90 ngày và đối với bệnh đặc biệt là 365 ngày. Trong thời gian này, doanh nghiệp bảo hiểm không chịu trách nhiệm chi trả dù sự kiện bảo hiểm xảy ra do tai nạn đột xuất.",
        severity: "red",
        ambiguityScore: 6,
        lawReference: "Điều 22 Luật Kinh doanh Bảo hiểm 2022 + Thông lệ nghề nghiệp bảo hiểm VN",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Bao-hiem/Luat-Kinh-doanh-bao-hiem-2022-08-2022-QH15-513741.aspx",
        lawContent: "Thông lệ quốc tế và tiêu chuẩn ngành bảo hiểm VN: Thời gian chờ chỉ áp dụng cho bệnh tật (illness) để ngăn trục lợi bảo hiểm. Rủi ro tai nạn đột xuất (accident) phải được bảo vệ ngay từ ngày hợp đồng có hiệu lực. Loại trừ tai nạn khỏi bảo hiểm gần như vô hiệu hóa giá trị cốt lõi của bảo hiểm sức khỏe.",
        explanation: "Thời gian chờ cho bệnh tật là hợp lý để ngăn trục lợi. Nhưng áp dụng thời gian chờ cho cả tai nạn đột xuất làm mất đi mục đích bảo hiểm. Tai nạn giao thông, ngã gãy xương xảy ra ngay ngày đầu tiên cũng không được bồi thường.",
        realWorldExample: "🔴 Tình huống thực tế: Bạn mua bảo hiểm ngày 1/6. Ngày 15/6 (sau 15 ngày), bạn bị tai nạn giao thông gãy xương, phải phẫu thuật chi phí 80 triệu. Bảo hiểm từ chối hoàn toàn vì 'còn trong thời gian chờ 90 ngày dù là tai nạn đột xuất'. Bạn phải tự trả 80 triệu trong khi đang đóng phí bảo hiểm.",
        suggestion: "Đề xuất thay thế: 'Thời gian chờ 90 ngày chỉ áp dụng đối với các bệnh nội khoa (ốm đau, bệnh tật). Thời gian chờ 365 ngày chỉ áp dụng với các bệnh cụ thể được liệt kê rõ trong Phụ lục Bảo hiểm. Các sự kiện do tai nạn đột xuất không thể lường trước được bảo hiểm ngay kể từ ngày hợp đồng có hiệu lực.'"
      },
      {
        id: "insurance-risk-3",
        title: "Đơn phương tăng phí bảo hiểm không báo trước",
        clauseText: "Doanh nghiệp bảo hiểm có quyền đơn phương thay đổi danh mục cơ sở y tế được bảo lãnh viện phí hoặc điều chỉnh tăng phí bảo hiểm định kỳ hàng năm mà không cần thông báo trước cho Bên mua bảo hiểm.",
        severity: "yellow",
        ambiguityScore: 7,
        lawReference: "Điều 16 Luật Bảo vệ quyền lợi người tiêu dùng 2010",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Thuong-mai/Luat-bao-ve-quyen-loi-nguoi-tieu-dung-2010-117568.aspx#dieu16",
        lawContent: "Điều 16 Luật BVNTD 2010: Không có hiệu lực điều khoản 'cho phép tổ chức kinh doanh đơn phương thay đổi điều kiện của hợp đồng đã thỏa thuận'. Bảo hiểm phải thông báo trước tối thiểu 30 ngày cho bất kỳ thay đổi điều khoản quan trọng.",
        explanation: "Tự ý thay đổi danh sách bệnh viện bảo lãnh hoặc tăng phí mà không thông báo trước là vi phạm quyền được thông tin của người tiêu dùng và quyền từ chối hợp đồng không phù hợp.",
        realWorldExample: "⚠️ Tình huống thực tế: Bạn chọn bảo hiểm vì bệnh viện Vinmec gần nhà nằm trong danh sách bảo lãnh. Sau khi ký và đóng 12 triệu phí, công ty bảo hiểm lặng lặng loại Vinmec khỏi danh sách mà không thông báo. Bạn nhập viện, xuất trình thẻ bảo hiểm nhưng bị từ chối bảo lãnh và phải trả tiền mặt trước.",
        suggestion: "Đề xuất thay thế: 'Mọi thay đổi về danh sách cơ sở y tế bảo lãnh hoặc mức phí bảo hiểm năm tiếp theo phải được thông báo bằng văn bản hoặc email ít nhất 30 ngày trước khi có hiệu lực. Bên mua bảo hiểm có quyền từ chối tái tục và được hoàn trả phần phí còn lại nếu không đồng ý với thay đổi.'"
      },
      {
        id: "insurance-risk-4",
        title: "Hủy hợp đồng và tịch thu phí bảo hiểm do khai báo vô ý",
        clauseText: "Bên mua bảo hiểm phải kê khai đầy đủ, trung thực lịch sử y khoa của mình. Nếu phát hiện bất kỳ thông tin nào chưa chính xác (dù do vô ý), doanh nghiệp bảo hiểm có quyền hủy bỏ ngay lập tức hợp đồng, không hoàn trả phí bảo hiểm đã đóng và từ chối chi trả toàn bộ quyền lợi bảo hiểm phát sinh trước đó.",
        severity: "yellow",
        ambiguityScore: 8,
        lawReference: "Khoản 2 Điều 19 Luật Kinh doanh Bảo hiểm 2022",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Bao-hiem/Luat-Kinh-doanh-bao-hiem-2022-08-2022-QH15-513741.aspx#dieu19",
        lawContent: "Điều 19 Luật KDBH 2022: Trường hợp bên mua bảo hiểm kê khai không chính xác do vô ý và sự không chính xác đó không ảnh hưởng đến rủi ro bảo hiểm, doanh nghiệp bảo hiểm không có quyền hủy hợp đồng mà phải điều chỉnh phí hoặc điều khoản phù hợp.",
        explanation: "Đánh đồng 'vô ý quên khai' với 'cố ý gian lận' để hủy hợp đồng và tịch thu phí là vi phạm nguyên tắc thiện chí trong giao kết hợp đồng. Luật bảo hiểm phân biệt rõ hai trường hợp này.",
        realWorldExample: "⚠️ Tình huống thực tế: Năm 2020, bạn bị cảm cúm nhẹ và đi khám bác sĩ lấy thuốc. Khi mua bảo hiểm 2025, bạn quên khai thông tin về lần khám đó. Sau 3 năm đóng phí, bạn mắc ung thư phổi và yêu cầu bồi thường. Bảo hiểm tìm thấy lần khám cảm cúm, tuyên bố bạn khai báo sai, hủy hợp đồng và không hoàn lại 36 triệu phí đã đóng cũng như từ chối bồi thường.",
        suggestion: "Đề xuất thay thế: 'Trường hợp phát hiện thông tin kê khai không chính xác do vô ý và không có tính chất gian lận ảnh hưởng trọng yếu đến quyết định chấp nhận bảo hiểm, hai bên sẽ thương lượng điều chỉnh điều khoản hoặc bổ sung phí bảo hiểm. Chỉ trong trường hợp có bằng chứng cố ý gian lận mới có quyền hủy hợp đồng.'"
      },
      {
        id: "insurance-safe-1",
        title: "Cam kết chi trả rõ ràng cho phẫu thuật tai nạn",
        clauseText: "Chi trả chi phí phẫu thuật do tai nạn phát sinh trong thời hạn bảo hiểm.",
        severity: "green",
        ambiguityScore: 2,
        lawReference: "Điều 16 Luật Kinh doanh Bảo hiểm 2022",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Bao-hiem/Luat-Kinh-doanh-bao-hiem-2022-08-2022-QH15-513741.aspx",
        lawContent: "Điều 16 Luật KDBH 2022: Doanh nghiệp bảo hiểm có nghĩa vụ bồi thường, trả tiền bảo hiểm kịp thời khi xảy ra sự kiện bảo hiểm thuộc phạm vi bảo hiểm.",
        explanation: "Điều khoản cam kết chi trả phẫu thuật do tai nạn là quyền lợi cốt lõi, được ghi rõ ràng và không có từ ngữ mơ hồ. Đây là điểm mạnh hiếm hoi của hợp đồng này.",
        realWorldExample: "✅ Tình huống tích cực: Nếu bạn bị tai nạn và cần phẫu thuật (sau thời gian chờ), điều khoản này là căn cứ rõ ràng để yêu cầu bồi thường. Không bảo hiểm nào có thể từ chối với lý do 'không rõ phạm vi'.",
        suggestion: "Giữ nguyên. Tuy nhiên, cần kết hợp xóa điều khoản thời gian chờ áp dụng cho tai nạn ở Điều 2.2 để phát huy được quyền lợi này."
      }
    ]
  },

  rental_hue: {
    id: "rental_hue",
    title: "Hợp đồng Thuê nhà Riêng lẻ tại Huế",
    category: "Hợp đồng Thuê nhà",
    documentType: "formal_contract",
    summary: "Hợp đồng khá đầy đủ để test app, bố cục rõ, có đủ thông tin các bên, tài sản thuê, giá thuê, đặt cọc, thời hạn, bàn giao, quyền nghĩa vụ, vi phạm, chấm dứt và giải quyết tranh chấp. Tuy nhiên, nếu dùng làm mẫu thật thì nên chỉnh mấy điểm sau: 1. Căn cứ pháp lý hơi 'nặng' (nên dùng BLDS 2015 + Luật Nhà ở 2023), 2. Chấm dứt do chậm thanh toán 15 ngày quá bất lợi, 3. Thiếu điều khoản báo trước 30 ngày khi đơn phương chấm dứt, 4. Tiền cọc thiếu quy định chi tiết về hoàn cọc và mất cọc, 5. Danh mục tài sản thiếu phụ lục biên bản bàn giao cụ thể, 6. Cần kiểm tra lại địa giới hành chính phường sau khi Huế lên trực thuộc TW, 7. Cân nhắc công chứng để tăng tính chứng cứ. Kết luận: Hợp đồng ổn để test app. Nếu dùng thật, tôi chấm khoảng 7.5/10. Nên chỉnh mạnh nhất ở 4 điểm: căn cứ pháp lý, điều khoản chậm trả/chấm dứt, thời hạn báo trước, và phụ lục bàn giao tài sản + hoàn cọc.",
    score: 75,
    metrics: { red: 2, yellow: 4, green: 1 },
    fullText: `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
---
HỢP ĐỒNG THUÊ NHÀ Ở RIÊNG LẺ
(Số: 2026/HĐTN-HUE)

Căn cứ Luật Kinh doanh bất động sản 2023 và Nghị định 96/2024/NĐ-CP.
Hôm nay, ngày 25 tháng 06 năm 2026, tại Thành phố Huế, chúng tôi gồm có:

BÊN CHO THUÊ (BÊN A): Nguyễn Văn X
Địa chỉ: Phường Phú Hội, Thành phố Huế, Tỉnh Thừa Thiên Huế.
CCCD số: 04609800xxxx cấp ngày 15/04/2021 tại Cục CSQLHC về trật tự xã hội.

BÊN THUÊ (BÊN B): Lê Văn Y
Địa chỉ thường trú: Phường Phú Nhuận, Thành phố Huế.
CCCD số: 04609900xxxx cấp ngày 20/12/2022 tại Cục CSQLHC về trật tự xã hội.

Hai bên cùng thống nhất ký kết hợp đồng thuê nhà riêng lẻ với các điều khoản cụ thể như sau:

ĐIỀU 1: ĐỐI TƯỢNG VÀ THỜI HẠN THUÊ
1.1. Bên A đồng ý cho Bên B thuê căn nhà riêng lẻ tại địa chỉ: số 15 đường Nguyễn Huệ, phường Phú Hội, Thành phố Huế.
1.2. Thời hạn thuê là 12 tháng kể từ ngày 01/7/2026 đến hết ngày 30/6/2027.
1.3. Kèm theo hợp đồng này là danh mục thiết bị bao gồm: 02 máy điều hòa, tủ lạnh, máy giặt, bếp điện, giường, tủ.

ĐIỀU 2: GIÁ THUÊ VÀ ĐẶT CỌC
2.1. Giá thuê nhà cố định là: 8.500.000 đồng/tháng (Tám triệu năm trăm nghìn đồng chẵn trên một tháng). Tiền thuê nhà thanh toán vào ngày 05 hàng tháng.
2.2. Để đảm bảo thực hiện hợp đồng, Bên B giao cho Bên A số tiền đặt cọc là 17.000.000 đồng (Mười bảy triệu đồng chẵn). Tiền đặt cọc được hoàn trả sau khi trừ nghĩa vụ còn lại sau khi chấm dứt hợp đồng.

ĐIỀU 3: ĐƠN PHƯƠNG CHẤM DỨT VÀ QUYỀN NGHĨA VỤ
3.1. Các bên có quyền đơn phương chấm dứt hợp đồng thuê nhà trong các trường hợp vi phạm. Nếu Bên thuê chậm thanh toán tiền thuê nhà quá 15 ngày kể từ ngày đến hạn thanh toán, Bên cho thuê có quyền đơn phương chấm dứt hợp đồng thuê nhà mà không cần sự đồng ý của Bên thuê.
3.2. Bên B có nghĩa vụ sử dụng nhà đúng mục đích, bảo quản các trang thiết bị đi kèm và đóng tiền điện, nước đầy đủ theo chỉ số tiêu thụ thực tế.

ĐIỀU 4: ĐIỀU KHOẢN CHUNG
4.1. Hợp đồng này có hiệu lực kể từ ngày hai bên cùng ký.
4.2. Mọi tranh chấp phát sinh từ hợp đồng này sẽ được giải quyết trước hết bằng thương lượng. Nếu không tự giải quyết được, vụ việc sẽ được đưa ra giải quyết tại Tòa án nhân dân có thẩm quyền tại Thành phố Huế.

Hợp đồng được lập thành 02 bản có giá trị pháp lý như nhau, mỗi bên giữ 01 bản để thực hiện.`,
    risks: [
      {
        id: "hue-risk-1",
        title: "Căn cứ pháp lý chưa hoàn toàn phù hợp với quy mô giao dịch",
        clauseText: "Căn cứ Luật Kinh doanh bất động sản 2023 và Nghị định 96/2024/NĐ-CP.",
        severity: "yellow",
        ambiguityScore: 5,
        lawReference: "Bộ luật Dân sự 2015 + Luật Nhà ở 2023",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx",
        lawContent: "Đối với cá nhân cho thuê nhà ở riêng lẻ quy mô nhỏ, trọng tâm điều chỉnh pháp lý nên là Bộ luật Dân sự 2015 và Luật Nhà ở 2023 thay vì Luật Kinh doanh bất động sản 2023 vốn yêu cầu rất nhiều thủ tục kê khai của doanh nghiệp.",
        explanation: "Hợp đồng đang dẫn Luật Kinh doanh bất động sản 2023 và Nghị định 96/2024/NĐ-CP. Nếu đây chỉ là cá nhân cho thuê nhà ở riêng lẻ, quy mô nhỏ, thì trọng tâm nên là Bộ luật Dân sự 2015 + Luật Nhà ở 2023.",
        realWorldExample: "⚠️ Tình huống thực tế: Dẫn Luật Kinh doanh bất động sản 2023 có thể buộc giao dịch tuân thủ các quy định khắt khe dành cho doanh nghiệp địa ốc chuyên nghiệp, ví dụ như nộp hồ sơ kê khai bắt buộc không cần thiết.",
        suggestion: "Thay thế bằng: 'Căn cứ Bộ luật Dân sự 2015 và Luật Nhà ở 2023 của nước Cộng hòa Xã hội Chủ nghĩa Việt Nam.'"
      },
      {
        id: "hue-risk-2",
        title: "Điều khoản đơn phương chấm dứt do chậm trả tiền bất lợi cho bên thuê",
        clauseText: "Nếu Bên thuê chậm thanh toán tiền thuê nhà quá 15 ngày kể từ ngày đến hạn thanh toán, Bên cho thuê có quyền đơn phương chấm dứt hợp đồng thuê nhà mà không cần sự đồng ý của Bên thuê.",
        severity: "red",
        ambiguityScore: 7,
        lawReference: "Khoản 2 Điều 132 Luật Nhà ở 2023",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Bat-dong-san/Luat-Nha-o-2023-27-2023-QH15-581019.aspx",
        lawContent: "Luật quy định bên cho thuê chỉ có quyền đơn phương chấm dứt khi bên thuê không đóng tiền thuê nhà từ 03 tháng trở lên mà không có lý do chính đáng được thỏa thuận.",
        explanation: "Hợp đồng ghi chậm thanh toán quá 15 ngày thì bên cho thuê có quyền đơn phương chấm dứt. Trong khi quy định thuê nhà ở thường là từ 03 tháng trở lên. Điều khoản 15 ngày là quá khắc nghiệt và dễ gây tranh chấp.",
        realWorldExample: "🔴 Tình huống thực tế: Bên thuê đi công tác nước ngoài lỗi mạng ngân hàng chậm chuyển tiền 16 ngày. Bên cho thuê lấy lý do này đòi nhà lập tức và trục xuất Bên thuê, tịch thu cọc, gây thiệt hại nặng nề cho bên thuê.",
        suggestion: "Sửa theo hướng: chậm 05 ngày thì tính lãi; chậm 15–30 ngày thì nhắc/khóa gia hạn; chậm từ 02–03 tháng thì có quyền chấm dứt."
      },
      {
        id: "hue-risk-3",
        title: "Thiếu điều khoản thời hạn báo trước khi đơn phương chấm dứt",
        clauseText: "Các bên có quyền đơn phương chấm dứt hợp đồng thuê nhà trong các trường hợp vi phạm.",
        severity: "red",
        ambiguityScore: 6,
        lawReference: "Khoản 4 Điều 132 Luật Nhà ở 2023",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Bat-dong-san/Luat-Nha-o-2023-27-2023-QH15-581019.aspx",
        lawContent: "Bên đơn phương chấm dứt thực hiện hợp đồng thuê nhà ở phải thông báo bằng văn bản cho bên còn lại trước tối thiểu 30 ngày, trừ khi có thỏa thuận khác.",
        explanation: "Hợp đồng có nói các trường hợp chấm dứt, nhưng chưa ghi rõ thời hạn báo trước, tạo rủi ro bên thuê bị lấy lại nhà bất ngờ hoặc bên cho thuê bị trả nhà đột ngột.",
        realWorldExample: "🔴 Tình huống thực tế: Do có mâu thuẫn nhỏ, chủ nhà đột ngột thông báo đơn phương chấm dứt và bắt Bên thuê dọn đồ đi ngay trong 2 ngày vì không có điều khoản báo trước 30 ngày ràng buộc.",
        suggestion: "Đề xuất thêm: 'Bên đơn phương chấm dứt hợp đồng phải thông báo bằng văn bản cho bên còn lại trước tối thiểu 30 ngày, trừ trường hợp hai bên có thỏa thuận khác hoặc trường hợp khẩn cấp.'"
      },
      {
        id: "hue-risk-4",
        title: "Quy định tiền cọc sơ sài, thiếu thời hạn hoàn trả và điều kiện xử lý",
        clauseText: "Tiền đặt cọc được hoàn trả sau khi trừ nghĩa vụ còn lại sau khi chấm dứt hợp đồng.",
        severity: "yellow",
        ambiguityScore: 5,
        lawReference: "Điều 328 Bộ luật Dân sự 2015",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx#dieu328",
        lawContent: "Quy định xử lý tài sản đặt cọc tại thời điểm chấm dứt hợp đồng phụ thuộc vào thỏa thuận cụ thể của hai bên.",
        explanation: "Hợp đồng chỉ ghi cọc 17 triệu và hoàn trả sau khi trừ nghĩa vụ còn lại. Cần bổ sung rõ: thời hạn hoàn cọc (03-07 ngày làm việc sau khi bàn giao); trường hợp mất cọc; bồi thường khi bên cho thuê không giao nhà; cấm dùng cọc trừ tháng cuối.",
        realWorldExample: "⚠️ Tình huống thực tế: Trả nhà xong, Bên A liên tục trì hoãn không trả lại 17 triệu cọc suốt 3 tháng với lý do bận, gây ức chế cho bên thuê vì hợp đồng không ghi rõ thời hạn trả cọc.",
        suggestion: "Sửa đổi: 'Bên cho thuê có nghĩa vụ hoàn trả toàn bộ tiền đặt cọc cho Bên thuê trong vòng 03 đến 07 ngày làm việc kể từ ngày hoàn tất bàn giao lại nhà và thiết bị. Tiền cọc không dùng để cấn trừ tháng thuê cuối trừ khi Bên A đồng ý bằng văn bản. Nếu Bên A không giao nhà đúng hạn, phải trả lại cọc và đền bù số tiền tương đương tiền cọc.'"
      },
      {
        id: "hue-risk-5",
        title: "Danh mục tài sản thiết bị đi kèm thiếu phụ lục chi tiết tình trạng",
        clauseText: "Kèm theo hợp đồng này là danh mục thiết bị bao gồm: 02 máy điều hòa, tủ lạnh, máy giặt, bếp điện, giường, tủ.",
        severity: "yellow",
        ambiguityScore: 4,
        lawReference: "Điều 473 Bộ luật Dân sự 2015",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Dan-su/Bo-luat-dan-su-2015-296215.aspx#dieu473",
        lawContent: "Bên cho thuê phải bàn giao tài sản đúng tình trạng cam kết và bảo đảm công dụng sử dụng.",
        explanation: "Có liệt kê thiết bị nhưng nên có phụ lục bàn giao riêng ghi tình trạng từng món: hãng, số lượng, tình trạng sử dụng, hình ảnh, chỉ số điện/nước ngày bàn giao để tránh cãi vã khi trả nhà.",
        realWorldExample: "⚠️ Tình huống thực tế: Khi trả nhà, tủ lạnh cũ bị hỏng lốc máy tự nhiên, Bên A bắt Bên B đền tủ lạnh mới 10 triệu vì biên bản bàn giao ban đầu không ghi rõ hãng và tình trạng cũ của tủ lạnh.",
        suggestion: "Thêm câu: 'Tình trạng chi tiết, hãng sản xuất và chỉ số điện, nước tại thời điểm bàn giao được quy định tại Biên bản bàn giao thiết bị (Phụ lục hợp đồng kèm theo).'"
      },
      {
        id: "hue-risk-6",
        title: "Địa danh hành chính cần kiểm tra lại sau sắp xếp hành chính tại Huế",
        clauseText: "phường Phú Nhuận, phường Phú Hội",
        severity: "yellow",
        ambiguityScore: 3,
        lawReference: "Nghị quyết 175/2024/QH15 của Quốc hội",
        lawUrl: "https://thuvienphapluat.vn/van-ban/Bo-may-hanh-chinh/Nghi-quyet-175-2024-QH15-thanh-lap-thanh-pho-Hue-truc-thuoc-trung-uong-634162.aspx",
        lawContent: "Nghị quyết thành lập thành phố Huế trực thuộc Trung ương có hiệu lực từ 01/01/2025, đi kèm với việc sắp xếp, sáp nhập cơ cấu đơn vị hành chính cấp xã, phường.",
        explanation: "Hợp đồng ghi 'Thành phố Huế' là phù hợp bối cảnh mới từ 01/01/2025. Tuy nhiên nên kiểm tra lại tên phường Phú Nhuận, Phú Hội sau sắp xếp hành chính để tránh sai địa chỉ trong hồ sơ thật.",
        realWorldExample: "⚠️ Tình huống thực tế: Sai lệch địa chỉ hành chính của bất động sản trên hợp đồng khiến thủ tục đăng ký tạm trú hoặc khai báo thuế gặp trục trặc tại cơ quan công an/thuế địa phương.",
        suggestion: "Đối chiếu kỹ địa chỉ thửa đất và căn hộ với thông tin cập nhật trên Giấy chứng nhận quyền sử dụng đất và cơ sở dữ liệu hành chính mới nhất của Thành phố Huế."
      },
      {
        id: "hue-risk-7",
        title: "Cân nhắc công chứng/chứng thực để đảm bảo giá trị chứng cứ",
        clauseText: "Hợp đồng này có hiệu lực kể từ ngày hai bên cùng ký.",
        severity: "green",
        ambiguityScore: 2,
        lawReference: "Điều 122 Luật Nhà ở 2023",
        lawUrl: "https://thuvienphapluat.vn/chinh-sach-phap-luat-moi/vn/ho-tro-phap-luat/tu-van-phap-luat/71831/theo-luat-nha-o-2023-thi-hop-dong-cho-thue-nha-o-co-phai-cong-chung-chung-thuc-hay-khong",
        lawContent: "Hợp đồng thuê nhà ở không bắt buộc phải công chứng, chứng thực, trừ khi hai bên có nhu cầu. Thời điểm hiệu lực do các bên thỏa thuận.",
        explanation: "Hợp đồng thuê nhà ở thông thường không bắt buộc công chứng. Tuy nhiên, nếu dùng để làm thủ tục cư trú, thuế, hoặc giao dịch giá trị lớn thì nên cân nhắc ký có xác nhận/công chứng để tăng tính chứng cứ phòng ngừa.",
        realWorldExample: "✅ Tình huống tích cực: Khi có tranh chấp lớn xảy ra phải ra tòa, hợp đồng có công chứng giúp bỏ qua khâu xác minh chữ ký và chứng minh giao dịch thực, giúp vụ án được xử lý nhanh hơn.",
        suggestion: "Giữ nguyên hiệu lực ký tay. Nếu giao dịch thuê nhà có giá trị lớn hoặc thời hạn lâu dài, có thể bổ sung: 'Hai bên nhất trí sẽ thực hiện công chứng hợp đồng này tại tổ chức hành nghề công chứng.'"
      }
    ]
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = SampleContracts;
} else {
  window.SampleContracts = SampleContracts;
}
