export interface TarotCard {
  id: number;
  numeral: string;
  nameEn: string;
  nameVi: string;
  archetype: string;
  element: "Lửa" | "Đất" | "Khí" | "Nước" | "Tinh Không";
  rulingPlanet: string;
  keywords: string[];
  uprightSummary: string;
  reversedSummary: string;
  loveUpright: string;
  loveReversed: string;
  careerUpright: string;
  careerReversed: string;
  cosmicAdvice: string;
  accentColor: string;
  symbolType: string;
}

export interface DrawnTarotCard {
  card: TarotCard;
  position: "past" | "present" | "future";
  positionTitle: string;
  positionSubtitle: string;
  isReversed: boolean;
}

export const MAJOR_ARCANA: TarotCard[] = [
  {
    id: 0,
    numeral: "0",
    nameEn: "The Fool",
    nameVi: "Kẻ Khờ",
    archetype: "Hành Trình Khởi Nguyên",
    element: "Khí",
    rulingPlanet: "Sao Thiên Vương",
    keywords: ["Khởi đầu mới", "Tự do", "Tin tưởng vũ trụ", "Phiêu lưu"],
    uprightSummary:
      "Cánh cửa của một chu kỳ mới đang rộng mở trước mắt bạn với bầu trời tinh khôi chưa vướng định kiến cũ. Đây là khoảnh khắc tuyệt đẹp để bước ra khỏi vùng an toàn, lắng nghe tiếng gọi thuần khiết từ trực giác và dũng cảm viết nên trang đời tiếp theo. Ngay cả khi bạn chưa nhìn thấy trọn vẹn cả con đường phía trước, tinh thần cởi mở và niềm tin trong sáng sẽ dẫn lối tới những cơ duyên bất ngờ.",
    reversedSummary:
      "Sự do dự hoặc nỗi sợ bước hụt đang níu chân bạn lại ngay bên bờ của một thay đổi đáng giá. Ở chiều ngược lại, lá bài cũng nhắc bạn kiểm tra xem mình có đang hành động hơi bốc đồng mà quên quan sát kỹ địa hình trước mặt hay không. Hãy giữ ngọn lửa phiêu lưu trong tim nhưng bổ sung thêm một nhịp tỉnh táo để bước chân vừa tự do vừa vững vàng.",
    loveUpright:
      "Một rung động tự nhiên, trong trẻo hoặc làn gió tươi mới đang thổi vào đời sống tình cảm của bạn. Hãy yêu bằng trái tim rộng mở, buông bỏ những kịch bản phòng thủ từ quá khứ để đón nhận những bất ngờ dịu dàng. Với các cặp đôi, cùng nhau thử một trải nghiệm mới mẻ sẽ thắp sáng lại sự hào hứng như thuở ban đầu.",
    loveReversed:
      "Có dấu hiệu e ngại cam kết hoặc thiếu sự rõ ràng trong kỳ vọng giữa hai người khiến mối quan hệ dễ rơi vào trạng thái lửng lơ. Đừng vội chạy theo cảm xúc nhất thời hay phớt lờ những tín hiệu thực tế trước khi lắng nghe thật sâu nhu cầu của chính mình. Một cuộc trò chuyện chân thành sẽ giúp cả hai xác định lại hướng đi chung.",
    careerUpright:
      "Thời điểm lý tưởng để khởi động một dự án sáng tạo, thử sức ở lĩnh vực mới hoặc dám đề xuất ý tưởng đột phá khác với lối mòn. Tư duy tươi mới không bị ràng buộc bởi định kiến cũ chính là lợi thế cạnh tranh lớn nhất của bạn lúc này. Hãy tận dụng đà hưng phấn để hành động sớm và học hỏi nhanh từ thực tế.",
    careerReversed:
      "Cần rà soát lại kế hoạch tài chính, tiến độ và những điều khoản chi tiết trước khi ký kết hay quyết định chuyển hướng công việc. Đừng để sự chủ quan hoặc tâm lý nôn nóng khiến bạn bỏ lỡ các rủi ro có thể phòng tránh từ sớm. Chuẩn bị kỹ lưỡng một bước đệm an toàn sẽ giúp cú nhảy của bạn trọn vẹn hơn.",
    cosmicAdvice:
      "Mọi hành trình vĩ đại đều khởi sinh từ một bước chân nhẹ tênh nhưng đầy tin tưởng. Hãy dám cất bước khi trái tim lên tiếng, bởi con đường chân thực nhất luôn tự hiện ra dưới gót chân người dám đi.",
    accentColor: "#F7E3A8",
    symbolType: "cliff-star",
  },
  {
    id: 1,
    numeral: "I",
    nameEn: "The Magician",
    nameVi: "Nhà Ảo Thuật",
    archetype: "Bậc Thầy Kiến Tạo",
    element: "Khí",
    rulingPlanet: "Sao Thủy",
    keywords: ["Ý chí", "Hiện thực hóa", "Tài năng", "Chủ động"],
    uprightSummary:
      "Mọi công cụ, tri thức và nguồn lực cần thiết đều đã hội tụ đầy đủ ngay trên bàn tay bạn. Khi ý chí sắt son hòa nhịp cùng hành động tập trung, bạn có đủ năng lực chuyển hóa những ý tưởng trừu tượng thành thành tựu hữu hình đáng tự hào. Đây là lúc ngừng chờ đợi tín hiệu từ bên ngoài và chủ động cầm đũa phép kiến tạo thực tại mình mong muốn.",
    reversedSummary:
      "Nguồn năng lượng sáng tạo dồi dào của bạn đang bị phân tán vào quá nhiều hướng cùng lúc hoặc bị phủ mờ bởi cảm giác tự nghi ngờ năng lực bản thân. Lá bài cũng nhắc bạn cảnh giác trước những lời hứa hoa mỹ, hào nhoáng bên ngoài nhưng thiếu chiều sâu thực chất. Hãy thu gọn tiêu điểm, kiểm chứng sự thật và khơi lại kỷ luật bên trong.",
    loveUpright:
      "Sức hút cá nhân và sự tự tin của bạn đang tỏa sáng rực rỡ, mang đến khả năng dẫn dắt bầu không khí tình cảm đầy tinh tế. Một cuộc trò chuyện chân thành, thông minh có thể mở khóa sự gắn kết sâu sắc vượt ngoài mong đợi. Hãy thể hiện tình cảm bằng hành động rõ ràng thay vì giữ kín trong suy nghĩ.",
    loveReversed:
      "Tránh sự mập mờ, những phép thử tâm lý hay mong muốn kiểm soát đối phương qua các tín hiệu nửa vời. Khi cảm xúc thiếu trung thực, khoảng cách nghi ngờ sẽ lớn lên rất nhanh và làm hao mòn niềm tin. Sự minh bạch và chân thành sẽ hóa giải hiểu lầm nhanh hơn bất kỳ chiến lược khéo léo nào.",
    careerUpright:
      "Giai đoạn đỉnh cao của hiệu suất, thuyết trình, đàm phán và dẫn dắt các dự án đòi hỏi trí tuệ sắc bén. Bạn có khả năng biến thử thách phức tạp thành sân khấu để khẳng định bản lĩnh chuyên môn và uy tín cá nhân. Mọi kỹ năng bạn tích lũy bấy lâu nay đều phát huy tác dụng đúng lúc.",
    careerReversed:
      "Ý tưởng rất sáng giá nhưng khâu triển khai vẫn còn thiếu tính nhất quán hoặc dễ bị gián đoạn giữa chừng. Hãy chọn một mục tiêu trọng tâm nhất, lên lịch trình cụ thể và hoàn thiện dứt điểm thay vì ôm đồm quá nhiều đầu việc. Tập trung vào giá trị thực tế sẽ giúp bạn sớm lấy lại đà bứt phá.",
    cosmicAdvice:
      "Đừng chờ phép màu tình cờ rơi xuống từ bầu trời cao rộng. Chính sự tập trung tỉnh thức kết hợp cùng hành động bền bỉ của bạn mới là phép màu mạnh mẽ nhất để kiến tạo cuộc đời.",
    accentColor: "#E8C574",
    symbolType: "infinity-wand",
  },
  {
    id: 2,
    numeral: "II",
    nameEn: "The High Priestess",
    nameVi: "Nữ Tư Tế",
    archetype: "Người Giữ Màn Huyền Bí",
    element: "Nước",
    rulingPlanet: "Mặt Trăng",
    keywords: ["Trực giác", "Tĩnh lặng", "Tri thức ẩn tàng", "Bí mật"],
    uprightSummary:
      "Câu trả lời bạn tìm kiếm không nằm ở những ồn ào phán xét bên ngoài mà đang lặng lẽ thì thầm trong tầng sâu trực giác của chính bạn. Đây là thời điểm của sự quan sát tinh tường, lắng nghe giấc mơ và tôn trọng những điều chưa cần vội nói thành lời. Khi bạn biết giữ tâm tĩnh lặng trước mọi biến động, những sự thật ẩn sau bức màn sẽ tự khắc hé mở.",
    reversedSummary:
      "Bạn đang có xu hướng lờ đi linh cảm rõ ràng của mình để chạy theo ý kiến số đông hoặc những lời khuyên thiếu chiều sâu. Cảm giác bứt rứt lúc này có thể bắt nguồn từ một sự thật bị giấu kín hoặc từ việc bạn chưa dành đủ không gian yên tĩnh cho nội tâm. Hãy tạm ngắt kết nối với nhiễu động bên ngoài để nối lại sợi dây minh triết bên trong.",
    loveUpright:
      "Một kết nối tinh tế, sâu lắng vượt lên trên ngôn từ, nơi sự thấu hiểu thầm lặng tạo nên sức hấp dẫn đặc biệt khó lý giải. Hãy để tình cảm chín muồi tự nhiên theo nhịp điệu riêng thay vì thúc ép hay đòi hỏi câu trả lời quá sớm. Lắng nghe cảm xúc phía sau ánh mắt của đối phương sẽ giúp bạn chạm tới trái tim họ.",
    loveReversed:
      "Những cảm xúc bị kìm nén quá lâu hoặc thái độ khép kín dễ tạo ra khoảng cách lạnh lẽo không đáng có. Việc để đối phương tự suy đoán chỉ khiến hiểu lầm chồng chất thêm từng ngày. Chia sẻ nhẹ nhàng, chân thật và đúng lúc sẽ mở ra chiếc cầu nối an toàn cho cả hai.",
    careerUpright:
      "Hãy giữ kín những chiến lược quan trọng và kế hoạch dài hạn cho đến khi mọi yếu tố đã thực sự chín muồi. Khả năng đọc vị con người, phân tích chiều sâu và nắm bắt các chi tiết ẩn sau bề nổi giúp bạn luôn đi trước một bước. Đây cũng là thời gian rất đẹp để đào sâu nghiên cứu hoặc nâng tầm tri thức chuyên môn.",
    careerReversed:
      "Thiếu thông tin đầy đủ hoặc bỏ qua các tín hiệu cảnh báo tinh vi trong môi trường làm việc có thể dẫn đến quyết định thiếu chuẩn xác. Đừng vội chốt phương án hay tin hoàn toàn vào vẻ bề ngoài khi trực giác của bạn vẫn còn gợn sóng. Hãy kiên nhẫn kiểm chứng dữ kiện và lắng nghe góc nhìn tỉnh táo của bản thân.",
    cosmicAdvice:
      "Trong tĩnh lặng sâu thẳm, mặt hồ tâm trí mới đủ trong trẻo để phản chiếu trọn vẹn ánh trăng chân lý. Hãy tin vào điều trái tim bạn đã biết rõ từ trước khi lý trí kịp gọi thành tên.",
    accentColor: "#818CF8",
    symbolType: "crescent-veil",
  },
  {
    id: 3,
    numeral: "III",
    nameEn: "The Empress",
    nameVi: "Hoàng Hậu",
    archetype: "Nguồn Cội Phồn Thịnh",
    element: "Đất",
    rulingPlanet: "Sao Kim",
    keywords: ["Trù phú", "Nuôi dưỡng", "Sáng tạo", "Vẻ đẹp"],
    uprightSummary:
      "Năng lượng sinh sôi, ấm áp và viên mãn đang dịu dàng bao bọc hành trình của bạn. Mọi hạt giống tâm huyết bạn từng kiên nhẫn chăm bón nay bắt đầu đơm hoa kết trái, mang lại sự đủ đầy cả về vật chất lẫn cảm xúc. Hãy mở lòng tận hưởng vẻ đẹp đời sống, kết nối với thiên nhiên và để dòng chảy sáng tạo tuôn trào tự nhiên.",
    reversedSummary:
      "Bạn có thể đang cho đi quá nhiều sức lực để chăm lo cho người khác mà quên vun vén khu vườn tâm hồn của chính mình. Sự cạn kiệt cảm hứng hay cảm giác chững lại lúc này là lời nhắc dịu dàng rằng bạn cần được nghỉ ngơi và nạp lại dưỡng chất. Khi bạn quay về nâng niu bản thân trước tiên, nguồn sinh khí trù phú sẽ sớm hồi sinh.",
    loveUpright:
      "Tình yêu ngập tràn sự dịu dàng, quan tâm thiết thực và cảm giác an toàn ấm áp như được trở về mái nhà thân thương. Đây là thời điểm rất đẹp để vun đắp tổ ấm, hóa giải khoảng cách hoặc đón nhận tin vui liên quan đến gia đình. Sự chân thành và nét quyến rũ tự nhiên của bạn khiến mối quan hệ thêm ngọt ngào bền chặt.",
    loveReversed:
      "Cần tránh sự bao bọc quá mức, tâm lý kiểm soát nhân danh yêu thương hoặc đòi hỏi sự quan tâm một chiều. Khi ranh giới cảm xúc bị xóa nhòa, cả hai rất dễ rơi vào trạng thái ngột ngạt và mệt mỏi. Hãy để mỗi người đều có không gian tự nuôi dưỡng niềm vui riêng để tình yêu trở nên nhẹ nhàng hơn.",
    careerUpright:
      "Vận khí cực kỳ thuận lợi cho các dự án nghệ thuật, thiết kế, thương hiệu, kinh doanh dịch vụ và những kế hoạch dài hạn cần sự bền bỉ. Tài lộc tăng trưởng tự nhiên và vững chắc nhờ giá trị thực tế cùng sự chỉn chu bạn đặt vào sản phẩm. Khả năng nuôi dưỡng đội nhóm bằng sự ấm áp cũng giúp bạn được tin yêu rộng rãi.",
    careerReversed:
      "Tiến độ công việc có thể tạm chững lại do thiếu nguồn cảm hứng mới hoặc cách quản lý chi tiêu và nguồn lực còn hơi cảm tính. Đừng tự ép mình tạo ra kết quả gấp gáp khi tâm trí đang quá tải. Hãy sắp xếp lại nhịp làm việc khoa học hơn và ưu tiên đầu tư vào chất lượng thay vì chạy theo số lượng.",
    cosmicAdvice:
      "Hãy đối xử với chính mình bằng sự hào phóng dịu dàng như cách thiên nhiên nâng niu từng mầm xanh non trẻ. Khi trái tim bạn tràn đầy yêu thương và biết ơn, sự trù phú sẽ tự tìm đường gõ cửa.",
    accentColor: "#34D399",
    symbolType: "venus-crown",
  },
  {
    id: 4,
    numeral: "IV",
    nameEn: "The Emperor",
    nameVi: "Hoàng Đế",
    archetype: "Trụ Cột Kỷ Cương",
    element: "Lửa",
    rulingPlanet: "Bạch Dương",
    keywords: ["Bản lĩnh", "Cấu trúc", "Lãnh đạo", "Vững vàng"],
    uprightSummary:
      "Đây là thời khắc thiết lập trật tự, xác định ranh giới rõ ràng và xây dựng nền móng kiên cố cho tương lai dài lâu. Tư duy chiến lược, kỷ luật cá nhân và tinh thần dám chịu trách nhiệm sẽ đưa bạn lên vị thế làm chủ cuộc chơi một cách vững chãi. Mọi kế hoạch được tổ chức bài bản ngay từ hôm nay sẽ tạo ra sức bảo vệ mạnh mẽ cho chặng đường phía trước.",
    reversedSummary:
      "Sự cứng nhắc quá mức hoặc áp lực muốn kiểm soát mọi biến số đang khiến chính bạn và những người xung quanh trở nên căng thẳng. Đôi khi việc nắm giữ quá chặt lại vô tình đẩy đi sự hợp tác tự nhiên mà bạn đang cần. Hãy nhớ rằng sức mạnh đích thực không nằm ở sự áp đặt, mà ở bản lĩnh linh hoạt đầy điềm tĩnh.",
    loveUpright:
      "Mối quan hệ hướng tới sự bền vững, tin cậy sâu sắc và bảo vệ lẫn nhau bằng những hành động cụ thể, nhất quán. Sự chung thủy, trách nhiệm và cam kết rõ ràng tạo nên điểm tựa tinh thần vô cùng quý giá cho cả hai. Nếu đang tìm hiểu, bạn bị thu hút bởi người chín chắn và biết giữ lời hứa.",
    loveReversed:
      "Cái tôi cao, sự khô khan hoặc thói quen muốn nắm quyền quyết định mọi việc có thể khiến đối phương cảm thấy bị áp đặt. Tình yêu không phải là chiến trường để phân định thắng thua hay đúng sai tuyệt đối. Hãy lắng nghe bằng sự mềm mại và cởi mở hơn để hơi ấm cảm xúc được lan tỏa trở lại.",
    careerUpright:
      "Cơ hội rộng mở để khẳng định uy tín lãnh đạo, thăng tiến vào vị trí quản lý hoặc chuẩn hóa hệ thống vận hành kinh doanh. Các quyết định dựa trên dữ liệu minh bạch, kỷ luật thực thi và tầm nhìn dài hạn sẽ đem lại thành quả vững chắc. Cấp trên và đối tác đánh giá rất cao sự điềm tĩnh đáng tin cậy của bạn.",
    careerReversed:
      "Mâu thuẫn với cấp trên, cơ chế quản lý gò bó hoặc sự thiếu kỷ luật trong lịch trình cá nhân có thể gây ra cảm giác ức chế. Thay vì đối đầu gay gắt theo cảm tính, hãy bình tĩnh sắp xếp lại thứ tự ưu tiên và củng cố thực lực của mình. Khi bạn làm chủ được chính mình, vị thế bên ngoài sẽ tự nhiên vững vàng trở lại.",
    cosmicAdvice:
      "Kỷ luật không phải là xiềng xích trói buộc tự do, mà là khung xương vững chãi giúp những giấc mơ lớn của bạn đứng thẳng giữa giông gió. Hãy xây nền thật sâu trước khi vươn tới đỉnh cao.",
    accentColor: "#F97316",
    symbolType: "solar-throne",
  },
  {
    id: 5,
    numeral: "V",
    nameEn: "The Hierophant",
    nameVi: "Giáo Hoàng",
    archetype: "Ánh Sáng Truyền Thống",
    element: "Đất",
    rulingPlanet: "Kim Ngưu",
    keywords: ["Tri thức", "Đạo lý", "Minh sư", "Cam kết"],
    uprightSummary:
      "Những giá trị cốt lõi bền vững, tri thức chính thống và lời khuyên sâu sắc từ bậc tiền bối đáng tin cậy sẽ trở thành kim chỉ nam sáng giá cho bạn. Việc học hỏi bài bản, tôn trọng nguyên tắc và giữ vững đạo đức nghề nghiệp giúp bạn đi đường dài mà không lo chệch hướng. Đây cũng là thời điểm thích hợp để gắn kết với một cộng đồng cùng chung lý tưởng cao đẹp.",
    reversedSummary:
      "Một số khuôn mẫu cũ kỹ hoặc kỳ vọng áp đặt từ bên ngoài đã không còn vừa vặn với phiên bản trưởng thành hơn của bạn lúc này. Lá bài khuyến khích bạn can đảm đặt câu hỏi với những quy tắc sáo rỗng để tìm lại tiếng nói chân thật của riêng mình. Tuy nhiên, hãy đổi mới trên tinh thần tỉnh thức mà không đánh mất nền tảng đạo lý sâu xa.",
    loveUpright:
      "Tình yêu gắn liền với sự đồng điệu về quan điểm sống, lòng trân trọng gia đình và những cam kết nghiêm túc lâu dài. Hai người có xu hướng hướng tới sự gắn bó chính thức, tin cậy và xây dựng nếp sống chung đầy tôn trọng. Những cuộc trò chuyện về giá trị cốt lõi sẽ giúp mối quan hệ thêm bền sâu.",
    loveReversed:
      "Sự khác biệt về lối sống, niềm tin hoặc áp lực từ kỳ vọng gia đình xung quanh có thể tạo nên lực cản vô hình giữa hai bạn. Đừng cố ép tình cảm vào một khuôn mẫu chỉ để làm đẹp lòng ánh nhìn bên ngoài. Hai bạn cần thẳng thắn đối thoại và cùng nhau định nghĩa hạnh phúc theo cách chân thực nhất với riêng mình.",
    careerUpright:
      "Rất thuận lợi cho việc học chuyên sâu, thi lấy chứng chỉ uy tín, giảng dạy, tư vấn hoặc gia nhập một tổ chức có bề dày nền tảng. Sự chuẩn mực, tinh thần tôn sư trọng đạo và phương pháp làm việc bài bản sẽ mở ra nhiều cánh cửa thăng tiến bền vững. Bạn cũng có cơ hội gặp được người thầy hoặc cố vấn dẫn đường quý giá.",
    careerReversed:
      "Cách làm theo lối mòn cũ đang phần nào kìm hãm tiềm năng đổi mới và sức sáng tạo vốn có của bạn. Đừng ngại thách thức các quy trình rườm rà không còn hiệu quả trong bối cảnh hiện tại. Kết hợp tinh hoa kinh nghiệm sẵn có với tư duy cải tiến táo bạo sẽ tạo nên bước nhảy vọt khác biệt.",
    cosmicAdvice:
      "Khiêm tốn học hỏi từ trí tuệ cổ nhân là con đường ngắn nhất để mở rộng tầm nhìn cho hành trình độc bản của riêng bạn. Hãy chắt lọc điều cốt lõi để nuôi dưỡng bản sắc chân thật nhất.",
    accentColor: "#D97706",
    symbolType: "sacred-keys",
  },
  {
    id: 6,
    numeral: "VI",
    nameEn: "The Lovers",
    nameVi: "Đôi Tình Nhân",
    archetype: "Giao Hưởng Lựa Chọn",
    element: "Khí",
    rulingPlanet: "Song Tử",
    keywords: ["Hòa hợp", "Lựa chọn trái tim", "Kết nối", "Chân thành"],
    uprightSummary:
      "Sự cộng hưởng sâu sắc giữa hai tâm hồn hoặc một ngã rẽ quan trọng đang đòi hỏi bạn lựa chọn dựa trên giá trị chân thật nhất của trái tim. Khi lý trí sáng suốt và cảm xúc thuần khiết đồng lòng hướng về một phía, mọi quyết định đều trở nên nhẹ nhàng và rõ ràng. Lá bài báo hiệu sự hòa hợp viên mãn khi bạn dám sống trung thực với con người thật của mình.",
    reversedSummary:
      "Nội tâm bạn đang giằng co giữa hai phương án đối lập hoặc một mối quan hệ xuất hiện dấu hiệu lệch nhịp về ưu tiên sống. Việc trì hoãn quyết định hay chọn lựa chỉ để làm hài lòng người khác sẽ âm thầm lấy đi sự bình yên của chính bạn. Hãy dừng lại soi chiếu điều gì thực sự quan trọng nhất và dũng cảm khôi phục sự đồng nhất bên trong.",
    loveUpright:
      "Tình cảm thăng hoa rực rỡ với sự thấu hiểu sâu sắc, tôn trọng lẫn nhau và lực hút tự nhiên khó cưỡng. Người độc thân có cơ hội gặp gỡ một nhân duyên đầy thiện lành, đồng điệu cả về tâm hồn lẫn nhịp sống. Với các cặp đôi, đây là giai đoạn gắn kết mặn nồng và củng cố lời hứa đồng hành dài lâu.",
    loveReversed:
      "Sự thiếu nhất quán, do dự hoặc né tránh một cuộc trò chuyện thẳng thắn có thể tạo ra vết nứt nhỏ trong niềm tin giữa hai người. Đừng để những yếu tố bên ngoài hay cái tôi xen vào làm nhiễu sóng kết nối của cả hai. Hãy lắng nghe xem điều gì thực sự nuôi dưỡng trái tim đôi bên để kịp thời hàn gắn.",
    careerUpright:
      "Hợp tác ăn ý cùng những cộng sự chung tầm nhìn và hệ giá trị sẽ tạo ra sức mạnh cộng hưởng nhân đôi. Nếu bạn đang đứng trước hai lời mời công việc hoặc hai hướng phát triển, hãy chọn con đường khiến bạn tự hào và tràn đầy nhiệt huyết dài lâu. Sự chân thành trong giao tiếp cũng giúp bạn chinh phục đối tác dễ dàng.",
    careerReversed:
      "Bất đồng quan điểm với đối tác hoặc cảm giác công việc hiện tại đi ngược lại giá trị cá nhân đang khiến động lực của bạn giảm sút rõ rệt. Thay vì tiếp tục chịu đựng trong im lặng, hãy thiết lập lại các thỏa thuận rõ ràng, minh bạch và công bằng cho đôi bên. Một lựa chọn dứt khoát sẽ giải phóng năng lượng bị tắc nghẽn.",
    cosmicAdvice:
      "Lựa chọn đúng đắn nhất không phải là lựa chọn dễ dàng nhất trong mắt số đông, mà là lựa chọn khiến cả tâm hồn lẫn lương tâm bạn đều được thở nhẹ nhàng. Hãy trung thành với tiếng gọi chân thật của trái tim.",
    accentColor: "#EC4899",
    symbolType: "twin-stars",
  },
  {
    id: 7,
    numeral: "VII",
    nameEn: "The Chariot",
    nameVi: "Cỗ Xe Chiến Thắng",
    archetype: "Khí Phách Chinh Phục",
    element: "Nước",
    rulingPlanet: "Cự Giải",
    keywords: ["Quyết tâm", "Bứt phá", "Làm chủ", "Chiến thắng"],
    uprightSummary:
      "Ngọn gió thuận đang căng buồm cho cú bứt tốc mạnh mẽ trên hành trình chinh phục mục tiêu của bạn. Bằng việc điều hòa hai nguồn lực tưởng chừng đối lập nhờ ý chí vững vàng và kỷ luật cao độ, bạn sẽ vượt qua chướng ngại vật một cách ngoạn mục. Hãy giữ ánh nhìn kiên định về phía đích đến và tiến bước với phong thái tự tin làm chủ hoàn toàn tay lái.",
    reversedSummary:
      "Cảm giác mất phương hướng thoáng qua hoặc tâm lý nóng vội muốn hái quả ngọt ngay lập tức dễ khiến cỗ xe của bạn chệch khỏi quỹ đạo. Khi năng lượng bị kéo giằng theo nhiều phía trái ngược nhau, càng cố tăng tốc bạn lại càng thấy mệt mỏi. Hãy tạm giảm tốc một nhịp, cầm chắc dây cương và định vị lại mục tiêu cốt lõi trước khi tiếp tục.",
    loveUpright:
      "Mối quan hệ có bước tiến rõ rệt nhờ tinh thần chủ động, quyết đoán và sự đồng lòng hướng về tương lai chung. Những chuyến đi xa cùng nhau hoặc các kế hoạch lớn được cả hai cùng xây dựng sẽ thắt chặt sợi dây tình cảm mạnh mẽ. Đừng ngại bày tỏ rõ ràng mong muốn gắn bó của bạn ở giai đoạn này.",
    loveReversed:
      "Mỗi người đang vô tình kéo mối quan hệ về một hướng khác nhau do thiếu sự đồng thuận về nhịp độ và mục tiêu. Áp lực muốn kiểm soát hoặc sự vội vàng có thể khiến không gian tình cảm trở nên căng thẳng. Hãy dừng lại lắng nghe nhịp đập của nhau trước khi tiếp tục tăng tốc.",
    careerUpright:
      "Chiến thắng vang dội đang chờ đón bạn trong các dự án cạnh tranh, kế hoạch mở rộng thị trường hoặc bước chuyển vị trí công tác quan trọng. Tinh thần dấn thân không ngại khó cùng sự tập trung cao độ sẽ mang lại phần thưởng xứng đáng với công sức bạn bỏ ra. Đây cũng là tín hiệu rất tốt cho công tác xa hoặc dự án xuyên biên giới.",
    careerReversed:
      "Trở ngại bất ngờ về tiến độ hoặc lịch trình quá dày đặc đang làm phân tán nguồn lực quý giá của bạn. Đừng cố ôm đồm thắng mọi mặt trận cùng một lúc vì điều đó dễ làm suy giảm chất lượng thực thi. Hãy chia nhỏ chặng đường thành từng cột mốc cụ thể và giải quyết dứt điểm từng mục tiêu một.",
    cosmicAdvice:
      "Người chiến thắng không phải là kẻ chưa từng gặp gió ngược trên đường đời, mà là người biết giữ vững tay lái giữa mọi biến động. Khi tâm trí bạn hợp nhất thành một mũi tên, không đích đến nào quá xa tầm tay.",
    accentColor: "#38BDF8",
    symbolType: "chariot-crescent",
  },
  {
    id: 8,
    numeral: "VIII",
    nameEn: "Strength",
    nameVi: "Sức Mạnh",
    archetype: "Dũng Khí Dịu Dàng",
    element: "Lửa",
    rulingPlanet: "Sư Tử",
    keywords: ["Nội lực", "Lòng trắc ẩn", "Kiên nhẫn", "Thuần hóa bản ngã"],
    uprightSummary:
      "Sức mạnh tối thượng không đến từ sự cưỡng ép ồn ào mà tỏa sáng từ trái tim kiên định, lòng nhân hậu và khả năng làm chủ cảm xúc của chính mình. Sự mềm mỏng nhưng đầy bản lĩnh giúp bạn cảm hóa được cả những tình huống gai góc và những cơn sóng bản năng dữ dội nhất. Bạn đang sở hữu nguồn nội lực bền bỉ đủ để đi qua mọi thử thách một cách đường hoàng.",
    reversedSummary:
      "Nỗi mệt mỏi âm ỉ kéo dài hoặc sự tự ti thoáng qua đang làm suy giảm niềm tin vào nguồn nội lực vốn rất mạnh mẽ bên trong bạn. Đôi khi bạn quá khắt khe với những khoảnh khắc yếu lòng của chính mình, khiến áp lực tinh thần càng chồng chất. Hãy cho phép bản thân nghỉ ngơi, vỗ về cảm xúc và tái tạo sinh lực trước khi bước tiếp.",
    loveUpright:
      "Tình yêu sâu sắc được xây đắp bằng sự bao dung, kiên nhẫn bền bỉ và sức hút ấm áp từ nội tâm vững vàng. Bạn đủ điềm tĩnh để nâng đỡ cảm xúc của cả hai vượt qua sóng gió mà không cần đến những lời trách móc nặng nề. Sự dịu dàng chân thành chính là sợi dây gắn kết bền chặt nhất giữa hai trái tim.",
    loveReversed:
      "Cảm xúc bất an, nỗi sợ bị tổn thương hoặc ghen tuông vô cớ dễ làm lung lay nền tảng tin cậy mà cả hai đã vun đắp. Khi tâm trí thiếu vững vàng, bạn rất dễ phản ứng thái quá trước những chi tiết nhỏ nhặt. Hãy chăm sóc sự tự tin và giá trị bên trong mình trước khi tìm kiếm sự trấn an từ bên ngoài.",
    careerUpright:
      "Bản lĩnh điềm tĩnh giữa áp lực cao giúp bạn thuyết phục được cả những khách hàng hay đối tác khó tính nhất. Sự bền bỉ kiên trì theo đuổi mục tiêu dài hạn chắc chắn mang lại uy tín lớn và vị thế khó thay thế trong tập thể. Phong thái lãnh đạo bằng sự thấu cảm giúp đội nhóm gắn bó và nỗ lực hết mình.",
    careerReversed:
      "Nguy cơ kiệt sức đang gõ cửa nếu bạn tiếp tục gồng gánh mọi trách nhiệm một mình mà không chịu chia sẻ hay nghỉ ngơi. Sự tự nghi ngờ cũng có thể khiến bạn bỏ lỡ cơ hội chứng tỏ năng lực xứng đáng với mình. Hãy phân bổ công việc hợp lý hơn và tin tưởng trọn vẹn vào giá trị đóng góp của bản thân.",
    cosmicAdvice:
      "Lấy nhu thắng cương, lấy tâm an định hóa giải sóng lớn là nghệ thuật cao quý nhất của bậc trưởng thành. Sức mạnh sâu thẳm và bền lâu nhất luôn nằm trong sự điềm tĩnh dịu dàng của chính bạn.",
    accentColor: "#F59E0B",
    symbolType: "lion-infinity",
  },
  {
    id: 9,
    numeral: "IX",
    nameEn: "The Hermit",
    nameVi: "Ẩn Sĩ",
    archetype: "Ngọn Đèn Nội Tâm",
    element: "Đất",
    rulingPlanet: "Xử Nữ",
    keywords: ["Chiêm nghiệm", "Minh triết", "Tĩnh tại", "Tự soi chiếu"],
    uprightSummary:
      "Vũ trụ dịu dàng mời bạn tạm lùi lại khỏi nhịp sống hối hả để đối thoại sâu sắc và trung thực cùng chính mình. Ngọn đèn sao trong tay Ẩn Sĩ tuy không soi rọi hết cả con đường dài phía trước, nhưng luôn đủ sáng cho bước chân tiếp theo đầy tỉnh thức. Khoảng lặng quý giá này sẽ kết tinh thành nguồn minh triết sâu sắc định hướng cho chặng đường mới.",
    reversedSummary:
      "Sự thu mình quá lâu dễ âm thầm chuyển hóa thành cảm giác cô độc hoặc thói quen khép lòng trước những bàn tay thiện chí xung quanh. Bạn cần phân biệt rõ giữa khoảng lặng tĩnh tâm để chữa lành và việc tự cô lập nhằm trốn tránh kết nối hay đối diện vấn đề. Đã đến lúc bước ra khỏi hang tối và chia sẻ ánh sáng hiểu biết của bạn với thế giới.",
    loveUpright:
      "Giai đoạn vô cùng quý giá để hiểu rõ trái tim mình thực sự khao khát điều gì trong một mối quan hệ bền lâu. Người độc thân đang dần chín chắn hơn để thu hút một tri kỷ sâu sắc thay vì những rung động thoáng qua. Với các cặp đôi, sự tôn trọng không gian riêng giúp tình cảm thêm trưởng thành và thấu hiểu.",
    loveReversed:
      "Khoảng cách vô hình đang lớn dần do sự im lặng kéo dài hoặc tâm lý giữ mọi nỗi niềm trong lòng một mình. Dù bạn không cố ý, sự khép kín dễ khiến người thương cảm thấy bị đẩy ra ngoài thế giới của bạn. Hãy mở lòng chia sẻ những suy tư chân thật để xóa tan cảm giác lẻ loi cho cả hai.",
    careerUpright:
      "Thời điểm cực kỳ phù hợp cho công việc nghiên cứu chuyên sâu, viết lách, hoạch định chiến lược dài hạn hoặc nâng tầm chuyên môn độc lập. Sự tập trung tĩnh tại giúp bạn nhìn thấu bản chất vấn đề và tạo ra những tác phẩm mang chiều sâu khó ai thay thế. Đừng vội chạy theo hào nhoáng bề nổi mà hãy đầu tư vào thực chất.",
    careerReversed:
      "Làm việc đơn độc quá mức hoặc giữ kín khó khăn có thể khiến bạn bỏ lỡ những góc nhìn mới mẻ và sự hỗ trợ kịp thời từ đồng đội. Đôi khi một cuộc trao đổi cởi mở sẽ tháo gỡ nút thắt mà bạn suy nghĩ nhiều ngày chưa ra. Đừng ngại tham khảo ý kiến từ những người có kinh nghiệm đáng tin cậy.",
    cosmicAdvice:
      "Khi bạn đủ tĩnh lặng để lắng nghe tiếng nói chân thật vang lên từ bên trong, không một cơn bão ồn ào nào bên ngoài có thể làm bạn lạc lối. Ánh đèn sáng nhất luôn nằm ngay trong trái tim tỉnh thức của bạn.",
    accentColor: "#94A3B8",
    symbolType: "lantern-star",
  },
  {
    id: 10,
    numeral: "X",
    nameEn: "Wheel of Fortune",
    nameVi: "Bánh Xe Số Phận",
    archetype: "Vòng Xoay Thiên Thời",
    element: "Lửa",
    rulingPlanet: "Sao Mộc",
    keywords: ["Bước ngoặt", "Vận may", "Chu kỳ", "Duyên khởi"],
    uprightSummary:
      "Bánh xe vận mệnh đang chuyển mình mạnh mẽ theo chiều hướng đầy hứa hẹn, mang đến những cơ hội bất ngờ và sự trùng hợp kỳ diệu. Những nút thắt kéo dài trước đây bắt đầu xoay chuyển thuận lợi, mở ra một chương mới giàu sinh khí hơn. Hãy linh hoạt đón nhận dòng chảy biến đổi và hành động kịp thời vì thiên thời đang đứng về phía bạn.",
    reversedSummary:
      "Một vài kế hoạch có thể gặp độ trễ hoặc biến động ngoài dự liệu nhằm nhắc bạn buông bỏ sự cố chấp vào kịch bản cũ. Kháng cự lại sự thay đổi chỉ khiến bạn thêm tiêu hao năng lượng trước quy luật xoay vần tự nhiên của cuộc sống. Hãy kiên tâm giữ vững nội lực, bởi mọi khúc quanh đều chỉ tạm thời và đang âm thầm sắp đặt lại điều tốt đẹp hơn.",
    loveUpright:
      "Những cuộc gặp gỡ mang màu sắc định mệnh hoặc bước ngoặt ngọt ngào sẽ làm mới hoàn toàn đời sống tình cảm của bạn. Một cơ duyên bất ngờ có thể xuất hiện vào khoảnh khắc bạn ít ngờ tới nhất, mang lại cảm giác quen thuộc kỳ lạ. Hãy mở lòng đón nhận nhân duyên tự nhiên với niềm tin tươi sáng.",
    loveReversed:
      "Những mô thức cũ trong tình yêu có thể lặp lại thêm một vòng nếu bạn chưa thực sự nhận diện và rút ra bài học cốt lõi. Thay vì đổ lỗi cho hoàn cảnh hay chờ đối phương đổi khác trước, hãy chủ động điều chỉnh cách mình phản ứng. Một lựa chọn khác đi hôm nay sẽ mở ra một vòng xoay hoàn toàn mới.",
    careerUpright:
      "Vận may nghề nghiệp khởi sắc rõ rệt với những cơ hội hợp tác mới, đề xuất bất ngờ hoặc bước chuyển thuận lợi từ bối cảnh thị trường. Sự nhạy bén nắm bắt thời cơ và khả năng thích nghi nhanh sẽ giúp bạn tạo nên cú hích bứt phá ấn tượng. Đừng chần chừ khi cánh cửa thuận lợi vừa hé mở.",
    careerReversed:
      "Tránh các quyết định đầu tư mạo hiểm theo cảm tính hoặc đặt cược toàn bộ nguồn lực trong giai đoạn thị trường còn nhiều biến số. Đây là thời điểm cần tập trung củng cố nền tảng nội tại, bảo toàn dòng tiền và chuẩn bị phương án dự phòng linh hoạt. Khi con sóng qua đi, bạn sẽ sẵn sàng vươn lên ở thế chủ động.",
    cosmicAdvice:
      "Vạn vật giữa đất trời đều xoay vần không ngừng, nhưng tâm điểm của bánh xe luôn giữ được sự tĩnh tại vững vàng. Hãy neo mình vào sự bình tâm để có thể cưỡi trên mọi con sóng thời vận.",
    accentColor: "#A855F7",
    symbolType: "wheel-destiny",
  },
  {
    id: 11,
    numeral: "XI",
    nameEn: "Justice",
    nameVi: "Công Lý",
    archetype: "Cán Cân Nhân Quả",
    element: "Khí",
    rulingPlanet: "Thiên Bình",
    keywords: ["Công bằng", "Sự thật", "Minh bạch", "Trách nhiệm"],
    uprightSummary:
      "Mọi nỗ lực chân chính và những lựa chọn ngay thẳng bạn gieo trồng trong quá khứ đang bắt đầu trả về quả ngọt công minh xứng đáng. Đây là lúc cần đặt tư duy khách quan lên trên cảm tính nhất thời, giữ rõ nguyên tắc và trung thực tuyệt đối với chính mình. Sự minh bạch và tinh thần dám chịu trách nhiệm sẽ bảo vệ bạn vững chắc trước mọi quyết định lớn.",
    reversedSummary:
      "Cảm giác thiếu cân bằng hoặc xu hướng né tránh nhìn thẳng vào nguyên nhân gốc rễ đang làm trì hoãn giải pháp mà bạn tìm kiếm. Lá bài mời bạn kiểm tra lại xem mình có đang đánh giá một tình huống quá thiên vị, hoặc tự phán xét bản thân quá khắt khe hay không. Chỉ khi dám đối diện với sự thật trần trụi, cán cân bình an mới có thể trở về vị trí thăng bằng.",
    loveUpright:
      "Sự bình đẳng, tôn trọng ranh giới cá nhân và thấu hiểu hai chiều chính là chìa khóa cho một tình yêu bền vững, văn minh. Mọi khúc mắc còn tồn đọng sẽ được hóa giải êm đẹp thông qua đối thoại công tâm và chân thành. Lá bài cũng là dấu hiệu thuận lợi cho những cam kết chính thức, rõ ràng về mặt trách nhiệm.",
    loveReversed:
      "Cán cân cho và nhận trong mối quan hệ đang có dấu hiệu nghiêng lệch, khiến một trong hai cảm thấy thiệt thòi hoặc chưa được lắng nghe đúng mức. Đừng giữ nỗi ấm ức âm ỉ trong lòng rồi chờ đợi đối phương tự nhận ra. Hãy trao đổi thẳng thắn trên tinh thần xây dựng để thiết lập lại sự hài hòa công bằng.",
    careerUpright:
      "Rất thuận lợi cho việc ký kết hợp đồng, xử lý thủ tục pháp lý, đánh giá năng lực và các phiên đàm phán đòi hỏi tính minh bạch cao. Uy tín nghề nghiệp, sự chỉn chu và đạo đức làm việc của bạn đang được tập thể ghi nhận hoàn toàn công tâm. Hãy tiếp tục giữ vững chuẩn mực chuyên môn cao nhất.",
    careerReversed:
      "Cần đọc thật kỹ từng điều khoản giấy tờ, hợp đồng và đảm bảo mọi thỏa thuận quan trọng đều được ghi nhận rõ ràng bằng văn bản. Tránh đưa ra nhận định vội vàng hoặc bỏ qua quy trình chuẩn mực vì sự chủ quan có thể dẫn đến tranh chấp không đáng có. Minh bạch ngay từ đầu sẽ giúp bạn tránh mọi phiền phức về sau.",
    cosmicAdvice:
      "Sự thật và lòng chính trực đôi khi không phải là con đường ngắn nhất hay dễ dàng nhất. Nhưng đó luôn là con đường duy nhất mang lại giấc ngủ bình an và sự thanh thản trọn vẹn cho tâm hồn bạn.",
    accentColor: "#60A5FA",
    symbolType: "scales-sword",
  },
  {
    id: 12,
    numeral: "XII",
    nameEn: "The Hanged Man",
    nameVi: "Người Treo Ngược",
    archetype: "Góc Nhìn Đảo Chiều",
    element: "Nước",
    rulingPlanet: "Sao Hải Vương",
    keywords: ["Chậm lại", "Góc nhìn mới", "Buông bỏ", "Giác ngộ"],
    uprightSummary:
      "Khoảng dừng tưởng chừng bất động lúc này thực chất là món quà sâu sắc giúp bạn lật ngược lăng kính và nhìn thấy chân lý từng bị khuất lấp. Khi bạn ngừng cưỡng cầu hay thúc ép những điều chưa đủ độ chín muồi, một lời giải sáng suốt bất ngờ sẽ tự xuất hiện. Đôi khi lùi lại một bước trong chủ động lại chính là cách tiến xa nhất.",
    reversedSummary:
      "Sự trì hoãn kéo dài hoặc tâm lý hy sinh một chiều không cần thiết đang khiến bạn cảm thấy mắc kẹt trong vòng luẩn quẩn mệt mỏi. Bạn có thể đã nhìn thấy rõ câu trả lời nhưng vẫn còn chần chừ chưa dám hành động để thoát khỏi trạng thái cũ. Đã đến lúc cắt bỏ những vướng bận vô ích và mạnh dạn bước tiếp nhẹ nhàng hơn.",
    loveUpright:
      "Hãy thử đặt mình vào góc nhìn của đối phương để thấu cảm sâu sắc hơn những điều họ chưa kịp nói thành lời. Một khoảng lặng đầy tôn trọng và không vội phán xét sẽ giúp tình yêu chuyển hóa theo hướng chín chắn, sâu lắng hơn. Đừng vội thúc ép kết quả khi cả hai cần thêm thời gian lắng nghe trái tim mình.",
    loveReversed:
      "Đừng tiếp tục níu giữ một kỳ vọng đã cạn năng lượng hay hy sinh giá trị bản thân chỉ vì sợ cảm giác thay đổi. Sự chờ đợi mơ hồ không có điểm dừng chỉ làm hao mòn niềm vui sống của cả hai phía. Lựa chọn sự rõ ràng hôm nay sẽ giải phóng trái tim bạn khỏi trạng thái lửng lơ mệt mỏi.",
    careerUpright:
      "Dự án hiện tại có thể cần tạm chậm lại một nhịp để tái cấu trúc tư duy và kiểm tra lại chiến lược nền tảng. Một góc tiếp cận ngược dòng đầy sáng tạo sẽ biến thế bế tắc trước mắt thành lợi thế khác biệt vượt trội. Hãy coi giai đoạn chờ đợi này là khoảng thời gian quý báu để mài sắc tầm nhìn.",
    careerReversed:
      "Tránh ôm đồm những đầu việc không mang lại giá trị thực hoặc chần chừ mãi trước một quyết định chuyển đổi cần thiết. Càng đứng yên trong sự do dự, bạn càng cảm thấy kiệt sức và đánh mất cơ hội tốt. Chỉ cần một hành động nhỏ dứt khoát ngay hôm nay, thế bế tắc sẽ bắt đầu được khai thông.",
    cosmicAdvice:
      "Đôi khi phép màu thay đổi cả thế giới quanh bạn không đến từ việc cố xoay chuyển ngoại cảnh, mà từ việc thay đổi góc nhìn bạn đang đứng để ngắm nhìn nó. Hãy buông sự cưỡng cầu để ánh sáng giác ngộ tự tìm đến.",
    accentColor: "#2DD4BF",
    symbolType: "halo-tree",
  },
  {
    id: 13,
    numeral: "XIII",
    nameEn: "Death",
    nameVi: "Tử Thần",
    archetype: "Lột Xác Tái Sinh",
    element: "Nước",
    rulingPlanet: "Bọ Cạp",
    keywords: ["Chuyển hóa", "Khép lại chương cũ", "Tái sinh", "Thanh lọc"],
    uprightSummary:
      "Một chu kỳ quan trọng đã hoàn thành trọn vẹn sứ mệnh của nó để nhường chỗ cho bình minh tinh khôi đang ló rạng phía chân trời. Đừng e sợ sự kết thúc tự nhiên, bởi đây chính là phép màu thanh lọc sâu sắc giúp bạn rũ bỏ lớp vỏ cũ và lột xác mạnh mẽ, tự do hơn. Khi bạn dám khép lại quá khứ bằng lòng biết ơn, nguồn sinh khí mới sẽ tràn ngập cuộc đời bạn.",
    reversedSummary:
      "Sự bám víu vào thói quen cũ, nỗi tiếc nuối ký ức đã qua hoặc nỗi sợ bước vào vùng chưa biết đang làm chậm quá trình hồi sinh tự nhiên của bạn. Càng cố níu kéo những gì đã hoàn thành vai trò của nó, bạn càng cảm thấy nặng nề và trì trệ. Hãy thả lỏng bàn tay nhẹ nhàng hơn để cánh cửa tương lai rộng mở kịp thời.",
    loveUpright:
      "Mối quan hệ đang bước vào một giai đoạn chuyển hóa sâu sắc và mang tính bước ngoặt. Các cặp đôi có cơ hội rũ bỏ những tổn thương, thói quen giao tiếp cũ kỹ để tái sinh tình yêu bền chặt và trưởng thành hơn. Với những kết nối không còn phù hợp, sự khép lại văn minh sẽ mở đường cho nhân duyên mới lành mạnh và chân thành hơn.",
    loveReversed:
      "Những vết xước hoặc ký ức từ quá khứ vẫn đang âm thầm chi phối cách bạn mở lòng ở hiện tại. Việc cố duy trì một mô thức tình cảm đã cạn sức sống chỉ khiến trái tim thêm mỏi mệt. Hãy cho phép mình khép lại trang cũ một cách trọn vẹn và tử tế để đón nhận sự chữa lành đích thực.",
    careerUpright:
      "Lá bài báo hiệu một bước ngoặt chuyển hướng sự nghiệp, thay đổi mô hình làm việc hoặc kết thúc vai trò cũ đã quá chật hẹp với tầm vóc hiện tại của bạn. Sự thanh lọc dứt khoát các dự án kém hiệu quả sẽ giải phóng nguồn lực lớn cho hành trình mới đầy triển vọng. Hãy đón nhận sự đổi thay này như bước đệm vươn lên đỉnh cao mới.",
    careerReversed:
      "Sự do dự trước làn sóng đổi mới của ngành nghề hoặc tâm lý ngại rời bỏ vùng an toàn cũ có thể khiến bạn bỏ lỡ cơ hội tái định vị bản thân. Những cách làm cũ không còn tạo ra kết quả đột phá như trước nữa. Hãy chủ động học hỏi và thích nghi từ bây giờ thay vì chờ hoàn cảnh buộc bạn phải thay đổi.",
    cosmicAdvice:
      "Chiếc lá úa rơi xuống không phải để kết thúc mùa sống, mà để hóa thành dưỡng chất nuôi dưỡng mầm xuân rực rỡ hơn cho mùa sau. Đừng sợ buông tay khỏi điều đã cũ khi bình minh mới đang chờ đón bạn.",
    accentColor: "#C084FC",
    symbolType: "eclipse-rose",
  },
  {
    id: 14,
    numeral: "XIV",
    nameEn: "Temperance",
    nameVi: "Tiết Độ",
    archetype: "Nghệ Thuật Hài Hòa",
    element: "Lửa",
    rulingPlanet: "Nhân Mã",
    keywords: ["Cân bằng", "Chữa lành", "Hòa quyện", "Kiên định"],
    uprightSummary:
      "Dòng chảy êm dịu của sự điều độ, chữa lành và phối hợp nhịp nhàng đang lan tỏa khắp cuộc sống của bạn. Bằng sự kiên nhẫn điềm tĩnh và tài năng dung hòa những thái cực tưởng chừng khác biệt, bạn đang pha chế nên công thức thành công bền vững của riêng mình. Mọi việc đang dần khớp vào đúng nhịp điệu hài hòa nhất mà không cần vội vã.",
    reversedSummary:
      "Nhịp sống mất cân bằng hoặc trạng thái cảm xúc dao động quá nhanh giữa hai cực đoan đang âm thầm tiêu hao nguồn năng lượng quý giá của bạn. Sự thiếu kiên nhẫn muốn thấy kết quả ngay lập tức dễ dẫn tới những lựa chọn lệch chuẩn. Hãy quay về điều chỉnh thói quen nghỉ ngơi, ăn uống và hạ nhiệt những kỳ vọng quá gấp gáp.",
    loveUpright:
      "Tình yêu ở giai đoạn dịu êm, bao dung và giàu năng lượng chữa lành sâu sắc cho tâm hồn cả hai. Sự lắng nghe chân thành cùng khả năng nhường nhịn tinh tế giúp hai cá tính khác biệt hòa quyện thành một bản nhạc hài hòa. Đây là nền tảng tuyệt đẹp cho sự đồng hành bình yên và lâu dài.",
    loveReversed:
      "Thiếu kiên nhẫn, nhịp sống quá bận rộn hoặc những phản ứng nóng nảy nhất thời dễ làm xáo trộn bầu không khí ấm êm giữa hai người. Đừng để căng thẳng bên ngoài tràn vào làm tổn thương người thân yêu nhất. Hãy cho nhau một khoảng thở nhẹ nhàng để cảm xúc kịp lắng dịu trước khi cùng nhau trò chuyện.",
    careerUpright:
      "Rất thuận lợi cho các dự án hợp tác đa ngành, điều phối đội nhóm và xây dựng kế hoạch phát triển bền vững dài hơi. Khả năng kết nối những góc nhìn khác biệt giúp bạn trở thành cầu nối không thể thiếu trong tổ chức. Tiến bước đều đặn và chắc chắn lúc này sẽ mang lại thành quả vượt xa sự bùng nổ vội vàng.",
    careerReversed:
      "Cần sớm cân đối lại quỹ thời gian giữa công việc và đời sống cá nhân trước khi sự quá tải làm giảm sút chất lượng chuyên môn. Bất đồng nhịp độ trong nhóm cũng cần được điều hòa bằng thái độ mềm mỏng và lắng nghe đa chiều. Đừng để áp lực tiến độ khiến bạn đánh mất sự tinh tế vốn có.",
    cosmicAdvice:
      "Sự vĩ đại bền lâu không sinh ra từ những cơn bùng nổ chốc lát, mà được nuôi dưỡng từ nghệ thuật giữ nhịp cân bằng mỗi ngày. Hãy đi chậm rãi, đều đặn và trọn vẹn với từng khoảnh khắc hiện tại.",
    accentColor: "#38BDF8",
    symbolType: "chalice-flow",
  },
  {
    id: 15,
    numeral: "XV",
    nameEn: "The Devil",
    nameVi: "Ác Quỷ",
    archetype: "Tấm Gương Bóng Tối",
    element: "Đất",
    rulingPlanet: "Ma Kết",
    keywords: ["Cám dỗ", "Ràng buộc", "Tham vọng", "Giải phóng"],
    uprightSummary:
      "Lá bài đóng vai trò như tấm gương soi chiếu những ham muốn mãnh liệt, nỗi sợ ẩn sâu hoặc thói quen ràng buộc mà đôi khi chính bạn tự khoác lên mình. Thay vì né tránh phần bóng tối ấy, việc nhìn thẳng và nhận diện rõ sợi dây đang trói buộc chính là bước đầu tiên để bạn giành lại trọn vẹn quyền tự chủ. Khi bạn đủ tỉnh táo, đam mê và tham vọng sẽ trở thành động lực phục vụ bạn chứ không điều khiển bạn.",
    reversedSummary:
      "Ánh sáng tỉnh thức đang giúp bạn nhìn thấu lớp sương ảo giác và mạnh mẽ tháo gỡ những ràng buộc độc hại từng níu kéo mình bấy lâu. Đây là thời khắc giải phóng đầy quyền năng, đánh dấu sự trở lại của tự do tinh thần và lòng tự trọng vững vàng. Hãy kiên định bước tiếp ra ngoài vùng ảnh hưởng cũ và đừng ngoái lại thỏa hiệp với những thói quen gây tổn thương.",
    loveUpright:
      "Sức hút đam mê vô cùng mãnh liệt và cuốn hút, nhưng bạn cần giữ sự tỉnh táo trước tâm lý chiếm hữu, ghen tuông hoặc phụ thuộc cảm xúc quá mức. Hãy quan sát xem mối quan hệ đang nâng đỡ cả hai cùng tự do phát triển hay đang vô tình tạo ra áp lực ngầm. Tình yêu đích thực luôn song hành cùng sự tôn trọng và ranh giới lành mạnh.",
    loveReversed:
      "Cơ hội quý giá để bạn bước ra khỏi một vòng lặp tình cảm mệt mỏi hoặc hóa giải những hiểu lầm từng gây ngột ngạt cho cả hai. Bạn bắt đầu nhận ra giá trị thật của bản thân và dám thiết lập những ranh giới lành mạnh, rõ ràng hơn cho trái tim. Từ khoảnh khắc này, những kết nối chân thành và nhẹ nhõm hơn sẽ dần mở lối.",
    careerUpright:
      "Tham vọng tài chính và khát khao vươn tới thành công của bạn đang rất mạnh mẽ, tạo động lực làm việc phi thường. Tuy nhiên, đừng để áp lực vật chất hay sự so sánh làm lu mờ sức khỏe, thời gian nghỉ ngơi hoặc giá trị đạo đức nghề nghiệp. Hãy kiểm tra thật kỹ những cam kết hoặc hợp đồng có điều khoản ràng buộc quá chặt chẽ.",
    careerReversed:
      "Bạn đang từng bước lấy lại thế chủ động hoàn toàn trong công việc lẫn cách quản lý tài chính cá nhân. Sự tỉnh táo giúp bạn mạnh dạn từ bỏ những thói quen trì trệ, khoản chi tiêu cảm tính hoặc môi trường không còn xứng đáng với tâm huyết của mình. Một kế hoạch kỷ luật mới sẽ giúp bạn sớm chạm tới tự do bền vững.",
    cosmicAdvice:
      "Chiếc xiềng trên cổ bạn vốn lỏng lẻo hơn nỗi sợ vẫn thường thì thầm mỗi đêm. Chỉ cần bạn đủ tỉnh thức để nhận ra quyền lựa chọn luôn nằm trong tay mình, không điều gì có thể giữ chân bạn khỏi ánh sáng.",
    accentColor: "#F43F5E",
    symbolType: "obsidian-chain",
  },
  {
    id: 16,
    numeral: "XVI",
    nameEn: "The Tower",
    nameVi: "Ngọn Tháp",
    archetype: "Tia Chớp Tỉnh Thức",
    element: "Lửa",
    rulingPlanet: "Sao Hỏa",
    keywords: ["Đột biến", "Phá vỡ ảo ảnh", "Sự thật", "Tái thiết"],
    uprightSummary:
      "Một tia chớp sự thật bất ngờ có thể làm lung lay những cấu trúc vốn đã lỏng lẻo hoặc không còn chân thực từ lâu. Dù khoảnh khắc chuyển giao mang lại cảm giác chấn động ban đầu, nó lại mở toang bầu trời tù túng để bạn xây dựng lại nền móng vững chắc và chân thật hơn gấp bội. Hãy đón nhận sự khai sáng này với lòng dũng cảm vì mọi mảnh vỡ rơi xuống đều giúp bạn nhẹ gánh hơn.",
    reversedSummary:
      "Bạn cảm nhận rất rõ sự thay đổi tất yếu đang đến gần nhưng vẫn đang cố níu giữ vẻ ngoài yên ả để tránh va chạm. Trì hoãn quá lâu chỉ khiến áp lực tích tụ lớn hơn bên dưới bề mặt. Chủ động cải tổ và sửa chữa từ bên trong ngay lúc này sẽ giúp quá trình chuyển mình diễn ra êm dịu và nằm gọn trong tầm kiểm soát của bạn.",
    loveUpright:
      "Một sự thật quan trọng cần được nói ra thẳng thắn để giải tỏa hoàn toàn những căng thẳng đã âm thầm tích tụ bấy lâu. Dù cuộc đối thoại có thể khiến cảm xúc chao đảo trong chốc lát, nó là bước cần thiết để thanh lọc mọi ảo tưởng. Sau cơn mưa giông, những gì chân thành nhất sẽ ở lại và trở nên trong sáng, bền chặt hơn.",
    loveReversed:
      "Tránh giấu kín những bất mãn nhỏ nhặt trong lòng cho tới khi chúng bùng nổ thành mâu thuẫn khó kiểm soát. Việc giả vờ mọi thứ vẫn ổn khi trái tim đang tổn thương sẽ chỉ làm khoảng cách thêm xa. Một cuộc trò chuyện sớm, bình tĩnh và chân thành có thể ngăn ngừa hoàn toàn một vết rạn nứt lớn.",
    careerUpright:
      "Biến động bất ngờ trong cơ cấu tổ chức, định hướng dự án hoặc thị trường đòi hỏi khả năng phản ứng nhanh nhạy và bản lĩnh vững vàng. Đừng hoảng loạn trước sự xáo trộn, bởi ngay giữa lúc cũ – mới giao thoa luôn ẩn chứa khoảng trống cơ hội vàng cho những người dám tái thiết sớm. Tư duy linh hoạt sẽ giúp bạn xoay chuyển tình thế đầy ngoạn mục.",
    careerReversed:
      "Đừng chần chừ sửa chữa một lỗ hổng trong kế hoạch vận hành hoặc tài chính khi nó vẫn còn nằm trong tầm xử lý. Chủ động cập nhật kỹ năng và từ bỏ phương pháp cũ kém hiệu quả ngay hôm nay sẽ bảo vệ vững chắc thành quả dài lâu của bạn. Chuẩn bị kỹ lưỡng giúp bạn vững vàng trước mọi biến số.",
    cosmicAdvice:
      "Chỉ những bức tường xây trên ảo ảnh mới sụp đổ trước tia chớp của chân lý. Thứ còn trụ vững lại sau cơn bão chính là bản thể kiên cường, chân thật và tự do nhất của chính bạn.",
    accentColor: "#EF4444",
    symbolType: "lightning-spire",
  },
  {
    id: 17,
    numeral: "XVII",
    nameEn: "The Star",
    nameVi: "Ngôi Sao",
    archetype: "Ánh Sáng Hy Vọng",
    element: "Khí",
    rulingPlanet: "Bảo Bình",
    keywords: ["Hy vọng", "Cảm hứng", "Chữa lành", "Bình an"],
    uprightSummary:
      "Sau mọi thử thách và sóng gió đã qua, bầu trời đêm bừng sáng bởi ngôi sao dẫn đường dịu dàng, thuần khiết và tràn đầy phúc lành. Năng lượng chữa lành sâu sắc, niềm tin tươi mới và nguồn cảm hứng thanh cao đang tưới mát từng góc nhỏ trong tâm hồn bạn. Bạn đang đi đúng trên con đường hợp với sứ mệnh của mình, hãy tiếp tục bước đi với trái tim rộng mở.",
    reversedSummary:
      "Sự mệt mỏi sau chặng đường dài khiến bạn tạm thời quên mất rằng ánh sáng hy vọng vẫn luôn tỏa chiếu ngay phía trên tầng mây. Đừng vội bi quan hay tự đánh mất niềm tin chỉ vì thành quả chưa hiện rõ trong ngày một ngày hai. Hãy nuôi dưỡng lại tinh thần bằng những niềm vui giản dị, sự tử tế với bản thân và những kết nối ấm áp.",
    loveUpright:
      "Tình yêu trong sáng, chân thành và ngập tràn niềm tin dịu dàng vào tương lai chung. Những vết thương cũ dần được xoa dịu hoàn toàn, mở ra một giai đoạn gắn kết nhẹ nhàng, cởi mở và tin cậy sâu sắc. Người độc thân tỏa ra khí chất bình an đầy thu hút, dễ gặp được tâm hồn đồng điệu và tử tế.",
    loveReversed:
      "Đừng để sự hoài nghi hay nỗi buồn cũ che khuất vẻ đẹp chân thành đang hiện hữu ngay xung quanh bạn. Tâm lý tự ti có thể khiến bạn vô tình khép cửa trước một tình cảm ấm áp đáng trân trọng. Khi bạn học cách yêu thương và trân quý chính mình trọn vẹn, tình yêu đích thực sẽ tự nhiên cộng hưởng.",
    careerUpright:
      "Nguồn cảm hứng sáng tạo dồi dào tuôn chảy, tầm nhìn dài hạn trở nên sáng rõ và nhận được sự ủng hộ nhiệt thành từ nhiều người xung quanh. Đây là giai đoạn tuyệt vời để theo đuổi những dự án mang giá trị nhân văn, nghệ thuật hoặc đổi mới vì cộng đồng. Uy tín và sức lan tỏa tích cực của bạn ngày càng được nhân rộng.",
    careerReversed:
      "Cảm giác chùng xuống hay thiếu động lực lúc này chỉ là nhất thời vì bạn đang đặt kỳ vọng kết quả đến quá sớm. Hãy tạm lùi lại một bước để kết nối lại với lý do ban đầu khiến bạn yêu thích công việc này. Khi ngọn lửa đam mê được thắp sáng lại từ bên trong, tiến độ và chất lượng sẽ tự khắc khởi sắc.",
    cosmicAdvice:
      "Ngay cả trong những đêm tối sâu thẳm nhất, các vì sao trên cao chưa bao giờ ngừng tỏa sáng dẫn đường. Hãy giữ ngọn lửa hy vọng trong tim mình luôn ấm, bởi điều tốt đẹp đang lặng lẽ tiến về phía bạn.",
    accentColor: "#67E8F9",
    symbolType: "eight-star",
  },
  {
    id: 18,
    numeral: "XVIII",
    nameEn: "The Moon",
    nameVi: "Mặt Trăng",
    archetype: "Mê Cung Tiềm Thức",
    element: "Nước",
    rulingPlanet: "Song Ngư",
    keywords: ["Giấc mơ", "Ảo ảnh", "Cảm xúc sâu", "Khám phá nội tâm"],
    uprightSummary:
      "Con đường phía trước đang phủ một lớp sương bạc huyền ảo, nơi trực giác tinh nhạy và những nỗi lo mơ hồ cùng đan xen khó phân biệt. Dưới ánh trăng, những chiếc bóng nhỏ dễ bị phóng đại thành nỗi sợ lớn hơn thực tế rất nhiều. Hãy bước đi chậm rãi, kiên nhẫn kiểm chứng sự thật và lắng nghe thông điệp tinh tế ẩn trong giấc mơ cũng như tiềm thức của bạn.",
    reversedSummary:
      "Màn sương dày đặc đang dần tan biến theo ánh bình minh, trả lại sự sáng tỏ cho những điều từng khiến bạn bối rối và bất an. Những nỗi sợ vô hình hay sự nghi ngờ âm ỉ sẽ mất dần sức mạnh ngay khi bạn dám nhìn thẳng vào sự thật. Đây là thời điểm thích hợp để giải tỏa hiểu lầm và lấy lại sự vững tâm.",
    loveUpright:
      "Cảm xúc sâu lắng, lãng mạn nhưng cũng dễ trở nên nhạy cảm quá mức trước những tín hiệu chưa thực sự rõ ràng. Tâm lý suy diễn trong im lặng có thể tự vẽ nên những kịch bản khiến trái tim bạn thêm mệt mỏi. Hãy trò chuyện dịu dàng, cởi mở và cho nhau cơ hội làm rõ mọi băn khoăn thay vì đoán già đoán non.",
    loveReversed:
      "Những hiểu lầm, nghi ngại hoặc bí mật gây bất an giữa hai người đang bắt đầu được tháo gỡ rõ ràng. Ánh sáng trung thực giúp cả hai nhìn thấy trọn vẹn cảm xúc thật của nhau mà không còn qua lớp sương định kiến. Đây là thời điểm rất tốt để khôi phục niềm tin bền chặt bằng thái độ chân thành.",
    careerUpright:
      "Trí tưởng tượng phong phú và cảm thụ tinh tế là món quà lớn cho các lĩnh vực nghệ thuật, tâm lý, thiết kế và sáng tạo nội dung. Tuy nhiên, trong thương thảo tài chính hay ký kết dự án, bạn cần đặc biệt cẩn trọng với những thông tin còn mơ hồ hoặc chưa được kiểm chứng đầy đủ. Hãy đặt câu hỏi kỹ lưỡng trước khi đưa ra cam kết lớn.",
    careerReversed:
      "Bức tranh công việc trở nên rõ nét và mạch lạc hơn hẳn sau một giai đoạn nhiều thông tin nhiễu loạn. Những ẩn số từng khiến bạn do dự nay đã lộ diện đủ dữ kiện để bạn đưa ra quyết định sáng suốt, tự tin. Hãy tin vào sự tỉnh táo của mình và triển khai kế hoạch từng bước chắc chắn.",
    cosmicAdvice:
      "Đừng sợ hãi khi phải bước qua màn sương đêm trước lúc bình minh ló rạng. Chỉ cần giữ vững ngọn đèn tỉnh táo trong tim, bạn sẽ luôn phân biệt rõ đâu là chiếc bóng ảo ảnh và đâu là con đường thật dẫn về phía trước.",
    accentColor: "#A78BFA",
    symbolType: "twin-towers",
  },
  {
    id: 19,
    numeral: "XIX",
    nameEn: "The Sun",
    nameVi: "Mặt Trời",
    archetype: "Hào Quang Rực Rỡ",
    element: "Lửa",
    rulingPlanet: "Mặt Trời",
    keywords: ["Thành công", "Niềm vui", "Rạng rỡ", "Viên mãn"],
    uprightSummary:
      "Ánh dương rực rỡ nhất của trọn bộ Ẩn Chính đang chiếu rọi trọn vẹn lên hành trình của bạn với nguồn năng lượng ấm áp và tinh khôi. Mọi u ám, nghi ngại trước đây đều tan biến hoàn toàn, nhường chỗ cho niềm hân hoan chân thật, sự tự tin tỏa sáng và những thành công rạng ngời đáng tự hào. Hãy mở rộng vòng tay đón nhận phúc lành và chia sẻ niềm vui sống tới những người xung quanh.",
    reversedSummary:
      "Ánh nắng ấm áp thực chất vẫn ở ngay đây, chỉ tạm thời bị che khuất bởi vài đám mây nhỏ của sự mệt mỏi hoặc kỳ vọng cầu toàn quá mức. Đừng tự khắt khe phủ nhận nỗ lực của chính mình chỉ vì mọi thứ chưa đạt mức hoàn hảo tuyệt đối. Hãy cho phép bản thân chậm lại, mỉm cười và tận hưởng những thành quả nhỏ bé nhưng vô cùng quý giá ngay hiện tại.",
    loveUpright:
      "Tình yêu ấm áp, ngập tràn tiếng cười rạng rỡ và sự tin yêu chân thành không chút hoài nghi. Đây là lá bài báo hiệu hạnh phúc viên mãn, tin vui gia đình hoặc một mối nhân duyên đầy nắng mai đang nở rộ. Sự cởi mở, hồn nhiên và chân thật của bạn chính là sức hút tuyệt vời nhất.",
    loveReversed:
      "Tình cảm vẫn rất ấm áp và bền nền tảng, nhưng nhịp sống bận rộn đôi khi làm phai nhạt đi sự hào hứng vui tươi thường ngày. Hai bạn chỉ cần dành thêm thời gian chất lượng bên nhau, sẻ chia chân thành và tạo lại những kỷ niệm nhẹ nhàng. Một chút quan tâm ấm áp sẽ lập tức thắp sáng lại nụ cười cho cả hai.",
    careerUpright:
      "Thành tựu rực rỡ đang gõ cửa, đưa nỗ lực bền bỉ của bạn đến với sự công nhận rộng rãi từ cấp trên, đối tác và cộng đồng. Mọi kế hoạch hợp tác, ra mắt sản phẩm, thi cử hay mở rộng tài chính đều đón nhận vận khí cực kỳ hanh thông và minh bạch. Hãy tự tin bước ra ánh đèn sân khấu và tỏa sáng bằng thực lực của mình.",
    careerReversed:
      "Thành công có thể đến muộn hơn một nhịp nhỏ so với kế hoạch dự tính, nhưng hướng đi của bạn vẫn hoàn toàn đúng đắn và đầy triển vọng. Đừng để sự sốt ruột hay tâm lý so sánh với người khác làm giảm đi ngọn lửa lạc quan vốn có. Giữ vững nhịp độ ổn định và tránh đốt cháy giai đoạn, quả ngọt sẽ sớm thuộc về bạn.",
    cosmicAdvice:
      "Hãy tỏa sáng đúng với bản chất chân thật, rạng rỡ và ấm áp của chính bạn mà không cần thu mình lại. Thế giới này luôn cần ánh nắng dịu dàng lan tỏa từ một trái tim biết vui sống và sẻ chia.",
    accentColor: "#FBBF24",
    symbolType: "radiant-sun",
  },
  {
    id: 20,
    numeral: "XX",
    nameEn: "Judgement",
    nameVi: "Phán Xét",
    archetype: "Tiếng Gọi Thức Tỉnh",
    element: "Lửa",
    rulingPlanet: "Sao Diêm Vương",
    keywords: ["Thức tỉnh", "Sứ mệnh", "Tha thứ", "Nâng tầm"],
    uprightSummary:
      "Hồi kèn thức tỉnh vang lên đánh dấu khoảnh khắc thiêng liêng khi bạn vượt qua những giới hạn cũ để đáp lời tiếng gọi cao đẹp hơn của cuộc đời. Lòng bao dung tha thứ cho quá khứ cùng cái nhìn sáng suốt về bản thân giúp bạn rũ bỏ mặc cảm và bước lên một tầm vóc hoàn toàn mới. Mọi trải nghiệm trước đây đều khớp nối lại thành ý nghĩa rõ ràng cho sứ mệnh sắp tới.",
    reversedSummary:
      "Sự tự trách bản thân kéo dài hoặc nỗi e sợ trước lời đánh giá từ bên ngoài đang vô tình ngăn cản bạn trả lời tiếng gọi nội tâm. Việc mãi lặp lại những tiếc nuối cũ sẽ khiến bạn bỏ lỡ cơ hội chuyển mình đang nằm ngay trước mắt. Hãy buông bỏ gánh nặng tội lỗi không còn cần thiết và tin tưởng vào sự trưởng thành của chính mình hôm nay.",
    loveUpright:
      "Một bước ngoặt trưởng thành vô cùng ý nghĩa đang diễn ra trong đời sống tình cảm của bạn. Những hiểu lầm sâu xa từ quá khứ có cơ hội được hóa giải bằng lòng bao dung chân thành, giúp niềm tin hồi sinh mạnh mẽ hơn trước. Với nhiều cặp đôi, đây cũng là khoảnh khắc đưa ra quyết định cam kết mang tính nâng tầm cho tương lai chung.",
    loveReversed:
      "Đừng mãi phán xét bản thân hay soi chiếu đối phương qua lăng kính khắt khe của những sai sót đã qua. Khi trái tim vẫn còn giữ chặt sự dè chừng, niềm vui hiện tại rất khó có thể nở hoa trọn vẹn. Lòng vị tha và sự thành thật lắng nghe sẽ mở khóa cánh cửa chữa lành đích thực cho cả hai.",
    careerUpright:
      "Thời điểm tuyệt đẹp để tìm thấy đúng thiên hướng sự nghiệp hoặc đón nhận kỳ đánh giá, thăng tiến xứng đáng sau chặng đường dài cống hiến âm thầm. Tiếng gọi của mục đích sống rõ ràng hơn bao giờ hết, thôi thúc bạn bước vào vai trò có sức ảnh hưởng lớn hơn. Hãy mạnh dạn nhận lấy trọng trách mới với niềm tin vững vàng.",
    careerReversed:
      "Sự chần chừ tự ti trước một quyết định nghề nghiệp quan trọng có thể khiến bạn lỡ nhịp với cơ hội hiếm có. Đừng để một thất bại cũ làm lu mờ toàn bộ kinh nghiệm và năng lực quý giá bạn đã dày công tích lũy. Hãy nhìn nhận khách quan thế mạnh của bản thân và dám bước lên phía trước.",
    cosmicAdvice:
      "Quá khứ không tồn tại để định nghĩa giới hạn hay trói buộc đôi cánh của bạn. Nó chỉ là bệ phóng đầy bài học quý giá giúp bạn vươn dậy rực rỡ và tỉnh thức hơn vào ngay giây phút này.",
    accentColor: "#E879F9",
    symbolType: "awakening-horn",
  },
  {
    id: 21,
    numeral: "XXI",
    nameEn: "The World",
    nameVi: "Thế Giới",
    archetype: "Vòng Tròn Viên Mãn",
    element: "Tinh Không",
    rulingPlanet: "Sao Thổ",
    keywords: ["Hoàn thành", "Viên mãn", "Hội nhập", "Tự do trọn vẹn"],
    uprightSummary:
      "Vòng nguyệt quế vinh quang khép lại một hành trình lớn trong sự trọn vẹn, hài hòa và niềm tự hào sâu sắc. Mọi mảnh ghép kinh nghiệm, thử thách và nỗ lực bấy lâu nay đều đã khớp vào đúng vị trí hoàn hảo của chúng. Bạn đang đứng trên ngưỡng cửa mở ra một chân trời rộng lớn hơn với tâm thế trưởng thành, tự do và tràn đầy biết ơn.",
    reversedSummary:
      "Bạn đã đi được phần lớn chặng đường nhưng vẫn còn một vài chi tiết cuối cùng cần được hoàn tất chu đáo để khép lại chu kỳ một cách trọn vẹn. Đừng vội nản lòng hay bỏ dở ngay trước vạch đích khi thành quả chỉ còn cách một bước nhỏ nữa thôi. Hoàn thành dứt điểm những việc còn dang dở sẽ mang lại cảm giác nhẹ nhõm và sẵn sàng cho chương mới.",
    loveUpright:
      "Cảm giác đồng điệu sâu xa, viên mãn và trọn vẹn đang lan tỏa trong đời sống tình yêu của bạn. Các cặp đôi đã cùng nhau đi qua đủ thử thách để sẵn sàng bước sang cột mốc gắn kết lớn hơn trong sự an tâm tuyệt đối. Với người độc thân, bạn cảm thấy đủ đầy hạnh phúc từ chính bên trong, tạo nên sức hút tự nhiên rất lành mạnh.",
    loveReversed:
      "Cần khép lại trọn vẹn một nút thắt cũ hoặc hoàn thiện lời hứa còn dang dở để đời sống tình cảm bước vào trang mới hanh thông hơn. Đôi khi một cuộc trò chuyện rõ ràng sẽ giúp bạn đặt dấu chấm đẹp cho những băn khoăn kéo dài. Đừng mang hành lý chưa gói ghém của chương cũ bước sang hành trình mới.",
    careerUpright:
      "Bạn sắp hoàn thành xuất sắc một dự án trọng điểm, chạm tới cột mốc đáng mơ ước hoặc mở rộng mạnh mẽ kết nối ra thị trường quốc tế. Mọi kỹ năng và tâm huyết bạn đầu tư suốt thời gian qua đều kết tinh thành thành quả trọn vẹn, bền vững. Hãy dành thời gian ăn mừng xứng đáng trước khi mở ra hành trình chinh phục tiếp theo.",
    careerReversed:
      "Hãy kiên nhẫn rà soát lại các khâu nghiệm thu, bàn giao và chi tiết cuối cùng để đảm bảo chất lượng đạt chuẩn cao nhất. Đừng quá nóng vội nhảy sang mục tiêu mới khi công việc hiện tại chưa thật sự khép vòng gọn gàng. Chỉ cần thêm một chút tỉ mỉ ở chặng nước rút, thành công của bạn sẽ hoàn mỹ hơn nhiều.",
    cosmicAdvice:
      "Khi bạn ôm trọn cả ánh sáng rực rỡ lẫn những bài học thử thách đã qua bằng lòng biết ơn sâu sắc, bạn đã thực sự làm chủ hành trình của mình. Cả vũ trụ đang rộng mở vòng tay chào đón chu kỳ mới tươi sáng hơn phía trước.",
    accentColor: "#E8C574",
    symbolType: "cosmic-wreath",
  },
];

const SPREAD_POSITIONS: {
  position: "past" | "present" | "future";
  positionTitle: string;
  positionSubtitle: string;
}[] = [
  {
    position: "past",
    positionTitle: "Quá Khứ",
    positionSubtitle: "Nền tảng & Dấu ấn đã qua",
  },
  {
    position: "present",
    positionTitle: "Hiện Tại",
    positionSubtitle: "Năng lượng & Bài học lúc này",
  },
  {
    position: "future",
    positionTitle: "Tương Lai",
    positionSubtitle: "Xu hướng & Thông điệp phía trước",
  },
];

export function drawThreeTarotCards(): DrawnTarotCard[] {
  const deck = [...MAJOR_ARCANA];
  // Fisher-Yates unbiased shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = deck[i];
    deck[i] = deck[j];
    deck[j] = temp;
  }

  return SPREAD_POSITIONS.map((slot, idx) => ({
    card: deck[idx],
    position: slot.position,
    positionTitle: slot.positionTitle,
    positionSubtitle: slot.positionSubtitle,
    isReversed: Math.random() < 0.28,
  }));
}
