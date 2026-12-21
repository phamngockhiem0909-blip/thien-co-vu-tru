import {
  Solar,
  Lunar,
  LunarMonth,
  SolarUtil,
  type LunarTime,
} from "lunar-javascript";

// ============================================================================
// Core Exported Types
// ============================================================================

export type ElementType = "Kim" | "Mộc" | "Thủy" | "Hỏa" | "Thổ";
export type WesternElement = "Lửa" | "Đất" | "Khí" | "Nước";
export type ZodiacModality = "Thống Lĩnh" | "Kiên Định" | "Linh Hoạt";

export interface AuspiciousHour {
  zhi: string;
  timeRange: string;
  ganZhi: string;
  tianShen: string;
  isHoangDao: boolean;
  luck: "Cát" | "Hung";
}

export interface DayStatusSummary {
  solarDateStr: string;
  solarWeekday: string;
  lunarDateStr: string;
  lunarDay: number;
  lunarMonth: number;
  lunarYear: number;
  isLeapMonth: boolean;
  yearGanZhi: string;
  monthGanZhi: string;
  dayGanZhi: string;
  zodiacAnimal: string;
  naYin: string;
  naYinElement: ElementType;
  dayTianShen: string;
  isHoangDao: boolean;
  hoangDaoHours: AuspiciousHour[];
}

export interface DayCalendarInfo {
  solarYear: number;
  solarMonth: number;
  solarDay: number;
  weekday: string;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  lunarMonthLabel: string;
  lunarDayLabel: string;
  isLeapMonth: boolean;
  yearGanZhi: string;
  monthGanZhi: string;
  dayGanZhi: string;
  dayNaYin: string;
  dayElement: ElementType;
  jieQi: string;
  currentJieQi: string;
  nextJieQi: { name: string; dateStr: string };
  tianShen: string;
  isHoangDao: boolean;
  dayType: "Hoàng Đạo" | "Hắc Đạo";
  hours: AuspiciousHour[];
  hoangDaoHours: AuspiciousHour[];
  shouldDo: string[];
  shouldAvoid: string[];
  goodForTags: string[];
}

export interface ZodiacSignInfo {
  id: string;
  index: number;
  nameVi: string;
  nameEn: string;
  symbol: string;
  dateRange: string;
  element: WesternElement;
  modality: ZodiacModality;
  rulingPlanet: string;
  degreeStart: number;
  traits: string[];
  strengths: string[];
  challenges: string[];
  personalityReading: string;
  careerReading: string;
  loveReading: string;
  colorHex: string;
}

export interface NatalChartResult {
  sunSign: ZodiacSignInfo;
  risingSign: ZodiacSignInfo;
  moonSignApprox: ZodiacSignInfo;
  sunDegree: number;
  risingDegree: number;
  moonDegree: number;
  elementBalance: Record<WesternElement, number>;
  dominantElement: WesternElement;
  houses: { house: number; sign: ZodiacSignInfo; label: string; theme: string }[];
  overview: string;
  personalityReading: string;
  careerReading: string;
  loveReading: string;
  birthLocation: string;
  birthDateStr: string;
  birthTimeStr: string;
}

export interface DestinyProfile {
  fullName: string;
  gender: "nam" | "nu";
  solarDateStr: string;
  lunarDateStr: string;
  solarAge: number;
  lunarAge: number;
  yearGanZhi: string;
  monthGanZhi: string;
  dayGanZhi: string;
  hourGanZhi: string;
  zodiacAnimal: string;
  zodiacBranch: string;
  naYin: string;
  naYinMeaning: string;
  element: ElementType;
  cungMenh: string;
  favorableColors: { name: string; hex: string }[];
  neutralColors: { name: string; hex: string }[];
  unfavorableColors: { name: string; hex: string }[];
  luckyNumbers: number[];
  luckyDirections: string[];
  personalitySummary: string;
  destinyAdvice: string;
}

export interface CompatibilityAnalysis {
  partnerProfile: DestinyProfile;
  totalScore: number;
  ratingLabel: string;
  tamHopStatus: { matched: boolean; label: string; score: number; detail: string };
  nhiHopStatus: { matched: boolean; label: string; score: number; detail: string };
  tuHanhXungStatus: { matched: boolean; label: string; score: number; detail: string };
  nguHanhStatus: {
    relation: "Tương Sinh" | "Bình Hòa" | "Tương Khắc";
    score: number;
    detail: string;
  };
  thienCanStatus: { label: string; score: number; detail: string };
  overallAdvice: string;
}

export interface CareerLoveResult {
  profile: DestinyProfile;
  careerOrientation: {
    idealFields: string[];
    strengths: string[];
    watchOuts: string[];
    goldenAdvice: string;
    elementRole: string;
  };
  loveOrientation: {
    loveStyle: string;
    idealPartnerTraits: string[];
    relationshipAdvice: string;
    romanticEnergy: string;
  };
  compatibility?: CompatibilityAnalysis;
}

export interface VietnameseHoliday {
  id: string;
  name: string;
  type: "Âm lịch" | "Dương lịch";
  dateLabel: string;
  solarYear: number;
  solarMonth: number;
  solarDay: number;
  solarDateStr: string;
  lunarDateStr: string;
  daysRemaining: number;
  isToday: boolean;
  category: "Đại lễ" | "Truyền thống" | "Văn hóa" | "Quốc lễ";
  significance: string;
  rituals: string[];
}

// ============================================================================
// 100% Vietnamese Localization Dictionaries
// ============================================================================

const CJK_REGEX = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;

const WEEKDAYS_VI = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
] as const;

const GAN_MAP: Record<string, string> = {
  "甲": "Giáp",
  "乙": "Ất",
  "丙": "Bính",
  "丁": "Đinh",
  "戊": "Mậu",
  "己": "Kỷ",
  "庚": "Canh",
  "辛": "Tân",
  "壬": "Nhâm",
  "癸": "Quý",
};

const ZHI_MAP: Record<string, string> = {
  "子": "Tý",
  "丑": "Sửu",
  "寅": "Dần",
  "卯": "Mão",
  "辰": "Thìn",
  "巳": "Tỵ",
  "午": "Ngọ",
  "未": "Mùi",
  "申": "Thân",
  "酉": "Dậu",
  "戌": "Tuất",
  "亥": "Hợi",
};

// Authentic Vietnamese 12 Con Giáp (Mão = Mèo)
const ZODIAC_BY_ZHI_VI: Record<string, string> = {
  Tý: "Chuột",
  Sửu: "Trâu",
  Dần: "Hổ",
  Mão: "Mèo",
  Thìn: "Rồng",
  Tỵ: "Rắn",
  Ngọ: "Ngựa",
  Mùi: "Dê",
  Thân: "Khỉ",
  Dậu: "Gà",
  Tuất: "Chó",
  Hợi: "Lợn",
};

export const VIETNAMESE_HOURS: {
  label: string;
  zhi: string;
  hourValue: number;
  range: string;
}[] = [
  { label: "Giờ Tý (23:00 - 01:00)", zhi: "Tý", hourValue: 0, range: "23:00 - 01:00" },
  { label: "Giờ Sửu (01:00 - 03:00)", zhi: "Sửu", hourValue: 2, range: "01:00 - 03:00" },
  { label: "Giờ Dần (03:00 - 05:00)", zhi: "Dần", hourValue: 4, range: "03:00 - 05:00" },
  { label: "Giờ Mão (05:00 - 07:00)", zhi: "Mão", hourValue: 6, range: "05:00 - 07:00" },
  { label: "Giờ Thìn (07:00 - 09:00)", zhi: "Thìn", hourValue: 8, range: "07:00 - 09:00" },
  { label: "Giờ Tỵ (09:00 - 11:00)", zhi: "Tỵ", hourValue: 10, range: "09:00 - 11:00" },
  { label: "Giờ Ngọ (11:00 - 13:00)", zhi: "Ngọ", hourValue: 12, range: "11:00 - 13:00" },
  { label: "Giờ Mùi (13:00 - 15:00)", zhi: "Mùi", hourValue: 14, range: "13:00 - 15:00" },
  { label: "Giờ Thân (15:00 - 17:00)", zhi: "Thân", hourValue: 16, range: "15:00 - 17:00" },
  { label: "Giờ Dậu (17:00 - 19:00)", zhi: "Dậu", hourValue: 18, range: "17:00 - 19:00" },
  { label: "Giờ Tuất (19:00 - 21:00)", zhi: "Tuất", hourValue: 20, range: "19:00 - 21:00" },
  { label: "Giờ Hợi (21:00 - 23:00)", zhi: "Hợi", hourValue: 22, range: "21:00 - 23:00" },
];

const HOUR_RANGE_BY_ZHI: Record<string, string> = Object.fromEntries(
  VIETNAMESE_HOURS.map((h) => [h.zhi, h.range])
);

const TIAN_SHEN_MAP: Record<string, string> = {
  "青龙": "Thanh Long",
  "明堂": "Minh Đường",
  "天刑": "Thiên Hình",
  "朱雀": "Chu Tước",
  "金匮": "Kim Quỹ",
  "天德": "Bảo Quang (Thiên Đức)",
  "白虎": "Bạch Hổ",
  "玉堂": "Ngọc Đường",
  "天牢": "Thiên Lao",
  "玄武": "Huyền Vũ",
  "司命": "Tư Mệnh",
  "勾陈": "Câu Trận",
};

const JIE_QI_MAP: Record<string, string> = {
  "小寒": "Tiểu Hàn",
  "大寒": "Đại Hàn",
  "立春": "Lập Xuân",
  "雨水": "Vũ Thủy",
  "惊蛰": "Kinh Trập",
  "春分": "Xuân Phân",
  "清明": "Thanh Minh",
  "谷雨": "Cốc Vũ",
  "立夏": "Lập Hạ",
  "小满": "Tiểu Mãn",
  "芒种": "Mang Chủng",
  "夏至": "Hạ Chí",
  "小暑": "Tiểu Thử",
  "大暑": "Đại Thử",
  "立秋": "Lập Thu",
  "处暑": "Xử Thử",
  "白露": "Bạch Lộ",
  "秋分": "Thu Phân",
  "寒露": "Hàn Lộ",
  "霜降": "Sương Giáng",
  "立冬": "Lập Đông",
  "小雪": "Tiểu Tuyết",
  "大雪": "Đại Tuyết",
  "冬至": "Đông Chí",
  // Uppercase key fallbacks used internally by lunar-javascript
  XIAO_HAN: "Tiểu Hàn",
  DA_HAN: "Đại Hàn",
  LI_CHUN: "Lập Xuân",
  YU_SHUI: "Vũ Thủy",
  JING_ZHE: "Kinh Trập",
  CHUN_FEN: "Xuân Phân",
  QING_MING: "Thanh Minh",
  GU_YU: "Cốc Vũ",
  LI_XIA: "Lập Hạ",
  XIAO_MAN: "Tiểu Mãn",
  MANG_ZHONG: "Mang Chủng",
  XIA_ZHI: "Hạ Chí",
  XIAO_SHU: "Tiểu Thử",
  DA_SHU: "Đại Thử",
  LI_QIU: "Lập Thu",
  CHU_SHU: "Xử Thử",
  BAI_LU: "Bạch Lộ",
  QIU_FEN: "Thu Phân",
  HAN_LU: "Hàn Lộ",
  SHUANG_JIANG: "Sương Giáng",
  LI_DONG: "Lập Đông",
  XIAO_XUE: "Tiểu Tuyết",
  DA_XUE: "Đại Tuyết",
  DONG_ZHI: "Đông Chí",
};

interface NaYinEntry {
  nameVi: string;
  element: ElementType;
  meaning: string;
}

const NA_YIN_MAP: Record<string, NaYinEntry> = {
  "海中金": {
    nameVi: "Hải Trung Kim",
    element: "Kim",
    meaning:
      "Vàng quý ẩn sâu dưới lòng đại dương — mang khí chất trầm tĩnh, sâu sắc và nội lực bền bỉ. Càng trải qua thử thách và rèn luyện, giá trị thực sự của bạn càng tỏa sáng lặng lẽ mà đầy uy nghi.",
  },
  "炉中火": {
    nameVi: "Lư Trung Hỏa",
    element: "Hỏa",
    meaning:
      "Ngọn lửa rực cháy trong lò rèn luyện — biểu trưng cho nhiệt huyết sôi nổi, ý chí mạnh mẽ và sức sáng tạo không ngừng. Bạn truyền hơi ấm cùng động lực cho mọi người quanh mình khi tìm đúng lý tưởng.",
  },
  "大林木": {
    nameVi: "Đại Lâm Mộc",
    element: "Mộc",
    meaning:
      "Cây cổ thụ giữa rừng đại ngàn — mang tầm vóc che chở, nhân hậu và giàu khát vọng vươn cao. Bạn mạnh mẽ nhất khi gắn kết cùng tập thể, tạo nên bóng mát và giá trị bền vững cho cộng đồng.",
  },
  "路旁土": {
    nameVi: "Lộ Bàng Thổ",
    element: "Thổ",
    meaning:
      "Đất bồi ven con đường lớn — tượng trưng cho sự vững chãi, bao dung và tinh thần cầu thị. Con đường thành công của bạn được xây bằng từng bước đi chắc chắn, càng trưởng thành càng rộng mở nhân duyên.",
  },
  "剑锋金": {
    nameVi: "Kiếm Phong Kim",
    element: "Kim",
    meaning:
      "Thép quý đầu mũi bảo kiếm — kết tinh từ tôi luyện sắc bén, quyết đoán và bản lĩnh phi thường. Bạn sở hữu tư duy nhạy bén, dám đối diện khó khăn và luôn giữ khí phách chính trực.",
  },
  "山头火": {
    nameVi: "Sơn Đầu Hỏa",
    element: "Hỏa",
    meaning:
      "Ánh lửa rực sáng trên đỉnh non cao — mang khát vọng tiên phong, khí chất phóng khoáng và tầm nhìn rộng mở. Bạn tỏa sáng rực rỡ nhất khi được tự do dẫn dắt và khơi nguồn cảm hứng.",
  },
  "涧下水": {
    nameVi: "Giản Hạ Thủy",
    element: "Thủy",
    meaning:
      "Dòng nước tinh khiết chảy sâu trong khe núi — biểu trưng cho trí tuệ tinh tế, tâm hồn trong sáng và sự điềm đạm hiếm có. Bạn ít phô trương nhưng sở hữu chiều sâu cảm nhận và sức bền đáng nể.",
  },
  "城头土": {
    nameVi: "Thành Đầu Thổ",
    element: "Thổ",
    meaning:
      "Đất đắp nên tường thành kiên cố — đại diện cho nguyên tắc vững vàng, lòng trung tín và vai trò điểm tựa đáng tin cậy. Bạn luôn bảo vệ gia đình, giá trị cốt lõi và xây dựng thành quả bền lâu.",
  },
  "白蜡金": {
    nameVi: "Bạch Lạp Kim",
    element: "Kim",
    meaning:
      "Vàng tinh khiết trong ánh nến trắng — mang vẻ đẹp thanh cao, nhạy cảm nghệ thuật và tâm hồn cầu toàn. Khi được mài giũa đúng môi trường, tài năng của bạn phát sáng thanh nhã và bền bỉ.",
  },
  "杨柳木": {
    nameVi: "Dương Liễu Mộc",
    element: "Mộc",
    meaning:
      "Nhành dương liễu mềm mại đón gió — tượng trưng cho sự uyển chuyển, duyên dáng và khả năng thích nghi tuyệt vời. Bề ngoài dịu dàng nhưng bên trong ẩn chứa sức sống dẻo dai khó gì khuất phục.",
  },
  "泉中水": {
    nameVi: "Tuyền Trung Thủy",
    element: "Thủy",
    meaning:
      "Mạch suối ngầm trong lành giữa lòng đất — mang tư duy sáng suốt, tâm hồn thuần hậu và nguồn cảm hứng dạt dào. Bạn như dòng nước mát nuôi dưỡng sự bình yên và trí tuệ cho những ai đồng hành.",
  },
  "屋上土": {
    nameVi: "Ốc Thượng Thổ",
    element: "Thổ",
    meaning:
      "Ngói đất nung che chở mái nhà — biểu trưng cho sự chín chắn, tinh thần trách nhiệm và tài năng tổ chức. Bạn đề cao sự ổn định, giữ chữ tín và luôn mang lại cảm giác an tâm cho người thân.",
  },
  "霹雳火": {
    nameVi: "Tích Lịch Hỏa",
    element: "Hỏa",
    meaning:
      "Ngọn lửa sấm sét rạch ngang trời cao — chứa đựng năng lượng đột phá, tốc độ tư duy sắc sảo và cá tính mạnh mẽ. Bạn sinh ra để phá vỡ giới hạn cũ và tạo nên dấu ấn rực rỡ trong khoảnh khắc quyết định.",
  },
  "松柏木": {
    nameVi: "Tùng Bách Mộc",
    element: "Mộc",
    meaning:
      "Gỗ tùng bách xanh tươi giữa tuyết sương — biểu tượng của khí tiết kiên trung, lòng tự trọng và nghị lực vượt thời gian. Càng trước nghịch cảnh, bản lĩnh vững vàng của bạn càng tỏa sáng.",
  },
  "长流水": {
    nameVi: "Trường Lưu Thủy",
    element: "Thủy",
    meaning:
      "Dòng sông lớn chảy mãi không ngừng ra biển cả — đại diện cho tầm nhìn xa rộng, tinh thần học hỏi suốt đời và khả năng kết nối mạnh mẽ. Sự kiên trì đều đặn sẽ đưa bạn đến những chân trời lớn.",
  },
  "沙中金": {
    nameVi: "Sa Trung Kim",
    element: "Kim",
    meaning:
      "Hạt vàng quý ẩn mình giữa bãi cát mịn — mang nét khiêm nhường, sâu sắc và giá trị bền vững theo năm tháng. Chỉ cần kiên nhẫn đãi cát tìm vàng, tài hoa của bạn sẽ được tỏa rạng xứng tầm.",
  },
  "山下火": {
    nameVi: "Sơn Hạ Hỏa",
    element: "Hỏa",
    meaning:
      "Ánh lửa hoàng hôn ấm áp dưới chân núi — ẩn chứa nội lực trầm ấm, trí tuệ sâu lắng và sự nhạy cảm tinh tế. Bạn không ồn ào phô trương nhưng có khả năng lan tỏa nguồn cảm hứng sâu bền.",
  },
  "平地木": {
    nameVi: "Bình Địa Mộc",
    element: "Mộc",
    meaning:
      "Cây xanh vươn mình trên đồng bằng màu mỡ — mang khí chất ôn hòa, rộng lượng và giàu sức sáng tạo thực tế. Bạn biết cách nuôi dưỡng các mối quan hệ hài hòa để xây nên sự nghiệp vững vàng.",
  },
  "壁上土": {
    nameVi: "Bích Thượng Thổ",
    element: "Thổ",
    meaning:
      "Lớp đất vững chãi bảo vệ vách tường — tượng trưng cho sự chuẩn mực, cẩn trọng và lòng tận tâm. Bạn là chỗ dựa tinh thần đáng tin cậy, luôn giữ nếp sống chỉn chu và giàu nghĩa tình.",
  },
  "金箔金": {
    nameVi: "Kim Bạch Kim",
    element: "Kim",
    meaning:
      "Vàng lá dát tinh xảo rực rỡ — biểu trưng cho gu thẩm mỹ tinh tế, phong thái sang trọng và khát khao hoàn mỹ. Bạn có năng lực làm đẹp cho đời và tạo nên dấu ấn khác biệt bằng sự chỉn chu.",
  },
  "覆灯火": {
    nameVi: "Phúc Đăng Hỏa",
    element: "Hỏa",
    meaning:
      "Ngọn đèn dầu ấm áp soi sáng đêm thâu — đại diện cho trí tuệ minh triết, lòng nhân ái và tinh thần phụng sự thầm lặng. Ánh sáng của bạn không chói gắt nhưng đủ sưởi ấm và dẫn lối cho nhiều người.",
  },
  "天河水": {
    nameVi: "Thiên Hà Thủy",
    element: "Thủy",
    meaning:
      "Nước mưa thanh khiết từ dải Ngân Hà — mang tâm hồn rộng mở, giàu lý tưởng và khả năng sáng tạo bay bổng. Bạn mang lại luồng sinh khí mới mẻ, tưới mát những nơi mình đi qua bằng lòng hào hiệp.",
  },
  "大驿土": {
    nameVi: "Đại Trạch Thổ",
    element: "Thổ",
    meaning:
      "Đất nền con đường thiên lý rộng lớn — biểu trưng cho tầm vóc bao dung, bản lĩnh chịu áp lực tốt và tinh thần khoáng đạt. Bạn có thiên hướng kết nối giao thương và xây dựng nền tảng lâu dài.",
  },
  "钗钏金": {
    nameVi: "Thoa Xuyến Kim",
    element: "Kim",
    meaning:
      "Vàng bạc chế tác thành trâm cài vòng xuyến — mang vẻ đẹp quý phái, tinh anh và sự khéo léo trong giao tiếp. Bạn nhạy bén với cái đẹp, trọng tình cảm và tỏa sáng bằng sự tinh tế tự nhiên.",
  },
  "桑柘木": {
    nameVi: "Tang Đố Mộc",
    element: "Mộc",
    meaning:
      "Gỗ cây dâu tằm nuôi tơ dệt lụa — tượng trưng cho sự cần mẫn, hy sinh cao đẹp và tài năng bền bỉ tạo nên giá trị thực. Bạn âm thầm gieo hạt thiện lành và gặt hái thành quả vững bền về hậu vận.",
  },
  "大溪水": {
    nameVi: "Đại Khê Thủy",
    element: "Thủy",
    meaning:
      "Dòng suối lớn đổ mạnh qua ghềnh thác — giàu khát vọng tự do, năng lượng hành động nhanh nhạy và trí tuệ linh hoạt. Bạn thích khám phá cái mới và sở hữu sức bật mạnh mẽ sau mỗi thử thách.",
  },
  "沙中土": {
    nameVi: "Sa Trung Thổ",
    element: "Thổ",
    meaning:
      "Đất cát phù sa bồi đắp bên sông — kết hợp giữa sự mềm dẻo thích nghi và nền tảng vững bền. Bạn linh hoạt trong ứng xử, giàu lòng vị tha và luôn biết cách tìm ra điểm cân bằng hài hòa.",
  },
  "天上火": {
    nameVi: "Thiên Thượng Hỏa",
    element: "Hỏa",
    meaning:
      "Ánh thái dương rực sáng trên bầu trời cao — biểu trưng cho tâm hồn quang minh chính đại, lòng nhiệt thành và sức ảnh hưởng rộng lớn. Sự chân thành, hào sảng giúp bạn dễ dàng quy tụ nhân tâm.",
  },
  "石榴木": {
    nameVi: "Thạch Lựu Mộc",
    element: "Mộc",
    meaning:
      "Cây thạch lựu nở hoa đỏ thắm trên vách đá — đại diện cho ý chí kiên cường, sức sống mãnh liệt và tinh thần không ngại gian khó. Càng trưởng thành qua thử thách, thành quả của bạn càng viên mãn.",
  },
  "大海水": {
    nameVi: "Đại Hải Thủy",
    element: "Thủy",
    meaning:
      "Nước đại dương bao la không bờ bến — mang khí chất phóng khoáng, trí tuệ sâu rộng và trái tim bao dung lớn lao. Bạn có tầm nhìn vượt khỏi khuôn khổ nhỏ bé và tiềm năng làm nên sự nghiệp rộng lớn.",
  },
};

// Complete mapping of ALL 142 terms in LunarUtil.YI_JI
const YI_JI_MAP: Record<string, string> = {
  "祭祀": "Cúng tế",
  "祈福": "Cầu phúc",
  "求嗣": "Cầu tự",
  "开光": "Khai quang",
  "塑绘": "Tạc tượng, vẽ tranh thờ",
  "齐醮": "Lập đàn cầu an",
  "斋醮": "Lễ trai đàn cầu siêu",
  "沐浴": "Tắm gội thanh tẩy",
  "酬神": "Tạ lễ thần linh",
  "造庙": "Xây dựng đền miếu",
  "祀灶": "Cúng ông Táo",
  "焚香": "Dâng hương lễ bái",
  "谢土": "Lễ tạ thổ công",
  "出火": "Chuyển bát hương",
  "雕刻": "Điêu khắc, chạm trổ",
  "嫁娶": "Cưới hỏi",
  "订婚": "Đính hôn",
  "纳采": "Ăn hỏi",
  "问名": "Dạm ngõ",
  "纳婿": "Nhận rể",
  "归宁": "Lại mặt sau cưới",
  "安床": "An sàng, kê giường",
  "合帐": "May màn cưới",
  "冠笄": "Lễ trưởng thành",
  "订盟": "Đính ước, giao kết",
  "进人口": "Nhận thêm nhân sự",
  "裁衣": "May mặc trang phục",
  "挽面": "Chăm sóc dung nhan",
  "开容": "Trang điểm, làm đẹp",
  "修坟": "Tu sửa mộ phần",
  "启钻": "Cải táng",
  "破土": "Phá thổ",
  "安葬": "An táng",
  "立碑": "Dựng bia mộ",
  "成服": "Lễ phát tang",
  "除服": "Lễ xả tang",
  "开生坟": "Xây sinh phần",
  "合寿木": "Đóng quan tài",
  "入殓": "Nhập liệm",
  "移柩": "Di quan",
  "普渡": "Cúng thí thực, cầu siêu",
  "入宅": "Nhập trạch",
  "安香": "An vị bát hương",
  "安门": "Lắp đặt cửa chính",
  "修造": "Sửa chữa nhà cửa",
  "起基": "Khởi công đào móng",
  "动土": "Động thổ",
  "上梁": "Cất nóc, thượng lương",
  "竖柱": "Dựng cột nhà",
  "开井开池": "Đào giếng, đào ao",
  "作陂放水": "Đắp đập, khơi thông nguồn nước",
  "拆卸": "Tháo dỡ công trình",
  "破屋": "Phá dỡ nhà cũ",
  "坏垣": "Phá bỏ tường cũ",
  "补垣": "Tu bổ tường rào",
  "伐木做梁": "Đốn gỗ làm kèo cột",
  "作灶": "Đặt bếp, sửa bếp",
  "解除": "Giải trừ vận xấu, dọn uế",
  "开柱眼": "Đục lỗ mộng cột nhà",
  "穿屏扇架": "Lắp đặt vách ngăn, bình phong",
  "盖屋合脊": "Lợp mái, hoàn thiện nóc nhà",
  "开厕": "Xây sửa nhà vệ sinh",
  "造仓": "Xây dựng kho bãi",
  "塞穴": "Lấp hang hốc, bịt khe hở",
  "平治道涂": "San lấp, sửa sang đường sá",
  "造桥": "Xây dựng cầu cống",
  "作厕": "Tu sửa công trình phụ",
  "筑堤": "Đắp đê, gia cố bờ kè",
  "开池": "Đào ao hồ",
  "伐木": "Đốn hạ gỗ",
  "开渠": "Đào kênh mương",
  "掘井": "Đào giếng nước",
  "扫舍": "Dọn dẹp nhà cửa",
  "放水": "Dẫn nước, khơi mương",
  "造屋": "Xây dựng nhà ở",
  "合脊": "Hợp nóc nhà",
  "造畜稠": "Làm chuồng trại chăn nuôi",
  "修门": "Sửa chữa cổng cửa",
  "定磉": "Đặt đá tảng chân cột",
  "作梁": "Làm xà ngang, kèo nhà",
  "修饰垣墙": "Sơn sửa, trang trí tường nhà",
  "架马": "Lắp đặt giàn giáo",
  "开市": "Khai trương",
  "挂匾": "Treo bảng hiệu",
  "纳财": "Thu tài lộc",
  "求财": "Cầu tài, kinh doanh",
  "开仓": "Xuất nhập kho hàng",
  "买车": "Mua xe cộ",
  "置产": "Mua sắm tài sản",
  "雇佣": "Tuyển dụng nhân sự",
  "出货财": "Xuất hàng, giao thương",
  "安机械": "Lắp đặt máy móc",
  "造车器": "Chế tạo phương tiện",
  "经络": "Dệt vải, sản xuất thủ công",
  "酝酿": "Ủ men, chế biến thực phẩm",
  "作染": "Nhuộm vải, pha màu",
  "鼓铸": "Đúc kim loại, rèn đúc",
  "造船": "Đóng tàu thuyền",
  "割蜜": "Thu hoạch mật ong",
  "栽种": "Trồng cây",
  "取渔": "Đánh bắt thủy sản",
  "结网": "Đan lưới, chuẩn bị ngư cụ",
  "牧养": "Chăn nuôi gia súc",
  "安碓磑": "Lắp đặt máy xay, cối xay",
  "习艺": "Học nghề, rèn kỹ năng",
  "入学": "Nhập học, khai giảng",
  "理发": "Cắt tóc",
  "探病": "Thăm hỏi người bệnh",
  "见贵": "Gặp gỡ quý nhân, đối tác",
  "乘船": "Đi tàu thuyền",
  "渡水": "Qua sông, đi đường thủy",
  "针灸": "Châm cứu, trị liệu",
  "出行": "Xuất hành",
  "移徙": "Chuyển nhà",
  "分居": "Tách hộ, ra ở riêng",
  "剃头": "Cạo tóc, xuống tóc",
  "整手足甲": "Cắt tỉa móng tay chân",
  "纳畜": "Mua thêm vật nuôi",
  "捕捉": "Săn bắt, thu gom",
  "畋猎": "Săn bắn",
  "教牛马": "Huấn luyện gia súc",
  "会亲友": "Gặp gỡ thân hữu",
  "赴任": "Nhậm chức, nhận việc mới",
  "求医": "Khám chữa bệnh",
  "治病": "Chữa bệnh",
  "词讼": "Kiện tụng",
  "起基动土": "Khởi công động thổ",
  "破屋坏垣": "Phá dỡ nhà cửa, tường vách",
  "盖屋": "Lợp mái, dựng nhà",
  "造仓库": "Xây dựng nhà kho",
  "立券交易": "Ký kết hợp đồng, giao dịch",
  "交易": "Giao dịch",
  "立券": "Ký kết hợp đồng",
  "安机": "Lắp đặt thiết bị",
  "会友": "Hội ngộ bạn bè",
  "求医疗病": "Khám và chữa bệnh",
  "诸事不宜": "Tránh làm việc lớn",
  "馀事勿取": "Hạn chế việc đại sự",
  "行丧": "Cử hành tang lễ",
  "断蚁": "Diệt trừ côn trùng",
  "归岫": "Hồi hương, trở về quê",
  "无": "",
};

const GOOD_FOR_TAG_MAP: Record<string, string> = {
  "开市": "Khai trương",
  "嫁娶": "Cưới hỏi",
  "出行": "Xuất hành",
  "动土": "Động thổ",
  "起基动土": "Động thổ",
  "入宅": "Nhập trạch",
  "移徙": "Chuyển nhà",
  "立券": "Ký kết",
  "立券交易": "Ký kết",
  "交易": "Giao dịch",
  "纳财": "Thu tài lộc",
  "祈福": "Cầu phúc",
  "祭祀": "Cúng tế",
  "修造": "Sửa chữa",
  "安床": "An sàng",
  "订盟": "Đính hôn",
  "订婚": "Đính hôn",
  "纳采": "Ăn hỏi",
  "会亲友": "Gặp gỡ thân hữu",
  "求医": "Khám chữa bệnh",
  "栽种": "Trồng cây",
  "入学": "Nhập học",
};

// ============================================================================
// Translation & Formatting Helpers (Zero-CJK Guarantee)
// ============================================================================

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatDateDMY(day: number, month: number, year: number): string {
  return `${pad2(day)}/${pad2(month)}/${year}`;
}

function stripAnyCjk(text: string, fallback = ""): string {
  if (!text) return fallback;
  if (!CJK_REGEX.test(text)) return text;
  const cleaned = text.replace(new RegExp(CJK_REGEX.source, "g"), "").trim();
  return cleaned || fallback;
}

function translateZhi(zhi: string): string {
  return ZHI_MAP[zhi] ?? stripAnyCjk(zhi, "Tý");
}

function translateGanZhi(gz: string): string {
  if (!gz) return "";
  const chars = Array.from(gz.trim());
  if (chars.length >= 2) {
    const g = GAN_MAP[chars[0]];
    const z = ZHI_MAP[chars[1]];
    if (g && z) return `${g} ${z}`;
  }
  return stripAnyCjk(gz, "");
}

function translateNaYin(rawNaYin: string): NaYinEntry {
  const found = NA_YIN_MAP[rawNaYin];
  if (found) return found;
  return {
    nameVi: "Hải Trung Kim",
    element: "Kim",
    meaning:
      "Bản mệnh mang năng lượng hài hòa, kiên định và giàu nội lực phát triển bền vững theo thời gian.",
  };
}

function translateTianShen(raw: string): string {
  return TIAN_SHEN_MAP[raw] ?? stripAnyCjk(raw, "Thanh Long");
}

function translateJieQi(raw: string): string {
  if (!raw) return "";
  return JIE_QI_MAP[raw] ?? stripAnyCjk(raw, "");
}

function translateYiJiList(items: string[], fallbackItem: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of items) {
    const mapped = YI_JI_MAP[raw];
    const clean =
      mapped !== undefined ? mapped : stripAnyCjk(raw, "");
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      result.push(clean);
    }
  }
  if (result.length === 0) {
    return [fallbackItem];
  }
  return result;
}

function extractGoodForTags(rawYi: string[]): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of rawYi) {
    const tag = GOOD_FOR_TAG_MAP[raw];
    if (tag && !seen.has(tag)) {
      seen.add(tag);
      tags.push(tag);
    }
  }
  return tags;
}

function formatLunarMonthLabel(month: number, isLeap: boolean): string {
  const base =
    month === 1
      ? "Tháng Giêng"
      : month === 12
        ? "Tháng Chạp"
        : `Tháng ${month}`;
  return isLeap ? `${base} (Nhuận)` : base;
}

function formatLunarDayLabel(day: number): string {
  if (day <= 10) return `Mùng ${day}`;
  if (day === 15) return "Rằm (15)";
  return `Ngày ${day}`;
}

function formatLunarDateStr(
  day: number,
  month: number,
  year: number,
  isLeap: boolean
): string {
  const leapSuffix = isLeap ? " (Nhuận)" : "";
  return `${pad2(day)}/${pad2(month)}${leapSuffix}/${year} ÂL`;
}

function clampSolarDate(
  year: number,
  month: number,
  day: number
): { year: number; month: number; day: number } {
  const safeYear = Math.min(2100, Math.max(1900, Math.trunc(year) || 2000));
  const safeMonth = Math.min(12, Math.max(1, Math.trunc(month) || 1));
  const maxDay = SolarUtil.getDaysOfMonth(safeYear, safeMonth);
  const safeDay = Math.min(maxDay, Math.max(1, Math.trunc(day) || 1));
  return { year: safeYear, month: safeMonth, day: safeDay };
}

function buildTwelveHours(lunar: Lunar): AuspiciousHour[] {
  // lunar.getTimes() returns 13 items (00:00-00:59 early Tý ... 23:00-23:59 late Tý).
  // Taking the first 12 items corresponds strictly to today's 12 classic 2-hour windows
  // with exact 6 Hoàng Đạo + 6 Hắc Đạo distribution for the given day.
  const rawTimes: LunarTime[] = lunar.getTimes().slice(0, 12);
  return rawTimes.map((t) => {
    const zhiVi = translateZhi(t.getZhi());
    const ganZhiVi = translateGanZhi(t.getGanZhi());
    const tianShenVi = translateTianShen(t.getTianShen());
    const isHoangDao = t.getTianShenType() === "黄道";
    return {
      zhi: zhiVi,
      timeRange: HOUR_RANGE_BY_ZHI[zhiVi] ?? `${t.getMinHm()} - ${t.getMaxHm()}`,
      ganZhi: ganZhiVi,
      tianShen: tianShenVi,
      isHoangDao,
      luck: isHoangDao ? "Cát" : "Hung",
    };
  });
}

// ============================================================================
// Calendar & Daily Almanac Functions
// ============================================================================

export function getDayDetail(
  year: number,
  month: number,
  day: number
): DayCalendarInfo {
  const safe = clampSolarDate(year, month, day);
  const solar = Solar.fromYmd(safe.year, safe.month, safe.day);
  const lunar = solar.getLunar();

  const rawLunarMonth = lunar.getMonth();
  const isLeapMonth = rawLunarMonth < 0;
  const lunarMonth = Math.abs(rawLunarMonth);
  const lunarDay = lunar.getDay();
  const lunarYear = lunar.getYear();

  const weekday = WEEKDAYS_VI[solar.getWeek()] ?? "Chủ Nhật";
  const yearGanZhi = translateGanZhi(lunar.getYearInGanZhi());
  const monthGanZhi = translateGanZhi(lunar.getMonthInGanZhi());
  const dayGanZhi = translateGanZhi(lunar.getDayInGanZhi());

  const dayNaYinInfo = translateNaYin(lunar.getDayNaYin());
  const tianShen = translateTianShen(lunar.getDayTianShen());
  const isHoangDao = lunar.getDayTianShenType() === "黄道";

  const exactJieQi = translateJieQi(lunar.getJieQi());
  const prevJq = lunar.getPrevJieQi(true);
  const nextJq = lunar.getNextJieQi(true);
  const currentJieQi = exactJieQi || translateJieQi(prevJq.getName());
  const nextJqSolar = nextJq.getSolar();
  const nextJieQi = {
    name: translateJieQi(nextJq.getName()),
    dateStr: formatDateDMY(
      nextJqSolar.getDay(),
      nextJqSolar.getMonth(),
      nextJqSolar.getYear()
    ),
  };

  const hours = buildTwelveHours(lunar);
  const hoangDaoHours = hours.filter((h) => h.isHoangDao);

  const rawYi = lunar.getDayYi();
  const rawJi = lunar.getDayJi();
  const shouldDo = translateYiJiList(rawYi, "Nghỉ ngơi, tĩnh tâm, làm việc nhẹ nhàng");
  const shouldAvoid = translateYiJiList(rawJi, "Không có điều đại kỵ đặc biệt");
  const goodForTags = extractGoodForTags(rawYi);

  return {
    solarYear: safe.year,
    solarMonth: safe.month,
    solarDay: safe.day,
    weekday,
    lunarYear,
    lunarMonth,
    lunarDay,
    lunarMonthLabel: formatLunarMonthLabel(lunarMonth, isLeapMonth),
    lunarDayLabel: formatLunarDayLabel(lunarDay),
    isLeapMonth,
    yearGanZhi,
    monthGanZhi,
    dayGanZhi,
    dayNaYin: dayNaYinInfo.nameVi,
    dayElement: dayNaYinInfo.element,
    jieQi: exactJieQi,
    currentJieQi,
    nextJieQi,
    tianShen,
    isHoangDao,
    dayType: isHoangDao ? "Hoàng Đạo" : "Hắc Đạo",
    hours,
    hoangDaoHours,
    shouldDo,
    shouldAvoid,
    goodForTags,
  };
}

export function getTodaySummary(date: Date = new Date()): DayStatusSummary {
  const safeDate =
    date instanceof Date && Number.isFinite(date.getTime()) ? date : new Date();
  const year = safeDate.getFullYear();
  const month = safeDate.getMonth() + 1;
  const day = safeDate.getDate();

  const detail = getDayDetail(year, month, day);
  const solar = Solar.fromYmd(detail.solarYear, detail.solarMonth, detail.solarDay);
  const lunar = solar.getLunar();
  const yearZhiVi = translateZhi(lunar.getYearZhi());
  const zodiacAnimal = ZODIAC_BY_ZHI_VI[yearZhiVi] ?? "Rồng";

  return {
    solarDateStr: formatDateDMY(detail.solarDay, detail.solarMonth, detail.solarYear),
    solarWeekday: detail.weekday,
    lunarDateStr: formatLunarDateStr(
      detail.lunarDay,
      detail.lunarMonth,
      detail.lunarYear,
      detail.isLeapMonth
    ),
    lunarDay: detail.lunarDay,
    lunarMonth: detail.lunarMonth,
    lunarYear: detail.lunarYear,
    isLeapMonth: detail.isLeapMonth,
    yearGanZhi: detail.yearGanZhi,
    monthGanZhi: detail.monthGanZhi,
    dayGanZhi: detail.dayGanZhi,
    zodiacAnimal,
    naYin: detail.dayNaYin,
    naYinElement: detail.dayElement,
    dayTianShen: detail.tianShen,
    isHoangDao: detail.isHoangDao,
    hoangDaoHours: detail.hoangDaoHours,
  };
}

export function getMonthCalendar(year: number, month: number): DayCalendarInfo[] {
  const safeYear = Math.min(2100, Math.max(1900, Math.trunc(year) || 2026));
  const safeMonth = Math.min(12, Math.max(1, Math.trunc(month) || 1));
  const daysCount = SolarUtil.getDaysOfMonth(safeYear, safeMonth);
  const result: DayCalendarInfo[] = [];
  for (let d = 1; d <= daysCount; d++) {
    result.push(getDayDetail(safeYear, safeMonth, d));
  }
  return result;
}

// ============================================================================
// Western Astrology — 12 Zodiac Signs & Natal Chart
// ============================================================================

export const ZODIAC_SIGNS: ZodiacSignInfo[] = [
  {
    id: "aries",
    index: 0,
    nameVi: "Bạch Dương",
    nameEn: "Aries",
    symbol: "♈",
    dateRange: "21/03 - 19/04",
    element: "Lửa",
    modality: "Thống Lĩnh",
    rulingPlanet: "Sao Hỏa",
    degreeStart: 0,
    traits: ["Tiên phong", "Nhiệt huyết", "Thẳng thắn", "Quả cảm"],
    strengths: [
      "Dám khởi xướng và dẫn đầu trước những vùng đất mới",
      "Năng lượng hành động dồi dào, quyết đoán không chần chừ",
      "Chân thành, hào hiệp và truyền lửa cho người xung quanh",
    ],
    challenges: [
      "Đôi lúc nóng vội, thiếu kiên nhẫn với tiến độ chậm",
      "Dễ phản ứng bộc trực khi cái tôi bị chạm tới",
      "Cần học nghệ thuật giữ sức bền ở chặng đường dài",
    ],
    personalityReading:
      "Bạch Dương mang ngọn lửa tiên phong đầu tiên của vòng tròn hoàng đạo. Bạn sống hết mình, giàu tinh thần chinh phục và luôn tin rằng hành động dứt khoát sẽ mở ra cánh cửa kỳ diệu.",
    careerReading:
      "Tỏa sáng mạnh mẽ ở các vị trí khởi nghiệp, phát triển kinh doanh, lãnh đạo dự án, thể thao, sáng tạo nội dung hoặc những môi trường cạnh tranh đòi hỏi tốc độ và bản lĩnh.",
    loveReading:
      "Yêu nồng nhiệt, rõ ràng và không thích vòng vo. Bạn bị thu hút bởi người có cá tính độc lập, biết tôn trọng tự do và sẵn sàng cùng bạn phiêu lưu khám phá cuộc sống.",
    colorHex: "#EF4444",
  },
  {
    id: "taurus",
    index: 1,
    nameVi: "Kim Ngưu",
    nameEn: "Taurus",
    symbol: "♉",
    dateRange: "20/04 - 20/05",
    element: "Đất",
    modality: "Kiên Định",
    rulingPlanet: "Sao Kim",
    degreeStart: 30,
    traits: ["Vững chãi", "Tinh tế", "Bền bỉ", "Đáng tin cậy"],
    strengths: [
      "Kiên trì hiếm có, đã đặt mục tiêu sẽ theo đuổi đến cùng",
      "Gu thẩm mỹ cao, nhạy bén với giá trị vật chất và nghệ thuật",
      "Điềm tĩnh, trung thành và mang lại cảm giác an toàn sâu sắc",
    ],
    challenges: [
      "Khá bảo thủ khi phải rời khỏi vùng an toàn quen thuộc",
      "Đôi lúc bướng bỉnh, chậm mở lòng trước thay đổi đột ngột",
      "Dễ gắn bó quá sâu với sự ổn định mà bỏ lỡ cú bứt phá mới",
    ],
    personalityReading:
      "Kim Ngưu đại diện cho sức mạnh trầm ổn của đất mẹ dưới sự bảo trợ của Sao Kim. Bạn trân trọng những giá trị bền lâu, tận hưởng vẻ đẹp đời sống bằng mọi giác quan và xây dựng thành công từ nền móng chắc chắn.",
    careerReading:
      "Phát huy xuất sắc trong tài chính, đầu tư, bất động sản, ẩm thực, kiến trúc, thiết kế, thương hiệu cao cấp và quản trị vận hành dài hạn.",
    loveReading:
      "Thủy chung, ấm áp và thể hiện tình yêu qua sự chăm sóc thiết thực mỗi ngày. Bạn tìm kiếm một bến đỗ bình yên, chân thành và cùng nhau vun đắp tổ ấm vững bền.",
    colorHex: "#22C55E",
  },
  {
    id: "gemini",
    index: 2,
    nameVi: "Song Tử",
    nameEn: "Gemini",
    symbol: "♊",
    dateRange: "21/05 - 20/06",
    element: "Khí",
    modality: "Linh Hoạt",
    rulingPlanet: "Sao Thủy",
    degreeStart: 60,
    traits: ["Hoạt ngôn", "Thông minh", "Đa tài", "Tò mò"],
    strengths: [
      "Tư duy nhanh nhạy, tiếp thu kiến thức mới cực kỳ linh hoạt",
      "Khả năng giao tiếp cuốn hút, kết nối nhiều thế giới khác nhau",
      "Óc hài hước tinh tế và góc nhìn đa chiều trước mọi vấn đề",
    ],
    challenges: [
      "Dễ phân tán năng lượng khi theo đuổi quá nhiều hứng thú cùng lúc",
      "Tâm trạng và ưu tiên đôi khi đổi nhịp quá nhanh",
      "Cần rèn sự tập trung chiều sâu để biến ý tưởng thành di sản",
    ],
    personalityReading:
      "Song Tử là sứ giả của trí tuệ và luồng gió đổi mới. Tâm trí bạn như một thư viện sống động không ngừng đặt câu hỏi, kết nối ý tưởng và mang lại nguồn năng lượng tươi trẻ cho bất kỳ cuộc trò chuyện nào.",
    careerReading:
      "Thăng hoa trong truyền thông, báo chí, marketing, công nghệ, ngoại giao, giảng dạy, viết lách, tư vấn chiến lược và các vai trò đòi hỏi giao tiếp sắc bén.",
    loveReading:
      "Yêu bằng sự đồng điệu trí tuệ và những cuộc trò chuyện bất tận. Bạn cần một người bạn đời thú vị, cởi mở và luôn sẵn lòng cùng mình khám phá những trải nghiệm mới mẻ.",
    colorHex: "#F59E0B",
  },
  {
    id: "cancer",
    index: 3,
    nameVi: "Cự Giải",
    nameEn: "Cancer",
    symbol: "♋",
    dateRange: "21/06 - 22/07",
    element: "Nước",
    modality: "Thống Lĩnh",
    rulingPlanet: "Mặt Trăng",
    degreeStart: 90,
    traits: ["Nhạy cảm", "Ấm áp", "Trực giác mạnh", "Bảo vệ"],
    strengths: [
      "Trực giác tinh tường, dễ dàng thấu cảm cảm xúc chưa nói thành lời",
      "Lòng trắc ẩn sâu sắc, hết lòng che chở gia đình và người thương",
      "Trí nhớ cảm xúc tốt cùng khả năng nuôi dưỡng các dự án dài hơi",
    ],
    challenges: [
      "Dễ bị ảnh hưởng bởi tâm trạng môi trường và giữ nỗi buồn trong lòng",
      "Có xu hướng thu mình vào vỏ bọc khi cảm thấy thiếu an toàn",
      "Cần học cách buông bỏ ký ức cũ để đón nhận hiện tại nhẹ nhõm hơn",
    ],
    personalityReading:
      "Cự Giải mang ánh dịu êm của Mặt Trăng và chiều sâu đại dương cảm xúc. Đằng sau vẻ ngoài mềm mại là ý chí bảo vệ kiên cường cùng khả năng kiến tạo mái ấm đầy yêu thương ở bất cứ nơi đâu bạn đặt chân.",
    careerReading:
      "Rất hợp với tâm lý học, giáo dục, chăm sóc sức khỏe, ẩm thực, khách sạn, nhân sự, nghệ thuật kể chuyện, thiết kế nội thất và quản lý cộng đồng.",
    loveReading:
      "Sâu nặng, dịu dàng và hết mực chân thành. Khi đã trao trọn niềm tin, bạn là người bạn đời tận tụy nhất, luôn đặt sự bình yên và hạnh phúc của tổ ấm lên hàng đầu.",
    colorHex: "#38BDF8",
  },
  {
    id: "leo",
    index: 4,
    nameVi: "Sư Tử",
    nameEn: "Leo",
    symbol: "♌",
    dateRange: "23/07 - 22/08",
    element: "Lửa",
    modality: "Kiên Định",
    rulingPlanet: "Mặt Trời",
    degreeStart: 120,
    traits: ["Hào phóng", "Tự tin", "Sáng tạo", "Khí chất"],
    strengths: [
      "Sức hút tự nhiên và phong thái lãnh đạo đầy truyền cảm hứng",
      "Trái tim rộng lượng, trung thành và sẵn lòng bảo vệ kẻ yếu",
      "Khả năng sáng tạo rực rỡ, luôn đặt tâm huyết vào dấu ấn cá nhân",
    ],
    challenges: [
      "Cái tôi kiêu hãnh dễ tổn thương khi thiếu sự ghi nhận",
      "Đôi lúc muốn làm tâm điểm hoặc hơi cứng rắn với quan điểm riêng",
      "Cần cân bằng giữa tỏa sáng cá nhân và lắng nghe tập thể",
    ],
    personalityReading:
      "Sư Tử được chiếu sáng trực tiếp bởi Mặt Trời — nguồn năng lượng ấm áp, rực rỡ và giàu sinh khí. Bạn sinh ra với trái tim lớn, phong thái đường hoàng và khát khao lan tỏa niềm vui sống đến thế giới.",
    careerReading:
      "Nổi bật trong nghệ thuật biểu diễn, lãnh đạo điều hành, xây dựng thương hiệu, sáng tạo quảng cáo, giải trí, tổ chức sự kiện và kinh doanh độc lập.",
    loveReading:
      "Lãng mạn, nồng nhiệt và đầy tự hào về người mình thương. Bạn yêu hết lòng như ánh nắng mùa hạ và mong muốn nhận lại sự trân trọng, ngưỡng mộ chân thành từ đối phương.",
    colorHex: "#F97316",
  },
  {
    id: "virgo",
    index: 5,
    nameVi: "Xử Nữ",
    nameEn: "Virgo",
    symbol: "♍",
    dateRange: "23/08 - 22/09",
    element: "Đất",
    modality: "Linh Hoạt",
    rulingPlanet: "Sao Thủy",
    degreeStart: 150,
    traits: ["Tinh tường", "Chỉn chu", "Tận tâm", "Phân tích"],
    strengths: [
      "Tư duy phân tích sắc sảo, nhìn ra chi tiết mà người khác bỏ sót",
      "Tinh thần trách nhiệm cao, làm việc có hệ thống và chuẩn mực",
      "Khiêm tốn, thực tế và thể hiện tình thương qua hành động chu đáo",
    ],
    challenges: [
      "Xu hướng cầu toàn dễ tạo áp lực lớn cho bản thân",
      "Đôi khi lo nghĩ quá nhiều trước những điều chưa xảy ra",
      "Cần học cách bao dung với những vẻ đẹp không hoàn hảo",
    ],
    personalityReading:
      "Xử Nữ là hiện thân của trí tuệ tinh lọc và nghệ thuật phụng sự chuẩn mực. Bạn tìm thấy niềm vui trong việc sắp xếp hỗn độn thành trật tự, nâng tầm chất lượng và chăm chút từng chi tiết nhỏ trở nên hoàn mỹ.",
    careerReading:
      "Xuất sắc trong phân tích dữ liệu, kỹ thuật phần mềm, y dược, kiểm toán, biên tập, nghiên cứu khoa học, quản trị chất lượng và tư vấn tối ưu quy trình.",
    loveReading:
      "Tinh tế, chân thành và thể hiện yêu thương bằng hàng trăm cử chỉ chăm sóc thầm lặng. Bạn trân trọng sự tin cậy, thấu hiểu trí tuệ và một mối quan hệ giúp cả hai cùng tiến bộ.",
    colorHex: "#84CC16",
  },
  {
    id: "libra",
    index: 6,
    nameVi: "Thiên Bình",
    nameEn: "Libra",
    symbol: "♎",
    dateRange: "23/09 - 22/10",
    element: "Khí",
    modality: "Thống Lĩnh",
    rulingPlanet: "Sao Kim",
    degreeStart: 180,
    traits: ["Hài hòa", "Thanh lịch", "Công tâm", "Duyên dáng"],
    strengths: [
      "Tài ngoại giao bẩm sinh, biết cách hóa giải căng thẳng êm ái",
      "Con mắt thẩm mỹ tinh tế, yêu cái đẹp và sự cân bằng",
      "Tư duy khách quan, luôn cân nhắc đa chiều trước khi phán đoán",
    ],
    challenges: [
      "Dễ phân vân trước nhiều lựa chọn vì muốn mọi phía đều hài lòng",
      "Có xu hướng né tránh xung đột thay vì nói rõ ranh giới của mình",
      "Cần quyết đoán hơn khi đứng trước những bước ngoặt cá nhân",
    ],
    personalityReading:
      "Thiên Bình là cán cân nghệ thuật của hoàng đạo, nơi cái đẹp, lẽ phải và sự hòa hợp gặp nhau. Bạn mang phong thái thanh lịch tự nhiên và luôn khát khao kiến tạo những mối quan hệ văn minh, cân bằng.",
    careerReading:
      "Rất thành công trong luật pháp, ngoại giao, thiết kế thời trang, nghệ thuật, quan hệ công chúng, đàm phán kinh doanh, kiến trúc và tuyển dụng nhân sự.",
    loveReading:
      "Lãng mạn, ngọt ngào và coi trọng sự đồng hành bình đẳng. Bạn tỏa sáng nhất khi có người tri kỷ biết trân trọng vẻ đẹp tâm hồn và cùng nhau xây dựng cuộc sống tinh tế.",
    colorHex: "#EC4899",
  },
  {
    id: "scorpio",
    index: 7,
    nameVi: "Bọ Cạp",
    nameEn: "Scorpio",
    symbol: "♏",
    dateRange: "23/10 - 21/11",
    element: "Nước",
    modality: "Kiên Định",
    rulingPlanet: "Sao Diêm Vương",
    degreeStart: 210,
    traits: ["Sâu sắc", "Bí ẩn", "Kiên cường", "Quyến rũ"],
    strengths: [
      "Khả năng nhìn thấu bản chất sự việc và tâm lý con người cực sắc",
      "Ý chí tái sinh mạnh mẽ, càng qua nghịch cảnh càng bản lĩnh",
      "Trung thành tuyệt đối và dồn toàn tâm cho điều mình trân trọng",
    ],
    challenges: [
      "Khó mở lòng hoàn toàn do đề cao sự an toàn và niềm tin tuyệt đối",
      "Cảm xúc sâu đậm đôi khi dẫn đến tâm lý chiếm hữu hoặc giữ kín tổn thương",
      "Cần học nghệ thuật buông xả để tâm hồn được tự do thanh thản",
    ],
    personalityReading:
      "Bọ Cạp sở hữu chiều sâu huyền bí và nguồn nội lực chuyển hóa mạnh mẽ bậc nhất hoàng đạo. Bạn không hứng thú với những điều hời hợt mà luôn đi tận cùng chân lý, cảm xúc và mục tiêu sống.",
    careerReading:
      "Vượt trội trong tâm lý học, điều tra nghiên cứu, đầu tư chiến lược, quản trị khủng hoảng, y học chuyên sâu, an ninh mạng và nghệ thuật giàu chiều sâu.",
    loveReading:
      "Đam mê, sâu thẳm và mãnh liệt. Bạn tìm kiếm sự gắn kết linh hồn chân thật tuyệt đối — một khi đã chọn ai, bạn sẵn sàng đồng hành qua mọi giông bão cuộc đời.",
    colorHex: "#A855F7",
  },
  {
    id: "sagittarius",
    index: 8,
    nameVi: "Nhân Mã",
    nameEn: "Sagittarius",
    symbol: "♐",
    dateRange: "22/11 - 21/12",
    element: "Lửa",
    modality: "Linh Hoạt",
    rulingPlanet: "Sao Mộc",
    degreeStart: 240,
    traits: ["Phóng khoáng", "Lạc quan", "Triết lý", "Ưa khám phá"],
    strengths: [
      "Tầm nhìn rộng mở, giàu tinh thần lạc quan và niềm tin vào tương lai",
      "Ham học hỏi, thích khám phá văn hóa, tri thức và chân trời mới",
      "Thẳng thắn, hào sảng và dễ truyền cảm hứng tự do cho tập thể",
    ],
    challenges: [
      "Dễ chán nản với công việc lặp đi lặp lại quá gò bó",
      "Lời nói thẳng thắn đôi khi thiếu độ mềm mại với người nhạy cảm",
      "Cần giữ cam kết với chi tiết nhỏ để hiện thực hóa ước mơ lớn",
    ],
    personalityReading:
      "Nhân Mã là mũi tên ánh sáng luôn hướng về chân trời tri thức và tự do dưới sự che chở của Sao Mộc. Bạn mang tâm hồn phiêu lưu, tư duy triết lý sắc bén và nụ cười lạc quan mở ra nhiều duyên may.",
    careerReading:
      "Rất phù hợp với giáo dục đại học, du lịch, xuất bản, thương mại quốc tế, huấn luyện truyền cảm hứng, triết học, công nghệ toàn cầu và khởi nghiệp sáng tạo.",
    loveReading:
      "Chân thành, vui vẻ và tràn đầy năng lượng khám phá. Bạn hạnh phúc nhất bên một người bạn đồng hành tin tưởng, cùng chí hướng mở rộng thế giới thay vì ràng buộc nhau.",
    colorHex: "#F43F5E",
  },
  {
    id: "capricorn",
    index: 9,
    nameVi: "Ma Kết",
    nameEn: "Capricorn",
    symbol: "♑",
    dateRange: "22/12 - 19/01",
    element: "Đất",
    modality: "Thống Lĩnh",
    rulingPlanet: "Sao Thổ",
    degreeStart: 270,
    traits: ["Bản lĩnh", "Kỷ luật", "Tham vọng", "Chín chắn"],
    strengths: [
      "Khả năng hoạch định chiến lược dài hạn và kiên trì chinh phục đỉnh cao",
      "Tinh thần trách nhiệm mẫu mực, giữ vững uy tín trong mọi hoàn cảnh",
      "Bình tĩnh, thực tế và càng trưởng thành càng rực rỡ thành tựu",
    ],
    challenges: [
      "Dễ tự đặt gánh nặng kỳ vọng quá cao lên vai mình",
      "Đôi khi quá nghiêm túc, quên cho bản thân khoảng nghỉ tận hưởng",
      "Cần cởi mở bày tỏ cảm xúc mềm mại hơn với người thân yêu",
    ],
    personalityReading:
      "Ma Kết là người leo núi kiên định nhất vòng tròn hoàng đạo, được tôi luyện bởi Sao Thổ để tạo dựng những giá trị trường tồn. Bạn không tin vào may rủi nhất thời mà chinh phục đỉnh cao bằng kỷ luật và thực lực.",
    careerReading:
      "Thống lĩnh trong quản trị doanh nghiệp, tài chính ngân hàng, kỹ thuật kiến trúc, quản lý dự án lớn, hành chính công, luật doanh nghiệp và đầu tư dài hạn.",
    loveReading:
      "Chậm rãi nhưng vô cùng sâu sắc và bền chặt. Bạn thể hiện tình yêu qua sự bảo bọc, giữ lời hứa và xây dựng một tương lai an toàn, vững chắc cho người thương.",
    colorHex: "#14B8A6",
  },
  {
    id: "aquarius",
    index: 10,
    nameVi: "Bảo Bình",
    nameEn: "Aquarius",
    symbol: "♒",
    dateRange: "20/01 - 18/02",
    element: "Khí",
    modality: "Kiên Định",
    rulingPlanet: "Sao Thiên Vương",
    degreeStart: 300,
    traits: ["Độc đáo", "Tầm nhìn xa", "Nhân văn", "Độc lập"],
    strengths: [
      "Tư duy đột phá đi trước thời đại, không ngại phá vỡ lối mòn cũ",
      "Tấm lòng vị tha, quan tâm sâu sắc đến cộng đồng và tiến bộ xã hội",
      "Khách quan, thông minh và tôn trọng sự khác biệt của mỗi cá nhân",
    ],
    challenges: [
      "Đôi khi giữ khoảng cách cảm xúc khiến người gần gũi khó nắm bắt",
      "Khá kiên định với lý tưởng riêng, ít chịu nhượng bộ trước số đông",
      "Cần kết nối lý trí sắc sảo với hơi ấm cảm xúc đời thường",
    ],
    personalityReading:
      "Bảo Bình mang tia chớp sáng tạo của Sao Thiên Vương và tinh thần nhân văn rộng lớn. Bạn nhìn thế giới từ một quỹ đạo riêng biệt, luôn khao khát kiến tạo tương lai tự do, thông minh và tốt đẹp hơn.",
    careerReading:
      "Rực rỡ trong công nghệ tiên phong, trí tuệ nhân tạo, khoa học nghiên cứu, thiết kế đổi mới, hoạt động xã hội, nghệ thuật đương đại và xây dựng hệ sinh thái số.",
    loveReading:
      "Bắt đầu từ tình bạn tri kỷ và sự tôn trọng không gian độc lập. Bạn yêu chân thành theo cách văn minh, say mê những cuộc đối thoại sâu sắc về giấc mơ và lý tưởng sống.",
    colorHex: "#06B6D4",
  },
  {
    id: "pisces",
    index: 11,
    nameVi: "Song Ngư",
    nameEn: "Pisces",
    symbol: "♓",
    dateRange: "19/02 - 20/03",
    element: "Nước",
    modality: "Linh Hoạt",
    rulingPlanet: "Sao Hải Vương",
    degreeStart: 330,
    traits: ["Mơ mộng", "Nhân hậu", "Trực giác cao", "Nghệ sĩ"],
    strengths: [
      "Trí tưởng tượng phong phú, giàu cảm thụ nghệ thuật và tâm linh",
      "Lòng bao dung dịu dàng, khả năng chữa lành tâm hồn người khác",
      "Trực giác tinh nhạy nắm bắt những rung động sâu thẳm của vũ trụ",
    ],
    challenges: [
      "Dễ mủi lòng và hấp thụ năng lượng mệt mỏi từ môi trường xung quanh",
      "Đôi lúc lý tưởng hóa thực tế hoặc do dự trước quyết định cứng rắn",
      "Cần thiết lập ranh giới lành mạnh để bảo vệ sự bình an nội tâm",
    ],
    personalityReading:
      "Song Ngư là chòm sao cuối cùng hội tụ trọn vẹn chiều sâu trải nghiệm của cả mười hai cung hoàng đạo. Bạn mang tâm hồn thi sĩ, trái tim nhân ái rộng mở và sợi dây kết nối diệu kỳ với thế giới trực giác.",
    careerReading:
      "Thăng hoa trong âm nhạc, hội họa, điện ảnh, thiết kế sáng tạo, tâm lý trị liệu, y học chữa lành, nhiếp ảnh, viết văn và các lĩnh vực nhân đạo.",
    loveReading:
      "Ngọt ngào, lãng mạn và đầy chất thơ. Bạn khao khát một tình yêu đồng điệu từ tầng sâu tâm hồn, nơi cả hai dịu dàng nâng đỡ và truyền cảm hứng cho nhau mỗi ngày.",
    colorHex: "#8B5CF6",
  },
];

const HOUSE_METADATA: { label: string; theme: string }[] = [
  { label: "Cung 1 — Bản Ngã & Diện Mạo", theme: "Khí chất bên ngoài, ấn tượng đầu tiên và cách bạn bước vào đời" },
  { label: "Cung 2 — Tài Lộc & Giá Trị", theme: "Năng lực tích lũy tài chính, giá trị cốt lõi và cảm giác an toàn" },
  { label: "Cung 3 — Tư Duy & Giao Tiếp", theme: "Cách học hỏi, diễn đạt, kết nối anh em và môi trường xung quanh" },
  { label: "Cung 4 — Gia Đạo & Cội Nguồn", theme: "Tổ ấm, nền tảng gia đình và điểm tựa bình yên sâu thẳm" },
  { label: "Cung 5 — Sáng Tạo & Tình Yêu", theme: "Đam mê nghệ thuật, rung động lãng mạn và niềm vui thuần khiết" },
  { label: "Cung 6 — Công Việc & Sức Khỏe", theme: "Nhịp sống hằng ngày, kỷ luật nghề nghiệp và chăm sóc thân tâm" },
  { label: "Cung 7 — Hôn Nhân & Đối Tác", theme: "Sự gắn kết dài lâu, người bạn đời và mối hợp tác chiến lược" },
  { label: "Cung 8 — Chuyển Hóa & Chiều Sâu", theme: "Tài chính chung, trực giác sâu sắc và năng lực tái sinh nội tâm" },
  { label: "Cung 9 — Triết Lý & Chân Trời Mới", theme: "Tri thức cao học, du hành xa và niềm tin định hướng cuộc đời" },
  { label: "Cung 10 — Sự Nghiệp & Danh Vọng", theme: "Sứ mệnh công chúng, địa vị xã hội và thành tựu để lại cho đời" },
  { label: "Cung 11 — Cộng Đồng & Lý Tưởng", theme: "Tri kỷ, mạng lưới quý nhân và ước mơ hướng tới tương lai" },
  { label: "Cung 12 — Tiềm Thức & Tâm Linh", theme: "Thế giới nội tâm ẩn tàng, giấc mơ và hành trình chữa lành sâu xa" },
];

interface GeoCoord {
  lat: number;
  lon: number;
  tzOffset: number;
}

const CITY_COORDS: { keywords: string[]; coord: GeoCoord }[] = [
  { keywords: ["ha noi", "hà nội", "hanoi"], coord: { lat: 21.0285, lon: 105.8542, tzOffset: 7 } },
  { keywords: ["ho chi minh", "hồ chí minh", "sai gon", "sài gòn", "tphcm", "hcm"], coord: { lat: 10.8231, lon: 106.6297, tzOffset: 7 } },
  { keywords: ["da nang", "đà nẵng", "danang"], coord: { lat: 16.0544, lon: 108.2022, tzOffset: 7 } },
  { keywords: ["hai phong", "hải phòng"], coord: { lat: 20.8449, lon: 106.6881, tzOffset: 7 } },
  { keywords: ["can tho", "cần thơ"], coord: { lat: 10.0452, lon: 105.7469, tzOffset: 7 } },
  { keywords: ["hue", "huế"], coord: { lat: 16.4637, lon: 107.5909, tzOffset: 7 } },
  { keywords: ["nha trang"], coord: { lat: 12.2388, lon: 109.1967, tzOffset: 7 } },
  { keywords: ["da lat", "đà lạt"], coord: { lat: 11.9404, lon: 108.4583, tzOffset: 7 } },
  { keywords: ["vung tau", "vũng tàu"], coord: { lat: 10.4114, lon: 107.1362, tzOffset: 7 } },
  { keywords: ["quy nhon", "quy nhơn"], coord: { lat: 13.783, lon: 109.2197, tzOffset: 7 } },
  { keywords: ["vinh", "nghệ an", "nghe an"], coord: { lat: 18.6796, lon: 105.6813, tzOffset: 7 } },
  { keywords: ["buon ma thuot", "buôn ma thuột"], coord: { lat: 12.6667, lon: 108.05, tzOffset: 7 } },
  { keywords: ["tokyo", "nhật bản", "nhat ban"], coord: { lat: 35.6762, lon: 139.6503, tzOffset: 9 } },
  { keywords: ["seoul", "hàn quốc", "han quoc"], coord: { lat: 37.5665, lon: 126.978, tzOffset: 9 } },
  { keywords: ["singapore"], coord: { lat: 1.3521, lon: 103.8198, tzOffset: 8 } },
  { keywords: ["bangkok"], coord: { lat: 13.7563, lon: 100.5018, tzOffset: 7 } },
  { keywords: ["london"], coord: { lat: 51.5074, lon: -0.1278, tzOffset: 0 } },
  { keywords: ["paris"], coord: { lat: 48.8566, lon: 2.3522, tzOffset: 1 } },
  { keywords: ["new york"], coord: { lat: 40.7128, lon: -74.006, tzOffset: -5 } },
  { keywords: ["los angeles", "california"], coord: { lat: 34.0522, lon: -118.2437, tzOffset: -8 } },
  { keywords: ["sydney"], coord: { lat: -33.8688, lon: 151.2093, tzOffset: 10 } },
];

function resolveLocationCoords(location: string): GeoCoord {
  const normalized = (location || "").trim().toLowerCase();
  for (const entry of CITY_COORDS) {
    if (entry.keywords.some((k) => normalized.includes(k))) {
      return entry.coord;
    }
  }
  // Default central Vietnam coordinates (UTC+7)
  return { lat: 16.0, lon: 106.5, tzOffset: 7 };
}

function normalizeDeg(deg: number): number {
  const safe = Number.isFinite(deg) ? deg : 0;
  const r = safe % 360;
  return r < 0 ? r + 360 : r;
}

function roundNormalizedDeg(deg: number): number {
  const rounded = Number(normalizeDeg(deg).toFixed(1));
  return rounded >= 360 || rounded < 0 || Object.is(rounded, -0) ? 0 : rounded;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

// Sign cusp start dates (month, day) matching ZODIAC_SIGNS indices 0..11
const SIGN_STARTS: { month: number; day: number; index: number }[] = [
  { month: 3, day: 21, index: 0 }, // Aries
  { month: 4, day: 20, index: 1 }, // Taurus
  { month: 5, day: 21, index: 2 }, // Gemini
  { month: 6, day: 21, index: 3 }, // Cancer
  { month: 7, day: 23, index: 4 }, // Leo
  { month: 8, day: 23, index: 5 }, // Virgo
  { month: 9, day: 23, index: 6 }, // Libra
  { month: 10, day: 23, index: 7 }, // Scorpio
  { month: 11, day: 22, index: 8 }, // Sagittarius
  { month: 12, day: 22, index: 9 }, // Capricorn
  { month: 1, day: 20, index: 10 }, // Aquarius
  { month: 2, day: 19, index: 11 }, // Pisces
];

function dayOfStandardYear(month: number, day: number): number {
  // Use leap year 2024 as reference so Feb 29 is always valid
  return SolarUtil.getDaysInYear(2024, month, day);
}

export function getSunSign(
  month: number,
  day: number
): { sign: ZodiacSignInfo; degree: number } {
  const safeMonth = Math.min(12, Math.max(1, Math.trunc(month) || 1));
  const maxDay = SolarUtil.getDaysOfMonth(2024, safeMonth);
  const safeDay = Math.min(maxDay, Math.max(1, Math.trunc(day) || 1));

  const targetDoy = dayOfStandardYear(safeMonth, safeDay);
  const startDoys = SIGN_STARTS.map((s) => ({
    ...s,
    doy: dayOfStandardYear(s.month, s.day),
  }));

  // Determine active sign by finding the latest cusp <= targetDoy (wrapping around Jan 1)
  let activePos = 9; // Capricorn spans Dec 22 -> Jan 19
  for (let i = 0; i < startDoys.length; i++) {
    const curr = startDoys[i];
    const next = startDoys[(i + 1) % startDoys.length];
    if (curr.doy <= next.doy) {
      if (targetDoy >= curr.doy && targetDoy < next.doy) {
        activePos = i;
        break;
      }
    } else {
      // Capricorn wrap-around (Dec 22 .. Dec 31 or Jan 1 .. Jan 19)
      if (targetDoy >= curr.doy || targetDoy < next.doy) {
        activePos = i;
        break;
      }
    }
  }

  const curr = startDoys[activePos];
  const next = startDoys[(activePos + 1) % startDoys.length];
  const spanDays =
    next.doy > curr.doy ? next.doy - curr.doy : 366 - curr.doy + next.doy;
  const elapsedDays =
    targetDoy >= curr.doy ? targetDoy - curr.doy : 366 - curr.doy + targetDoy;

  const sign = ZODIAC_SIGNS[curr.index];
  const offsetDeg = Math.min(29.9, (elapsedDays / Math.max(1, spanDays)) * 30);
  const degree = roundNormalizedDeg(sign.degreeStart + offsetDeg);

  return { sign, degree };
}

function julianDayUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  tzOffset: number
): number {
  const utcHours = hour + minute / 60 - tzOffset;
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const jd0 =
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    B -
    1524.5;
  return jd0 + utcHours / 24;
}

function computeMoonLongitude(jdUtc: number): number {
  const T = (jdUtc - 2451545.0) / 36525.0;
  const L0 = normalizeDeg(218.3164477 + 481267.88123421 * T);
  const M = normalizeDeg(134.9633964 + 477198.8675055 * T);
  const D = normalizeDeg(297.8501921 + 445267.1114034 * T);
  const Ms = normalizeDeg(357.5291092 + 35999.0502909 * T);

  const lon =
    L0 +
    6.289 * Math.sin(degToRad(M)) +
    1.274 * Math.sin(degToRad(2 * D - M)) +
    0.658 * Math.sin(degToRad(2 * D)) +
    0.214 * Math.sin(degToRad(2 * M)) -
    0.186 * Math.sin(degToRad(Ms));

  return normalizeDeg(lon);
}

function computeAscendantLongitude(
  jdUtc: number,
  latDeg: number,
  lonDeg: number
): number {
  const T = (jdUtc - 2451545.0) / 36525.0;
  // Greenwich Mean Sidereal Time in degrees
  const gmst = normalizeDeg(
    280.46061837 +
      360.98564736629 * (jdUtc - 2451545.0) +
      0.000387933 * T * T -
      (T * T * T) / 38710000
  );
  const lstDeg = normalizeDeg(gmst + lonDeg);
  const lst = degToRad(lstDeg);
  const eps = degToRad(23.439291 - 0.0130042 * T);
  const lat = degToRad(latDeg);

  // Standard ecliptic Ascendant formula
  const y = Math.cos(lst);
  const x = -(Math.sin(lst) * Math.cos(eps) + Math.tan(lat) * Math.sin(eps));
  return normalizeDeg(radToDeg(Math.atan2(y, x)));
}

function signFromDegree(deg: number): ZodiacSignInfo {
  const idx = Math.floor(normalizeDeg(deg) / 30) % 12;
  return ZODIAC_SIGNS[idx];
}

export function calculateNatalChart(params: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  location: string;
}): NatalChartResult {
  const safe = clampSolarDate(params.year, params.month, params.day);
  const safeHour = Math.min(23, Math.max(0, Math.trunc(params.hour) || 0));
  const safeMinute = Math.min(59, Math.max(0, Math.trunc(params.minute) || 0));
  const birthLocation = (params.location ?? "").trim() || "Hà Nội, Việt Nam";
  const coords = resolveLocationCoords(birthLocation);

  const jdUtc = julianDayUtc(
    safe.year,
    safe.month,
    safe.day,
    safeHour,
    safeMinute,
    coords.tzOffset
  );

  // Sun sign aligned cleanly with getSunSign + intra-day time refinement
  const sunBase = getSunSign(safe.month, safe.day);
  const sunSign = sunBase.sign;
  const intraDayFraction = (safeHour + safeMinute / 60) / 24;
  const sunOffsetInSign = Math.min(
    29.9,
    ((sunBase.degree - sunSign.degreeStart + 360) % 30) + intraDayFraction * 0.98
  );
  const sunDegree = roundNormalizedDeg(sunSign.degreeStart + sunOffsetInSign);

  // Moon & Ascendant from astronomical ephemeris — normalized AFTER rounding so 359.96 -> 0.0 (never 360)
  const moonDegree = roundNormalizedDeg(computeMoonLongitude(jdUtc));
  const moonSignApprox = signFromDegree(moonDegree);

  const risingDegree = roundNormalizedDeg(
    computeAscendantLongitude(jdUtc, coords.lat, coords.lon)
  );
  const risingSign = signFromDegree(risingDegree);

  // Approximate inner planetary longitudes (Mercury, Venus, Mars, Jupiter) for element balance
  const dDays = jdUtc - 2451545.0;
  const mercurySign = signFromDegree(sunDegree + 18 * Math.sin(degToRad((dDays / 115.88) * 360)));
  const venusSign = signFromDegree(sunDegree + 38 * Math.sin(degToRad((dDays / 583.92) * 360)));
  const marsSign = signFromDegree(normalizeDeg(355.43 + 0.524033 * dDays));
  const jupiterSign = signFromDegree(normalizeDeg(34.35 + 0.083091 * dDays));

  // Weighted element balance summing strictly to 100
  const rawWeights: Record<WesternElement, number> = {
    Lửa: 0,
    Đất: 0,
    Khí: 0,
    Nước: 0,
  };
  const weightedPlacements: { el: WesternElement; w: number }[] = [
    { el: sunSign.element, w: 28 },
    { el: moonSignApprox.element, w: 22 },
    { el: risingSign.element, w: 20 },
    { el: mercurySign.element, w: 8 },
    { el: venusSign.element, w: 8 },
    { el: marsSign.element, w: 8 },
    { el: jupiterSign.element, w: 6 },
  ];
  for (const p of weightedPlacements) {
    rawWeights[p.el] += p.w;
  }

  const elements: WesternElement[] = ["Lửa", "Đất", "Khí", "Nước"];
  let dominantElement: WesternElement = sunSign.element;
  let maxVal = -1;
  for (const el of elements) {
    if (rawWeights[el] > maxVal) {
      maxVal = rawWeights[el];
      dominantElement = el;
    }
  }

  // 12 Whole-Sign Houses starting from Rising Sign
  const houses = HOUSE_METADATA.map((meta, idx) => {
    const sign = ZODIAC_SIGNS[(risingSign.index + idx) % 12];
    return {
      house: idx + 1,
      sign,
      label: meta.label,
      theme: meta.theme,
    };
  });

  const dominantDescMap: Record<WesternElement, string> = {
    Lửa: "ngọn lửa tiên phong, bản lĩnh nhiệt thành và sức sáng tạo bùng nổ",
    Đất: "nền tảng vững chãi, tư duy thực tế và sức bền kiến tạo thành quả dài lâu",
    Khí: "trí tuệ linh hoạt, khả năng giao tiếp tinh tế và tầm nhìn cởi mở",
    Nước: "trực giác sâu thẳm, năng lực thấu cảm và chiều sâu cảm xúc tinh tế",
  };

  const overview = `Bản đồ sao của bạn hội tụ bộ ba năng lượng đặc sắc: Mặt Trời ${sunSign.nameVi} (${sunSign.element}) làm cốt lõi bản thể, Mặt Trăng ${moonSignApprox.nameVi} (${moonSignApprox.element}) nuôi dưỡng thế giới nội tâm, và Cung Mọc ${risingSign.nameVi} (${risingSign.element}) định hình khí chất tỏa ra bên ngoài. Nguyên tố trội ${dominantElement} (${rawWeights[dominantElement]}%) mang đến ${dominantDescMap[dominantElement]}.`;

  const personalityReading = `${sunSign.personalityReading} Dưới ảnh hưởng của Cung Mọc ${risingSign.nameVi}, ấn tượng đầu tiên bạn tạo ra mang sắc thái ${risingSign.traits.slice(0, 2).join(" và ").toLowerCase()}, trong khi Mặt Trăng ${moonSignApprox.nameVi} giúp đời sống cảm xúc bên trong của bạn đặc biệt ${moonSignApprox.traits.slice(0, 2).join(", ").toLowerCase()}.`;

  const tenthHouseSign = houses[9].sign;
  const careerReading = `${sunSign.careerReading} Với Cung 10 (Sự Nghiệp) nằm tại ${tenthHouseSign.nameVi} dưới sự dẫn dắt của ${tenthHouseSign.rulingPlanet}, bạn càng phát huy trọn vẹn tài năng khi kết hợp bản lĩnh ${sunSign.nameVi} với phong thái ${tenthHouseSign.traits[0].toLowerCase()} và ${tenthHouseSign.traits[1].toLowerCase()}.`;

  const seventhHouseSign = houses[6].sign;
  const loveReading = `${sunSign.loveReading} Mặt Trăng ${moonSignApprox.nameVi} cho thấy trái tim bạn luôn tìm kiếm sự an ủi tinh tế, còn Cung 7 tại ${seventhHouseSign.nameVi} thu hút những người bạn đời mang nét ${seventhHouseSign.traits.slice(0, 2).join(", ").toLowerCase()}.`;

  return {
    sunSign,
    risingSign,
    moonSignApprox,
    sunDegree,
    risingDegree,
    moonDegree,
    elementBalance: rawWeights,
    dominantElement,
    houses,
    overview,
    personalityReading,
    careerReading,
    loveReading,
    birthLocation,
    birthDateStr: formatDateDMY(safe.day, safe.month, safe.year),
    birthTimeStr: `${pad2(safeHour)}:${pad2(safeMinute)}`,
  };
}

// ============================================================================
// Eastern Astrology — Tử Vi, Bản Mệnh, Cung Phi & Ngũ Hành
// ============================================================================

interface CungPhiInfo {
  name: string;
  group: "Đông Tứ Mệnh" | "Tây Tứ Mệnh";
  element: ElementType;
  luckyDirections: string[];
}

const CUNG_PHI_BY_NUM: Record<number, CungPhiInfo> = {
  1: {
    name: "Khảm",
    group: "Đông Tứ Mệnh",
    element: "Thủy",
    luckyDirections: ["Đông Nam (Sinh Khí)", "Đông (Thiên Y)", "Nam (Diên Niên)", "Bắc (Phục Vị)"],
  },
  2: {
    name: "Khôn",
    group: "Tây Tứ Mệnh",
    element: "Thổ",
    luckyDirections: ["Đông Bắc (Sinh Khí)", "Tây (Thiên Y)", "Tây Bắc (Diên Niên)", "Tây Nam (Phục Vị)"],
  },
  3: {
    name: "Chấn",
    group: "Đông Tứ Mệnh",
    element: "Mộc",
    luckyDirections: ["Nam (Sinh Khí)", "Bắc (Thiên Y)", "Đông Nam (Diên Niên)", "Đông (Phục Vị)"],
  },
  4: {
    name: "Tốn",
    group: "Đông Tứ Mệnh",
    element: "Mộc",
    luckyDirections: ["Bắc (Sinh Khí)", "Nam (Thiên Y)", "Đông (Diên Niên)", "Đông Nam (Phục Vị)"],
  },
  6: {
    name: "Càn",
    group: "Tây Tứ Mệnh",
    element: "Kim",
    luckyDirections: ["Tây (Sinh Khí)", "Đông Bắc (Thiên Y)", "Tây Nam (Diên Niên)", "Tây Bắc (Phục Vị)"],
  },
  7: {
    name: "Đoài",
    group: "Tây Tứ Mệnh",
    element: "Kim",
    luckyDirections: ["Tây Bắc (Sinh Khí)", "Tây Nam (Thiên Y)", "Đông Bắc (Diên Niên)", "Tây (Phục Vị)"],
  },
  8: {
    name: "Cấn",
    group: "Tây Tứ Mệnh",
    element: "Thổ",
    luckyDirections: ["Tây Nam (Sinh Khí)", "Tây Bắc (Thiên Y)", "Tây (Diên Niên)", "Đông Bắc (Phục Vị)"],
  },
  9: {
    name: "Ly",
    group: "Đông Tứ Mệnh",
    element: "Hỏa",
    luckyDirections: ["Đông (Sinh Khí)", "Đông Nam (Thiên Y)", "Bắc (Diên Niên)", "Nam (Phục Vị)"],
  },
};

function calculateCungPhi(lunarYear: number, gender: "nam" | "nu"): CungPhiInfo {
  // Full 4-digit year digit-sum mod 9 is continuous across 1999 -> 2000
  const mod9 = lunarYear % 9 === 0 ? 9 : lunarYear % 9;
  let gua =
    gender === "nam"
      ? (11 - mod9) % 9
      : (4 + mod9) % 9;
  if (gua === 0) gua = 9;
  if (gua === 5) {
    gua = gender === "nam" ? 2 : 8; // Nam 5 -> Khôn, Nữ 5 -> Cấn
  }
  return CUNG_PHI_BY_NUM[gua];
}

interface ElementPalette {
  favorableColors: { name: string; hex: string }[];
  neutralColors: { name: string; hex: string }[];
  unfavorableColors: { name: string; hex: string }[];
  luckyNumbers: number[];
  personality: string;
  advice: string;
  career: {
    idealFields: string[];
    strengths: string[];
    watchOuts: string[];
    goldenAdvice: string;
    elementRole: string;
  };
  love: {
    loveStyle: string;
    idealPartnerTraits: string[];
    relationshipAdvice: string;
    romanticEnergy: string;
  };
}

const ELEMENT_PALETTE: Record<ElementType, ElementPalette> = {
  Kim: {
    favorableColors: [
      { name: "Vàng Hoàng Kim", hex: "#E8C574" },
      { name: "Nâu Hổ Phách", hex: "#A16207" },
      { name: "Trắng Ngọc Trai", hex: "#F8FAFC" },
      { name: "Bạc Ánh Trăng", hex: "#CBD5E1" },
    ],
    neutralColors: [
      { name: "Xanh Lam Sâu", hex: "#2563EB" },
      { name: "Đen Huyền Vũ Trụ", hex: "#1E293B" },
    ],
    unfavorableColors: [
      { name: "Đỏ Son", hex: "#DC2626" },
      { name: "Cam Lửa", hex: "#EA580C" },
      { name: "Hồng Đậm", hex: "#DB2777" },
    ],
    luckyNumbers: [2, 5, 6, 7, 8],
    personality:
      "Người mệnh Kim mang khí chất sắc sảo, ngay thẳng và quyết đoán. Bạn có tư duy tổ chức mạch lạc, đề cao chữ tín và sở hữu ý chí bền bỉ khi theo đuổi mục tiêu lớn.",
    advice:
      "Kết hợp sự sắc bén vốn có cùng nét mềm dẻo lắng nghe sẽ giúp hành trình của bạn vừa vững vàng thành tựu vừa dồi dào quý nhân nâng đỡ.",
    career: {
      idealFields: [
        "Tài chính, Ngân hàng & Đầu tư chiến lược",
        "Công nghệ kỹ thuật, Phần mềm & Cơ khí chính xác",
        "Luật pháp, Kiểm toán & Quản trị điều hành",
        "Trang sức cao cấp, Kiến trúc & Kinh doanh thương hiệu",
      ],
      strengths: [
        "Tư duy logic sắc bén, quyết định dứt khoát giữa áp lực",
        "Tác phong chuyên nghiệp, giữ kỷ luật và uy tín cao",
        "Nhạy bén với cơ hội sinh lời và quản trị nguồn lực",
      ],
      watchOuts: [
        "Tránh quá cứng rắn hoặc cầu toàn khiến cộng sự áp lực",
        "Cần linh hoạt điều chỉnh kế hoạch khi thị trường xoay chiều",
      ],
      goldenAdvice:
        "Vàng quý càng tôi luyện càng sáng — hãy đầu tư vào năng lực lõi dài hạn và xây dựng liên minh cộng sự đáng tin cậy.",
      elementRole: "Kiến Trúc Sư Chiến Lược — sắc bén, chuẩn mực và bản lĩnh",
    },
    love: {
      loveStyle:
        "Chân thành, rõ ràng và có trách nhiệm sâu sắc. Bạn không giỏi nói lời hoa mỹ nhưng luôn chứng minh tình yêu bằng sự bảo bọc và chung thủy bền lâu.",
      idealPartnerTraits: [
        "Ôn hòa, bao dung và biết chia sẻ cảm xúc tinh tế",
        "Độc lập, chân thật và trân trọng giá trị gia đình",
        "Đồng điệu về mục tiêu phát triển tương lai bền vững",
      ],
      relationshipAdvice:
        "Hãy mở lòng bộc lộ những khoảnh khắc dịu dàng bên trong thay vì luôn gồng mình mạnh mẽ — sự mềm mại sẽ khiến tình yêu thêm gắn kết sâu đậm.",
      romanticEnergy: "Ánh Trăng Bạc — tinh khiết, vững bền và đầy tôn trọng",
    },
  },
  Mộc: {
    favorableColors: [
      { name: "Xanh Lục Bảo", hex: "#10B981" },
      { name: "Xanh Ngọc Bích", hex: "#34D399" },
      { name: "Xanh Dương Thẳm", hex: "#1D4ED8" },
      { name: "Đen Tuyền", hex: "#0F172A" },
    ],
    neutralColors: [
      { name: "Đỏ Ruby", hex: "#EF4444" },
      { name: "Tím Huyền Bí", hex: "#A855F7" },
    ],
    unfavorableColors: [
      { name: "Trắng Ánh Kim", hex: "#E2E8F0" },
      { name: "Xám Bạc", hex: "#94A3B8" },
      { name: "Vàng Kim Loại", hex: "#EAB308" },
    ],
    luckyNumbers: [1, 3, 4],
    personality:
      "Người mệnh Mộc tỏa ra nguồn sinh khí nhân hậu, sáng tạo và giàu khát vọng vươn lên. Bạn cởi mở đón nhận tri thức mới, giàu lòng trắc ẩn và có sức sống dẻo dai đáng quý.",
    advice:
      "Giữ vững gốc rễ kỷ luật và kiên định với một hướng đi trọng tâm sẽ giúp tài năng phong phú của bạn vươn thành tán cổ thụ vững bền.",
    career: {
      idealFields: [
        "Giáo dục, Đào tạo & Phát triển con người",
        "Sáng tạo nội dung, Thiết kế, Kiến trúc & Nghệ thuật",
        "Y dược, Dinh dưỡng, Môi trường & Năng lượng xanh",
        "Truyền thông, Marketing & Xây dựng cộng đồng",
      ],
      strengths: [
        "Trí tưởng tượng phong phú, luôn tìm thấy hướng giải pháp mới",
        "Khả năng kết nối đội nhóm bằng sự chân thành và thấu cảm",
        "Tinh thần cầu tiến, học hỏi nhanh và thích nghi tốt",
      ],
      watchOuts: [
        "Dễ bị phân tâm bởi quá nhiều ý tưởng cùng một lúc",
        "Đôi khi quá cả nể nên chậm đặt ranh giới công việc rõ ràng",
      ],
      goldenAdvice:
        "Cây lớn cần rễ sâu — hãy nuôi dưỡng chuyên môn chiều sâu đều đặn mỗi ngày, mùa quả ngọt của bạn sẽ vô cùng trù phú.",
      elementRole: "Người Kiến Tạo Sinh Khí — sáng tạo, nhân văn và lan tỏa",
    },
    love: {
      loveStyle:
        "Ấm áp, dịu dàng và giàu sự quan tâm chân thành. Bạn yêu bằng sự sẻ chia mỗi ngày, luôn mong người thương được lớn lên hạnh phúc bên cạnh mình.",
      idealPartnerTraits: [
        "Sâu sắc, điềm tĩnh và tôn trọng tự do sáng tạo",
        "Biết lắng nghe, lạc quan và giàu lòng nhân ái",
        "Sẵn sàng đồng hành, sẻ chia cả ước mơ lẫn đời thường",
      ],
      relationshipAdvice:
        "Đừng quên chăm sóc cảm xúc của chính mình song song với việc nâng đỡ đối phương để tình yêu luôn tươi xanh hai chiều.",
      romanticEnergy: "Rừng Xuân Đón Nắng — dịu êm, giàu sức sống và chữa lành",
    },
  },
  Thủy: {
    favorableColors: [
      { name: "Xanh Đại Dương", hex: "#2563EB" },
      { name: "Đen Vũ Trụ", hex: "#0F172A" },
      { name: "Trắng Tinh Khôi", hex: "#F8FAFC" },
      { name: "Bạc Ánh Sao", hex: "#CBD5E1" },
    ],
    neutralColors: [
      { name: "Xanh Lục", hex: "#10B981" },
      { name: "Xanh Ngọc Lam", hex: "#14B8A6" },
    ],
    unfavorableColors: [
      { name: "Vàng Đất", hex: "#CA8A04" },
      { name: "Nâu Trầm", hex: "#92400E" },
    ],
    luckyNumbers: [1, 6, 7],
    personality:
      "Người mệnh Thủy sở hữu trí tuệ uyên chuyển, trực giác sắc nhạy và tài ngoại giao khéo léo. Như dòng nước mềm mại mà thấm sâu, bạn biết cách hóa giải trở ngại và kết nối con người tự nhiên.",
    advice:
      "Kết hợp trí tuệ linh hoạt với sự kiên định mục tiêu sẽ giúp bạn biến mọi biến động thời cuộc thành cơ hội vươn ra biển lớn.",
    career: {
      idealFields: [
        "Ngoại giao, Truyền thông, Thương mại & Logistics",
        "Phân tích dữ liệu, Công nghệ số & Tư vấn chiến lược",
        "Tâm lý học, Nghệ thuật, Âm nhạc & Du lịch quốc tế",
        "Kinh doanh dịch vụ, Tài chính dòng tiền & Bán hàng cao cấp",
      ],
      strengths: [
        "Khả năng đọc vị tình huống và thuyết phục cực kỳ tinh tế",
        "Thích nghi nhanh trong môi trường biến đổi liên tục",
        "Trực giác nhạy bén, giỏi kết nối nguồn lực và nhân tài",
      ],
      watchOuts: [
        "Dễ suy nghĩ quá nhiều hoặc do dự khi đứng trước nhiều ngã rẽ",
        "Cần giữ ranh giới cảm xúc vững vàng để tránh bị cuốn theo ồn ào",
      ],
      goldenAdvice:
        "Nước chảy đá mòn — khi bạn định hướng dòng chảy vào một kênh mục tiêu rõ ràng, không rào cản nào ngăn được đà tiến của bạn.",
      elementRole: "Nhà Chiến Lược Uyển Chuyển — thông tuệ, sâu sắc và kết nối",
    },
    love: {
      loveStyle:
        "Sâu lắng, lãng mạn và cực kỳ thấu cảm. Bạn dễ dàng cảm nhận những rung động tinh vi nhất của người thương và dành trọn tâm hồn cho sự đồng điệu đích thực.",
      idealPartnerTraits: [
        "Vững vàng, đáng tin cậy và tạo cảm giác bình yên",
        "Tinh tế trong giao tiếp, trân trọng chiều sâu tâm hồn",
        "Chân thành, chung thủy và cởi mở chia sẻ suy nghĩ",
      ],
      relationshipAdvice:
        "Hãy nói ra mong muốn của mình một cách nhẹ nhàng, rõ ràng thay vì giữ trong lòng chờ đối phương tự đoán.",
      romanticEnergy: "Ngân Hà Phản Chiếu — sâu thẳm, lãng mạn và đầy trực giác",
    },
  },
  Hỏa: {
    favorableColors: [
      { name: "Đỏ San Hô", hex: "#EF4444" },
      { name: "Cam Hoàng Hôn", hex: "#F97316" },
      { name: "Tím Tinh Vân", hex: "#A855F7" },
      { name: "Xanh Lục Bảo", hex: "#10B981" },
    ],
    neutralColors: [
      { name: "Vàng Mật Ong", hex: "#E8C574" },
      { name: "Nâu Ấm", hex: "#B45309" },
    ],
    unfavorableColors: [
      { name: "Xanh Biển Đậm", hex: "#1D4ED8" },
      { name: "Đen Tuyền", hex: "#0F172A" },
    ],
    luckyNumbers: [3, 4, 9],
    personality:
      "Người mệnh Hỏa rực sáng bởi nhiệt huyết chân thành, tinh thần tiên phong và trái tim hào sảng. Bạn mang lại nguồn năng lượng ấm áp, dũng cảm dẫn lối và không ngừng truyền cảm hứng tích cực.",
    advice:
      "Giữ ngọn lửa đam mê cháy đều bằng sự điềm tĩnh và kế hoạch dài hơi sẽ giúp bạn tỏa sáng bền vững mà không bị hao tổn nội lực.",
    career: {
      idealFields: [
        "Lãnh đạo kinh doanh, Khởi nghiệp & Phát triển thị trường",
        "Nghệ thuật, Sáng tạo thương hiệu, Truyền thông & Giải trí",
        "Công nghệ đổi mới, Năng lượng, Ẩm thực & Thời trang",
        "Huấn luyện truyền cảm hứng, Sự kiện & Quan hệ công chúng",
      ],
      strengths: [
        "Tốc độ hành động vượt trội, dám nghĩ lớn và làm thật",
        "Sức hút cá nhân mạnh mẽ, dễ quy tụ và truyền lửa cho đội ngũ",
        "Tinh thần lạc quan giúp vực dậy năng lượng trong lúc khó khăn",
      ],
      watchOuts: [
        "Cẩn trọng sự nóng vội trong các quyết định tài chính lớn",
        "Nên dành khoảng nghỉ cân bằng để tránh kiệt sức vì làm việc quá đà",
      ],
      goldenAdvice:
        "Ánh lửa sáng nhất là ánh lửa có kiểm soát — hãy kết hợp đam mê bùng nổ với sự kiên nhẫn chiến lược để đạt đỉnh cao rực rỡ.",
      elementRole: "Ngọn Đuốc Tiên Phong — rực rỡ, truyền cảm hứng và bứt phá",
    },
    love: {
      loveStyle:
        "Nồng nàn, chân thật và tràn đầy sức sống. Bạn yêu hết lòng, luôn mang lại những khoảnh khắc rực rỡ và sẵn sàng bảo vệ người thương bằng cả trái tim.",
      idealPartnerTraits: [
        "Chín chắn, dịu dàng và biết lắng nghe thấu hiểu",
        "Tôn trọng đam mê cá nhân, cùng chung nhịp sống tích cực",
        "Chân thành, thẳng thắn và mang lại cảm giác tin cậy",
      ],
      relationshipAdvice:
        "Những lúc bất đồng, chậm lại một nhịp thở trước khi cất lời sẽ giúp tình yêu của bạn luôn giữ trọn hơi ấm mà không làm tổn thương nhau.",
      romanticEnergy: "Ánh Dương Rực Rỡ — nồng nhiệt, rạng ngời và đầy sức sống",
    },
  },
  Thổ: {
    favorableColors: [
      { name: "Vàng Hoàng Kim", hex: "#E8C574" },
      { name: "Nâu Đất Ấm", hex: "#B45309" },
      { name: "Đỏ Rượu Vang", hex: "#DC2626" },
      { name: "Tím Thạch Anh", hex: "#9333EA" },
    ],
    neutralColors: [
      { name: "Trắng Kem", hex: "#F1F5F9" },
      { name: "Bạc Dịu", hex: "#CBD5E1" },
    ],
    unfavorableColors: [
      { name: "Xanh Lá Đậm", hex: "#16A34A" },
      { name: "Xanh Lục Tươi", hex: "#22C55E" },
    ],
    luckyNumbers: [2, 5, 8, 9],
    personality:
      "Người mệnh Thổ là biểu tượng của sự điềm đạm, bao dung và đáng tin cậy bậc nhất. Bạn sống trọng chữ tín, suy xét thấu đáo và luôn xây dựng cuộc đời bằng nền móng vững chắc lâu dài.",
    advice:
      "Giữ bản lĩnh ổn định nhưng mở rộng đón nhận đổi mới sẽ giúp tài sản, uy tín và vận khí của bạn ngày càng dày dặn theo năm tháng.",
    career: {
      idealFields: [
        "Bất động sản, Xây dựng, Kiến trúc & Quy hoạch",
        "Quản trị doanh nghiệp, Nhân sự, Vận hành & Chuỗi cung ứng",
        "Tài chính bảo toàn, Nông nghiệp công nghệ cao & Khách sạn",
        "Giáo dục, Cố vấn quản trị & Dịch vụ chăm sóc khách hàng",
      ],
      strengths: [
        "Đáng tin cậy tuyệt đối, hoàn thành cam kết với chất lượng vững vàng",
        "Sức chịu áp lực cao, kiên định giữa sóng gió thị trường",
        "Khả năng điều phối hài hòa, tạo sự đoàn kết bền vững trong tổ chức",
      ],
      watchOuts: [
        "Tránh quá thận trọng mà bỏ lỡ thời điểm vàng để bứt phá",
        "Cần chủ động quảng bá giá trị đóng góp của bản thân nhiều hơn",
      ],
      goldenAdvice:
        "Đất dày sinh vạn vật — sự kiên trì tích lũy uy tín và nền tảng tài chính từng bước sẽ đưa bạn tới sự thịnh vượng vô cùng vững bền.",
      elementRole: "Trụ Cột Vững Chãi — điềm đạm, tín nghĩa và kiến tạo bền lâu",
    },
    love: {
      loveStyle:
        "Sâu sắc, thủy chung và ấm áp như mái nhà bình yên. Bạn không phô trương ồn ào nhưng luôn là bờ vai vững chắc nhất mà người thương có thể tựa vào suốt đời.",
      idealPartnerTraits: [
        "Ấm áp, chân thành và trân trọng giá trị tổ ấm",
        "Tích cực, tươi sáng để tiếp thêm nguồn năng lượng mới",
        "Rõ ràng trong cam kết và biết sẻ chia trách nhiệm",
      ],
      relationshipAdvice:
        "Thỉnh thoảng hãy tạo thêm những bất ngờ lãng mạn nho nhỏ để tình yêu bền vững của hai bạn luôn ngập tràn sắc màu tươi mới.",
      romanticEnergy: "Bến Đỗ Hoàng Kim — ấm áp, thủy chung và an yên",
    },
  },
};

interface ZodiacNuance {
  personalityTrait: string;
  destinyTip: string;
  careerStrength: string;
  careerWatchOut: string;
  careerFocus: string;
  loveStyleAddendum: string;
  loveAdviceAddendum: string;
}

const ZODIAC_NUANCE_BY_BRANCH: Record<string, ZodiacNuance> = {
  Tý: {
    personalityTrait:
      "Khí chất tuổi Tý (Chuột) mang thêm sự nhanh nhạy, ứng biến linh hoạt và khả năng quan sát thời cuộc cực sắc bén.",
    destinyTip:
      "Tận dụng đầu óc nhạy bén để tích lũy nguồn lực sớm, tránh phân tán sức lực vào quá nhiều mục tiêu nhỏ lẻ.",
    careerStrength:
      "Tuổi Tý cực nhạy với cơ hội thị trường, giỏi xoay xở tình huống bất ngờ và tối ưu nguồn lực",
    careerWatchOut:
      "Tránh ôm đồm nhiều đầu việc song song làm giảm độ sâu của dự án trọng điểm",
    careerFocus: "tập trung mũi nhọn vào một chiến lược cốt lõi",
    loveStyleAddendum:
      "Sắc thái tuổi Tý giúp bạn tinh tế đọc vị cảm xúc người thương và luôn biết cách tạo bầu không khí gần gũi, ấm áp.",
    loveAdviceAddendum:
      "Chia sẻ thẳng thắn thay vì giữ suy tư trong lòng sẽ giúp đối phương cảm thấy được tin cậy trọn vẹn.",
  },
  Sửu: {
    personalityTrait:
      "Khí chất tuổi Sửu (Trâu) bồi đắp thêm đức tính bền bỉ, trầm ổn, trọng chữ tín và sức chịu đựng hiếm có trước thử thách.",
    destinyTip:
      "Kiên trì là vũ khí mạnh nhất của bạn — chỉ cần mở lòng đón nhận công nghệ và góc nhìn mới, thành tựu hậu vận sẽ vô cùng vững chắc.",
    careerStrength:
      "Tuổi Sửu làm việc chắc chắn, bền bỉ đến cùng và tạo dựng uy tín chuyên môn rất khó thay thế",
    careerWatchOut:
      "Đừng quá bảo thủ với lối làm cũ khi môi trường đã mở ra phương pháp tối ưu hơn",
    careerFocus: "xây dựng tài sản tri thức và uy tín bền vững theo năm tháng",
    loveStyleAddendum:
      "Nét chân thành của tuổi Sửu khiến bạn yêu chậm mà sâu, đã thương ai là dốc lòng bảo bọc và thủy chung bền chặt.",
    loveAdviceAddendum:
      "Dành thêm những lời khen dịu dàng và cử chỉ lãng mạn nhỏ mỗi ngày sẽ sưởi ấm tổ ấm thêm rạng rỡ.",
  },
  Dần: {
    personalityTrait:
      "Khí chất tuổi Dần (Hổ) thổi bùng bản lĩnh tiên phong, tinh thần nghĩa hiệp và khát vọng chinh phục những đỉnh cao xứng tầm.",
    destinyTip:
      "Biết lúc tiến công quyết liệt và lúc lùi lại lắng nghe quân sư sẽ giúp bản lĩnh tuổi Dần đạt đến độ chín muồi viên mãn.",
    careerStrength:
      "Tuổi Dần sở hữu khí chất dẫn dắt tự nhiên, dám nhận trọng trách khó và khai mở hướng đi mới",
    careerWatchOut:
      "Kiểm soát cái tôi quyết liệt khi làm việc nhóm để quy tụ thêm nhiều cộng sự tài năng",
    careerFocus: "dẫn dắt bằng tầm nhìn rõ ràng kết hợp sự lắng nghe thấu tình đạt lý",
    loveStyleAddendum:
      "Bản lĩnh tuổi Dần mang đến sức hút mạnh mẽ, yêu cuồng nhiệt và luôn muốn che chở người thương trước mọi sóng gió.",
    loveAdviceAddendum:
      "Học cách nhường nhau một bước trong những chuyện nhỏ sẽ giúp tình yêu vừa mãnh liệt vừa bình yên dài lâu.",
  },
  Mão: {
    personalityTrait:
      "Khí chất tuổi Mão (Mèo) ban tặng phong thái thanh lịch, trực giác tinh tế, khéo léo trong đối nhân xử thế và gu thẩm mỹ giàu chiều sâu.",
    destinyTip:
      "Sự mềm mại uyển chuyển chính là điểm mạnh giúp bạn hóa giải va chạm; kết hợp thêm quyết đoán đúng lúc sẽ mở rộng đại cát.",
    careerStrength:
      "Tuổi Mão có mắt thẩm mỹ sắc sảo, giao tiếp khéo léo và dễ tạo thiện cảm bền vững với đối tác",
    careerWatchOut:
      "Tránh do dự quá lâu trước bước ngoặt quan trọng vì lo ngại làm phật lòng người xung quanh",
    careerFocus: "biến gu tinh tế và nghệ thuật kết nối thành lợi thế cạnh tranh riêng biệt",
    loveStyleAddendum:
      "Duyên dáng và nhạy cảm như bản tính tuổi Mão, bạn trân trọng sự dịu dàng, không gian tinh tế và những rung động sâu lắng.",
    loveAdviceAddendum:
      "Nói rõ ranh giới và nhu cầu cảm xúc của mình sẽ giúp mối quan hệ luôn nhẹ nhàng, công bằng và ấm áp.",
  },
  Thìn: {
    personalityTrait:
      "Khí chất tuổi Thìn (Rồng) toát lên tầm vóc phóng khoáng, hoài bão lớn lao, tự tin và khả năng tạo sức ảnh hưởng mạnh mẽ quanh mình.",
    destinyTip:
      "Nuôi dưỡng tầm nhìn xa nhưng luôn chăm chút nền tảng thực tế từng bước sẽ giúp vận thế tuổi Thìn bay cao vững vàng.",
    careerStrength:
      "Tuổi Thìn mang tư duy lớn, giàu khát vọng bứt phá và biết truyền cảm hứng mạnh mẽ cho tập thể",
    careerWatchOut:
      "Chú trọng tiểu tiết vận hành và quản trị rủi ro để ý tưởng lớn luôn chạm đất thành công",
    careerFocus: "kết hợp tầm nhìn đột phá cùng đội ngũ thực thi kỷ luật",
    loveStyleAddendum:
      "Trái tim hào sảng của tuổi Thìn yêu hết mình, đầy tự hào và luôn mong cùng người thương xây dựng cuộc sống rực rỡ.",
    loveAdviceAddendum:
      "Lắng nghe những mong muốn giản dị của đối phương sẽ giúp tình yêu thêm gần gũi và sâu sắc.",
  },
  Tỵ: {
    personalityTrait:
      "Khí chất tuổi Tỵ (Rắn) mang chiều sâu trí tuệ, sự điềm tĩnh sắc sảo, trực giác chuẩn xác và phong thái tự chủ đầy cuốn hút.",
    destinyTip:
      "Phát huy khả năng nhìn xa trông rộng kết hợp chia sẻ cởi mở với người tin cậy sẽ giúp quý nhân tự tìm đến nâng đỡ.",
    careerStrength:
      "Tuổi Tỵ phân tích chiến lược thấu đáo, giữ bình tĩnh trước biến động và ra đòn cực kỳ chuẩn xác",
    careerWatchOut:
      "Đừng giữ quá nhiều kế hoạch một mình — mở rộng cộng tác tin cậy giúp nhân đôi tốc độ thành công",
    careerFocus: "đầu tư vào chiều sâu chuyên môn và các quyết định chiến lược dài hạn",
    loveStyleAddendum:
      "Sức hút trầm lắng của tuổi Tỵ tạo nên tình yêu sâu nặng, tinh tế và hết mực trung thành một khi đã trao trọn niềm tin.",
    loveAdviceAddendum:
      "Chủ động mở lòng chia sẻ cảm xúc thay vì thử thách đối phương trong im lặng sẽ giúp hai trái tim thêm đồng điệu.",
  },
  Ngọ: {
    personalityTrait:
      "Khí chất tuổi Ngọ (Ngựa) tràn đầy sinh lực tự do, tinh thần nhiệt thành, năng động và khả năng lan tỏa năng lượng tích cực rất tự nhiên.",
    destinyTip:
      "Giữ nhịp chạy đường dài bền bỉ thay vì đốt sức quá nhanh trong giai đoạn đầu sẽ giúp bạn về đích huy hoàng.",
    careerStrength:
      "Tuổi Ngọ hành động nhanh nhạy, giàu tinh thần xông pha và tỏa sáng trong môi trường năng động",
    careerWatchOut:
      "Rèn thêm tính kiên nhẫn ở giai đoạn hoàn thiện để không bỏ dở khi thành quả đã ở rất gần",
    careerFocus: "duy trì kỷ luật đều đặn cho những mục tiêu mang lại giá trị đường dài",
    loveStyleAddendum:
      "Tình yêu của tuổi Ngọ rạng rỡ, chân thành và giàu trải nghiệm — bạn mang đến tiếng cười cùng cảm giác tự do tươi mới.",
    loveAdviceAddendum:
      "Vun đắp những khoảnh khắc lắng đọng bên nhau giúp ngọn lửa đam mê chuyển hóa thành sự gắn kết bền chặt.",
  },
  Mùi: {
    personalityTrait:
      "Khí chất tuổi Mùi (Dê) giàu lòng nhân hậu, óc sáng tạo nghệ thuật, sự ôn hòa tinh tế và khả năng hàn gắn cảm xúc rất đáng quý.",
    destinyTip:
      "Giữ trái tim thiện lành song song với bản lĩnh tự tin bảo vệ giá trị bản thân sẽ giúp đường đời của bạn ngày càng hanh thông.",
    careerStrength:
      "Tuổi Mùi giàu năng lực sáng tạo nhân văn, giỏi chăm chút trải nghiệm và kết nối tập thể hòa thuận",
    careerWatchOut:
      "Mạnh dạn khẳng định quan điểm và giá trị của mình thay vì lùi bước quá sớm trước áp lực",
    careerFocus: "phát huy tài năng thẩm mỹ, chăm sóc con người và xây dựng giá trị bền lâu",
    loveStyleAddendum:
      "Sự dịu dàng và chu đáo của tuổi Mùi biến bạn thành người bạn đời ấm áp, luôn đặt sự bình yên của người thương lên trên hết.",
    loveAdviceAddendum:
      "Cân bằng giữa cho đi và đón nhận để tâm hồn bạn luôn được nâng niu trọn vẹn trong tình yêu.",
  },
  Thân: {
    personalityTrait:
      "Khí chất tuổi Thân (Khỉ) nổi bật với trí tuệ linh hoạt, óc hài hước duyên dáng, tài ứng biến sắc sảo và khả năng học nhanh hiếm thấy.",
    destinyTip:
      "Gắn sự thông minh lanh lợi với lòng kiên trì theo đuổi một lĩnh vực mũi nhọn sẽ biến tài hoa thành thành tựu lớn.",
    careerStrength:
      "Tuổi Thân giải quyết bài toán phức tạp cực nhanh, giàu sáng kiến mới mẻ và giỏi đàm phán linh hoạt",
    careerWatchOut:
      "Tránh chủ quan hoặc nhanh chán khi công việc bước vào giai đoạn cần sự tỉ mỉ lặp lại",
    careerFocus: "chọn đúng sân chơi đòi hỏi sáng tạo và theo đuổi đến tầm chuyên gia hàng đầu",
    loveStyleAddendum:
      "Năng lượng thông minh, dí dỏm của tuổi Thân khiến tình yêu luôn thú vị, đầy những cuộc trò chuyện cuốn hút và sẻ chia.",
    loveAdviceAddendum:
      "Thể hiện sự kiên định và lắng nghe sâu hơn trong những lúc nghiêm túc sẽ mang lại cảm giác an tâm tuyệt đối cho người thương.",
  },
  Dậu: {
    personalityTrait:
      "Khí chất tuổi Dậu (Gà) mang tinh thần kỷ luật, sự chỉn chu sắc nét, thẳng thắn chính trực và con mắt đánh giá vấn đề cực tinh tường.",
    destinyTip:
      "Kết hợp chuẩn mực khắt khe trong công việc cùng thái độ mềm mại, bao dung với con người sẽ mở ra nhiều nhân duyên quý.",
    careerStrength:
      "Tuổi Dậu tổ chức công việc khoa học, chú trọng chất lượng hoàn mỹ và giữ uy tín rất cao",
    careerWatchOut:
      "Tiết chế sự cầu toàn và lời góp ý quá thẳng để cộng sự cảm thấy được khích lệ hơn",
    careerFocus: "chuẩn hóa quy trình, nâng tầm chất lượng và xây dựng thương hiệu cá nhân sắc nét",
    loveStyleAddendum:
      "Chân thành và chu toàn như nét đẹp tuổi Dậu, bạn thể hiện tình yêu qua sự chăm lo thiết thực và lòng chung thủy rõ ràng.",
    loveAdviceAddendum:
      "Dịu dàng với những khuyết điểm nhỏ của nhau sẽ giúp tổ ấm luôn ngập tràn tiếng cười và sự ấm áp.",
  },
  Tuất: {
    personalityTrait:
      "Khí chất tuổi Tuất (Chó) đề cao nghĩa khí, lòng trung thành son sắt, tinh thần trách nhiệm cao và trực giác nhạy bén phân biệt đúng sai.",
    destinyTip:
      "Tin vào trực giác chính trực của mình nhưng cũng cho phép bản thân thả lỏng lo âu để đón nhận phúc khí nhẹ nhàng hơn.",
    careerStrength:
      "Tuổi Tuất tận tâm, trung thực, luôn bảo vệ lợi ích chung và được lãnh đạo lẫn đồng nghiệp tin cậy tuyệt đối",
    careerWatchOut:
      "Học cách ủy quyền và giảm bớt lo xa quá mức để giữ tinh thần sáng suốt dài lâu",
    careerFocus: "xây dựng mối quan hệ đối tác dài hạn dựa trên chữ tín và sự minh bạch",
    loveStyleAddendum:
      "Tình yêu của tuổi Tuất là bến đỗ an toàn, chân thật và thủy chung — một khi đã gắn bó là luôn kề vai sát cánh.",
    loveAdviceAddendum:
      "Tin tưởng vào hạnh phúc hiện tại và chia sẻ những điều khiến bạn bận tâm sẽ giúp tình cảm càng thêm bền vững.",
  },
  Hợi: {
    personalityTrait:
      "Khí chất tuổi Hợi (Lợn) mang phúc khí ôn hậu, tấm lòng rộng lượng, tâm hồn chân thành và khả năng thu hút nhân duyên cát lành tự nhiên.",
    destinyTip:
      "Giữ nét thiện lương chân thành đi đôi với sự tỉnh táo khi chọn bạn đồng hành và đối tác tài chính sẽ giúp phúc lộc ngày càng viên mãn.",
    careerStrength:
      "Tuổi Hợi tạo dựng môi trường hợp tác thân thiện, kiên trì tích lũy và thường gặp quý nhân đúng thời điểm",
    careerWatchOut:
      "Cần tỉnh táo thẩm định cam kết tài chính và tránh cả tin trước những lời hứa thiếu căn cứ",
    careerFocus: "nuôi dưỡng mạng lưới quan hệ chất lượng và phát triển sự nghiệp bền chắc",
    loveStyleAddendum:
      "Trái tim ấm áp, bao dung của tuổi Hợi mang đến tình yêu ngọt ngào, bình dị mà vô cùng sâu sắc, giàu hơi ấm gia đình.",
    loveAdviceAddendum:
      "Đừng ngần ngại bày tỏ mong ước riêng của mình để cả hai cùng nâng đỡ và chăm chút hạnh phúc song hành.",
  },
};

export function calculateDestinyProfile(params: {
  fullName?: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  gender: "nam" | "nu";
  referenceYear?: number;
}): DestinyProfile {
  const safe = clampSolarDate(params.year, params.month, params.day);
  const safeHour = Math.min(23, Math.max(0, Math.trunc(params.hour) || 0));
  const fullName = params.fullName?.trim() || "Quý Hữu Duyên";
  const gender = params.gender;

  const solar = Solar.fromYmdHms(safe.year, safe.month, safe.day, safeHour, 0, 0);
  const lunar = solar.getLunar();

  const rawLunarMonth = lunar.getMonth();
  const isLeap = rawLunarMonth < 0;
  const lunarMonth = Math.abs(rawLunarMonth);
  const lunarDay = lunar.getDay();
  const lunarYear = lunar.getYear();

  const refYear =
    typeof params.referenceYear === "number" && Number.isFinite(params.referenceYear)
      ? Math.trunc(params.referenceYear)
      : new Date().getFullYear();
  const solarAge = Math.max(0, refYear - safe.year);
  // Traditional Vietnamese Tuổi Mụ (lunar age)
  const lunarAge = Math.max(1, refYear - lunarYear + 1);

  const yearGanZhi = translateGanZhi(lunar.getYearInGanZhi());
  const monthGanZhi = translateGanZhi(lunar.getMonthInGanZhi());
  const dayGanZhi = translateGanZhi(lunar.getDayInGanZhi());
  const hourGanZhi = translateGanZhi(lunar.getTimeInGanZhi());

  const zodiacBranch = translateZhi(lunar.getYearZhi());
  const zodiacAnimal = ZODIAC_BY_ZHI_VI[zodiacBranch] ?? "Rồng";

  const naYinInfo = translateNaYin(lunar.getYearNaYin());
  const cungPhi = calculateCungPhi(lunarYear, gender);
  const palette = ELEMENT_PALETTE[naYinInfo.element];
  const branchNuance = ZODIAC_NUANCE_BY_BRANCH[zodiacBranch];

  const personalitySummary = `Tuổi ${yearGanZhi} (con giáp ${zodiacAnimal}) mang bản mệnh ${naYinInfo.nameVi} thuộc hành ${naYinInfo.element}, cung ${cungPhi.name} (${cungPhi.group}). ${palette.personality}${branchNuance ? ` ${branchNuance.personalityTrait}` : ""}`;

  const destinyAdvice = `${palette.advice}${branchNuance ? ` ${branchNuance.destinyTip}` : ""}`;

  return {
    fullName,
    gender,
    solarDateStr: formatDateDMY(safe.day, safe.month, safe.year),
    lunarDateStr: formatLunarDateStr(lunarDay, lunarMonth, lunarYear, isLeap),
    solarAge,
    lunarAge,
    yearGanZhi,
    monthGanZhi,
    dayGanZhi,
    hourGanZhi,
    zodiacAnimal,
    zodiacBranch,
    naYin: naYinInfo.nameVi,
    naYinMeaning: naYinInfo.meaning,
    element: naYinInfo.element,
    cungMenh: `${cungPhi.name} (${cungPhi.element}) — ${cungPhi.group}`,
    favorableColors: palette.favorableColors,
    neutralColors: palette.neutralColors,
    unfavorableColors: palette.unfavorableColors,
    luckyNumbers: palette.luckyNumbers,
    luckyDirections: cungPhi.luckyDirections,
    personalitySummary,
    destinyAdvice,
  };
}

// ============================================================================
// Career, Love & Eastern Compatibility Analysis
// ============================================================================

const TAM_HOP_GROUPS: { branches: string[]; name: string }[] = [
  { branches: ["Thân", "Tý", "Thìn"], name: "Tam Hợp Thủy Cục (Thân - Tý - Thìn)" },
  { branches: ["Dần", "Ngọ", "Tuất"], name: "Tam Hợp Hỏa Cục (Dần - Ngọ - Tuất)" },
  { branches: ["Hợi", "Mão", "Mùi"], name: "Tam Hợp Mộc Cục (Hợi - Mão - Mùi)" },
  { branches: ["Tỵ", "Dậu", "Sửu"], name: "Tam Hợp Kim Cục (Tỵ - Dậu - Sửu)" },
];

const NHI_HOP_PAIRS: [string, string][] = [
  ["Tý", "Sửu"],
  ["Dần", "Hợi"],
  ["Mão", "Tuất"],
  ["Thìn", "Dậu"],
  ["Tỵ", "Thân"],
  ["Ngọ", "Mùi"],
];

const TU_HANH_XUNG_GROUPS: string[][] = [
  ["Tý", "Ngọ", "Mão", "Dậu"],
  ["Dần", "Thân", "Tỵ", "Hợi"],
  ["Thìn", "Tuất", "Sửu", "Mùi"],
];

const LUC_XUNG_PAIRS: [string, string][] = [
  ["Tý", "Ngọ"],
  ["Mão", "Dậu"],
  ["Dần", "Thân"],
  ["Tỵ", "Hợi"],
  ["Thìn", "Tuất"],
  ["Sửu", "Mùi"],
];

const THIEN_CAN_HOP: [string, string][] = [
  ["Giáp", "Kỷ"],
  ["Ất", "Canh"],
  ["Bính", "Tân"],
  ["Đinh", "Nhâm"],
  ["Mậu", "Quý"],
];

const THIEN_CAN_XUNG: [string, string][] = [
  ["Giáp", "Canh"],
  ["Ất", "Tân"],
  ["Bính", "Nhâm"],
  ["Đinh", "Quý"],
];

const TUONG_SINH_NEXT: Record<ElementType, ElementType> = {
  Kim: "Thủy",
  Thủy: "Mộc",
  Mộc: "Hỏa",
  Hỏa: "Thổ",
  Thổ: "Kim",
};

const TUONG_KHAC_TARGET: Record<ElementType, ElementType> = {
  Kim: "Mộc",
  Mộc: "Thổ",
  Thổ: "Thủy",
  Thủy: "Hỏa",
  Hỏa: "Kim",
};

function hasPair(pairs: [string, string][], a: string, b: string): boolean {
  return pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function evaluateCompatibility(
  selfProfile: DestinyProfile,
  partnerProfile: DestinyProfile
): CompatibilityAnalysis {
  const b1 = selfProfile.zodiacBranch;
  const b2 = partnerProfile.zodiacBranch;
  const g1 = selfProfile.yearGanZhi.split(" ")[0] ?? "";
  const g2 = partnerProfile.yearGanZhi.split(" ")[0] ?? "";

  // 1. Tam Hợp (mutually exclusive with Nhị Hợp)
  const tamHopGroup =
    b1 !== b2
      ? TAM_HOP_GROUPS.find(
          (g) => g.branches.includes(b1) && g.branches.includes(b2)
        )
      : undefined;
  const tamHopStatus = tamHopGroup
    ? {
        matched: true,
        label: "Tam Hợp Đại Cát",
        score: 22,
        detail: `Tuổi ${b1} và ${b2} thuộc bộ ${tamHopGroup.name} — đồng thanh tương ứng, rất dễ thấu hiểu và nâng đỡ nhau vươn xa.`,
      }
    : {
        matched: false,
        label: b1 === b2 ? "Đồng Địa Chi" : "Không thuộc Tam Hợp",
        score: b1 === b2 ? 12 : 6,
        detail:
          b1 === b2
            ? `Hai tuổi cùng Địa Chi ${b1} nên dễ chia sẻ nhịp sống tương đồng và thấu cảm tâm tư nhau.`
            : `Hai tuổi ${b1} và ${b2} không nằm trong cùng bộ Tam Hợp, tuy nhiên vẫn có thể hòa hợp rất tốt nhờ các yếu tố khác.`,
      };

  // 2. Nhị Hợp (Lục Hợp)
  const isNhiHop = hasPair(NHI_HOP_PAIRS, b1, b2);
  const nhiHopStatus = isNhiHop
    ? {
        matched: true,
        label: "Nhị Hợp Lục Cát",
        score: 20,
        detail: `Cặp Địa Chi ${b1} - ${b2} nằm trong Lục Hợp — mang lại duyên lành gắn kết âm thầm, bổ trợ sâu sắc trong tình cảm và gia đạo.`,
      }
    : {
        matched: false,
        label: "Bình Hòa",
        score: 6,
        detail: `Địa Chi ${b1} và ${b2} không thuộc cặp Lục Hợp trực tiếp nhưng hoàn toàn không tạo lực cản tự nhiên.`,
      };

  // 3. Tứ Hành Xung / Lục Xung
  // Note: Dần–Hợi and Tỵ–Thân belong to the same Tứ Hành Xung group (Dần-Thân-Tỵ-Hợi)
  // YET are canonical Lục Hợp (Nhị Hợp) pairs — in Vietnamese tử vi, Nhị Hợp hóa giải xung!
  const isLucXung = hasPair(LUC_XUNG_PAIRS, b1, b2);
  const isSameTuHanhXung =
    b1 !== b2 &&
    TU_HANH_XUNG_GROUPS.some((grp) => grp.includes(b1) && grp.includes(b2));

  const tuHanhXungStatus = isLucXung
    ? {
        matched: true,
        label: "Lục Xung (Tứ Hành Xung trực diện)",
        score: -10,
        detail: `Cặp ${b1} - ${b2} nằm đối xứng trực tiếp trong Tứ Hành Xung nên cá tính thường trái ngược. Nếu biết lắng nghe và tôn trọng sự khác biệt, hai người lại có thể bù trừ cho nhau rất tốt.`,
      }
    : isSameTuHanhXung && isNhiHop
      ? {
          matched: false,
          label: "Nhị Hợp hóa giải Tứ Hành Xung",
          score: 10,
          detail: `Tuy cùng nằm trong tứ trụ Dần – Thân – Tỵ – Hợi nhưng cặp ${b1} - ${b2} lại thuộc Lục Hợp (Nhị Hợp) — cát khí tương hợp hóa giải hoàn toàn xung khắc, giúp hai tuổi càng gắn bó càng ăn ý.`,
        }
      : isSameTuHanhXung
        ? {
            matched: true,
            label: "Thuộc nhóm Tứ Hành Xung (nhẹ)",
            score: -4,
            detail: `Tuổi ${b1} và ${b2} nằm cùng nhóm Tứ Hành Xung nhưng không xung khắc trực diện — chỉ cần tiết chế cái tôi khi tranh luận sẽ giữ được hòa khí êm ấm.`,
          }
        : {
            matched: false,
            label: "Không phạm Tứ Hành Xung",
            score: 14,
            detail: `Tuổi ${b1} và ${b2} hoàn toàn không phạm Tứ Hành Xung, tạo nền tảng bình an và ít xung đột vô cớ trong chung sống.`,
          };

  // 4. Ngũ Hành Bản Mệnh
  const e1 = selfProfile.element;
  const e2 = partnerProfile.element;
  let nguHanhRelation: "Tương Sinh" | "Bình Hòa" | "Tương Khắc" = "Bình Hòa";
  let nguHanhScore = 24;
  let nguHanhDetail = `Hai bản mệnh cùng hành ${e1} (Bình Hòa) — dễ đồng điệu về quan điểm sống và chia sẻ chung nhịp điệu phát triển.`;

  if (TUONG_SINH_NEXT[e1] === e2) {
    nguHanhRelation = "Tương Sinh";
    nguHanhScore = 34;
    nguHanhDetail = `Mệnh ${e1} (${selfProfile.naYin}) tương sinh cho mệnh ${e2} (${partnerProfile.naYin}) — nguồn năng lượng nuôi dưỡng tuyệt đẹp, giúp cả hai càng gắn bó càng thêm vượng khí.`;
  } else if (TUONG_SINH_NEXT[e2] === e1) {
    nguHanhRelation = "Tương Sinh";
    nguHanhScore = 34;
    nguHanhDetail = `Mệnh ${e2} (${partnerProfile.naYin}) tương sinh nâng đỡ mệnh ${e1} (${selfProfile.naYin}) — nhân duyên cát lành, tiếp thêm phúc khí và điểm tựa vững vàng.`;
  } else if (TUONG_KHAC_TARGET[e1] === e2 || TUONG_KHAC_TARGET[e2] === e1) {
    nguHanhRelation = "Tương Khắc";
    nguHanhScore = 10;
    nguHanhDetail = `Hành ${e1} (${selfProfile.naYin}) và hành ${e2} (${partnerProfile.naYin}) có thế Tương Khắc về Ngũ Hành — đôi khi khác biệt trong cách nhìn nhận vấn đề, cần lấy sự bao dung và thấu hiểu làm cầu nối hóa giải.`;
  }

  // 5. Thiên Can
  const isCanHop = hasPair(THIEN_CAN_HOP, g1, g2);
  const isCanXung = hasPair(THIEN_CAN_XUNG, g1, g2);
  const thienCanStatus = isCanHop
    ? {
        label: `Thiên Can Tương Hợp (${g1} - ${g2})`,
        score: 20,
        detail: `Hai Thiên Can ${g1} và ${g2} hợp hóa cát lành — dễ tìm được tiếng nói chung trong tư duy, mục tiêu và các quyết định lớn.`,
      }
    : isCanXung
      ? {
          label: `Thiên Can Tương Xung (${g1} - ${g2})`,
          score: 6,
          detail: `Thiên Can ${g1} và ${g2} hơi khắc khẩu khi tranh luận — giữ giọng điệu mềm mỏng và minh bạch sẽ hóa giải dễ dàng.`,
        }
      : {
          label: `Thiên Can Bình Hòa (${g1} - ${g2})`,
          score: 14,
          detail: `Thiên Can ${g1} và ${g2} ở trạng thái cân bằng, tôn trọng lẫn nhau và thuận lợi xây dựng sự đồng thuận lâu dài.`,
        };

  // Transparent additive total score (naturally in [18..96], strictly bounded 0..100)
  const rawTotal =
    tamHopStatus.score +
    nhiHopStatus.score +
    tuHanhXungStatus.score +
    nguHanhScore +
    thienCanStatus.score;
  const totalScore = Math.min(100, Math.max(0, Math.round(rawTotal)));

  let ratingLabel: string;
  let overallAdvice: string;
  if (totalScore >= 85) {
    ratingLabel = "Thiên Tác Chi Hợp — Rất Hòa Hợp";
    overallAdvice = `Cặp tuổi ${selfProfile.yearGanZhi} (${selfProfile.naYin}) và ${partnerProfile.yearGanZhi} (${partnerProfile.naYin}) hội tụ nhiều cát khí về cả Bản Mệnh lẫn Can Chi. Hãy trân trọng duyên lành này bằng sự chân thành và đồng lòng — càng đi đường dài, tình cảm và tài lộc càng thăng hoa viên mãn.`;
  } else if (totalScore >= 72) {
    ratingLabel = "Cát Lành — Bổ Trợ Tốt Cho Nhau";
    overallAdvice = `Mối nhân duyên giữa ${selfProfile.yearGanZhi} và ${partnerProfile.yearGanZhi} có nền tảng vững vàng cùng nhiều điểm cộng hưởng tích cực. Chỉ cần duy trì thói quen trò chuyện cởi mở, hai bạn sẽ tạo nên tổ ấm ấm áp và sự nghiệp song hành khởi sắc.`;
  } else if (totalScore >= 56) {
    ratingLabel = "Khá Hài Hòa — Cần Thấu Hiểu";
    overallAdvice = `Sự kết hợp giữa ${selfProfile.naYin} và ${partnerProfile.naYin} mang cả điểm đồng điệu lẫn vài khác biệt thú vị. Khi biết nhường nhịn đúng lúc và trân trọng góc nhìn của đối phương, mối quan hệ sẽ ngày càng bền chặt.`;
  } else {
    ratingLabel = "Nhiều Thử Thách — Lấy Tâm Hóa Giải";
    overallAdvice = `Can Chi và Ngũ Hành giữa ${selfProfile.yearGanZhi} và ${partnerProfile.yearGanZhi} có một số điểm trái ngược đòi hỏi sự kiên nhẫn lớn hơn. Trong Đông phương học, đức năng thắng số — sự bao dung, tôn trọng ranh giới và chọn thời điểm cát lành sẽ hóa giải hầu hết xung khắc.`;
  }

  return {
    partnerProfile,
    totalScore,
    ratingLabel,
    tamHopStatus,
    nhiHopStatus,
    tuHanhXungStatus,
    nguHanhStatus: {
      relation: nguHanhRelation,
      score: nguHanhScore,
      detail: nguHanhDetail,
    },
    thienCanStatus,
    overallAdvice,
  };
}

export function calculateCareerAndLove(params: {
  year: number;
  month: number;
  day: number;
  gender: "nam" | "nu";
  partnerBirthYear?: number;
  referenceYear?: number;
}): CareerLoveResult {
  const profile = calculateDestinyProfile({
    year: params.year,
    month: params.month,
    day: params.day,
    hour: 12,
    gender: params.gender,
    referenceYear: params.referenceYear,
  });

  const palette = ELEMENT_PALETTE[profile.element];
  const branchNuance = ZODIAC_NUANCE_BY_BRANCH[profile.zodiacBranch];

  const careerOrientation = {
    idealFields: palette.career.idealFields,
    strengths: branchNuance
      ? [...palette.career.strengths, branchNuance.careerStrength]
      : palette.career.strengths,
    watchOuts: branchNuance
      ? [...palette.career.watchOuts, branchNuance.careerWatchOut]
      : palette.career.watchOuts,
    goldenAdvice: branchNuance
      ? `${palette.career.goldenAdvice} Với khí chất tuổi ${profile.yearGanZhi} (${profile.naYin}), hãy ưu tiên ${branchNuance.careerFocus}.`
      : palette.career.goldenAdvice,
    elementRole: `${palette.career.elementRole} · ${profile.naYin}`,
  };

  const loveOrientation = {
    loveStyle: branchNuance
      ? `${palette.love.loveStyle} ${branchNuance.loveStyleAddendum}`
      : palette.love.loveStyle,
    idealPartnerTraits: palette.love.idealPartnerTraits,
    relationshipAdvice: branchNuance
      ? `${palette.love.relationshipAdvice} ${branchNuance.loveAdviceAddendum}`
      : palette.love.relationshipAdvice,
    romanticEnergy: palette.love.romanticEnergy,
  };

  let compatibility: CompatibilityAnalysis | undefined;

  if (
    typeof params.partnerBirthYear === "number" &&
    Number.isFinite(params.partnerBirthYear) &&
    params.partnerBirthYear >= 1900 &&
    params.partnerBirthYear <= 2100
  ) {
    // Mid-year date guarantees lunar year strictly matches partnerBirthYear
    const partnerProfile = calculateDestinyProfile({
      fullName: `Người tuổi ${Math.trunc(params.partnerBirthYear)}`,
      year: Math.trunc(params.partnerBirthYear),
      month: 6,
      day: 15,
      hour: 12,
      gender: params.gender === "nam" ? "nu" : "nam",
      referenceYear: params.referenceYear,
    });
    compatibility = evaluateCompatibility(profile, partnerProfile);
  }

  return {
    profile,
    careerOrientation,
    loveOrientation,
    compatibility,
  };
}

// ============================================================================
// Vietnamese Holidays & Accurate Multi-Year Countdown
// ============================================================================

interface HolidaySpec {
  id: string;
  name: string;
  type: "Âm lịch" | "Dương lịch";
  month: number;
  day: number;
  isLastDayOfMonth12?: boolean;
  category: "Đại lễ" | "Truyền thống" | "Văn hóa" | "Quốc lễ";
  significance: string;
  rituals: string[];
}

const VIETNAMESE_HOLIDAY_SPECS: HolidaySpec[] = [
  {
    id: "tet-nguyen-dan",
    name: "Tết Nguyên Đán (Mùng 1 Tết)",
    type: "Âm lịch",
    month: 1,
    day: 1,
    category: "Đại lễ",
    significance:
      "Khởi đầu linh thiêng nhất của năm mới Âm lịch — dịp sum vầy đoàn tụ gia đình, tri ân tổ tiên và cầu chúc một năm mới an khang thịnh vượng.",
    rituals: [
      "Lễ cúng gia tiên sáng Mùng 1",
      "Chúc Tết ông bà, cha mẹ và lì xì đầu xuân",
      "Xông đất, xuất hành hướng cát và đi lễ chùa cầu an",
    ],
  },
  {
    id: "tet-nguyen-tieu",
    name: "Tết Nguyên Tiêu (Rằm Tháng Giêng)",
    type: "Âm lịch",
    month: 1,
    day: 15,
    category: "Truyền thống",
    significance:
      "Đêm trăng tròn đầu tiên của năm mới mang ý nghĩa viên mãn — 'Lễ Phật quanh năm không bằng Rằm tháng Giêng'.",
    rituals: [
      "Dâng hương lễ Phật, cầu bình an và sao giải hạn",
      "Làm mâm cỗ cúng gia tiên ngày Rằm",
      "Thả hoa đăng và thưởng ngoạn đêm thơ Nguyên Tiêu",
    ],
  },
  {
    id: "tet-han-thuc",
    name: "Tết Hàn Thực",
    type: "Âm lịch",
    month: 3,
    day: 3,
    category: "Truyền thống",
    significance:
      "Nét đẹp văn hóa hướng về cội nguồn của người Việt vào mùng 3 tháng 3 Âm lịch, gắn liền với hương vị bánh trôi, bánh chay thanh khiết.",
    rituals: [
      "Cả nhà quây quần nặn bánh trôi, bánh chay",
      "Dâng bánh và hương hoa tưởng nhớ tổ tiên",
      "Dùng bữa sum họp thanh đạm cùng gia đình",
    ],
  },
  {
    id: "gio-to-hung-vuong",
    name: "Giỗ Tổ Hùng Vương",
    type: "Âm lịch",
    month: 3,
    day: 10,
    category: "Quốc lễ",
    significance:
      "Quốc lễ thiêng liêng tưởng nhớ công ơn dựng nước của các Vua Hùng — biểu tượng đoàn kết và đạo lý 'Uống nước nhớ nguồn' của dân tộc Việt Nam.",
    rituals: [
      "Dâng hương hướng về Đền Hùng (Phú Thọ)",
      "Dâng bánh chưng, bánh dày tưởng niệm Quốc Tổ",
      "Tham gia các hoạt động văn hóa dân gian truyền thống",
    ],
  },
  {
    id: "le-phat-dan",
    name: "Đại Lễ Phật Đản",
    type: "Âm lịch",
    month: 4,
    day: 15,
    category: "Văn hóa",
    significance:
      "Ngày kỷ niệm Đức Phật Thích Ca Mâu Ni đản sinh — lan tỏa thông điệp từ bi, trí tuệ, bình an và thiện lành khắp nhân gian.",
    rituals: [
      "Đi chùa làm lễ tắm Phật và nghe pháp thoại",
      "Ăn chay thanh tịnh, làm việc thiện nguyện",
      "Treo đèn hoa sen và thả hoa đăng cầu hòa bình",
    ],
  },
  {
    id: "tet-doan-ngo",
    name: "Tết Đoan Ngọ",
    type: "Âm lịch",
    month: 5,
    day: 5,
    category: "Truyền thống",
    significance:
      "Lễ truyền thống giữa mùa hạ (còn gọi là Tết diệt sâu bọ) đánh dấu thời điểm dương khí thịnh vượng, cầu mong mùa màng bội thu và sức khỏe dồi dào.",
    rituals: [
      "Thưởng thức cơm rượu nếp, bánh ú tro và trái cây đầu mùa",
      "Dâng lễ cúng tổ tiên buổi trưa giờ Ngọ",
      "Thanh lọc cơ thể và giữ gìn sức khỏe ngày chuyển tiết",
    ],
  },
  {
    id: "le-vu-lan",
    name: "Lễ Vu Lan Báo Hiếu (Rằm Tháng 7)",
    type: "Âm lịch",
    month: 7,
    day: 15,
    category: "Đại lễ",
    significance:
      "Mùa hiếu hạnh thiêng liêng tôn vinh công ơn sinh thành dưỡng dục của cha mẹ và tưởng niệm tổ tiên nhiều đời.",
    rituals: [
      "Nghi thức bông hồng cài áo tri ân cha mẹ",
      "Cúng Phật, cúng gia tiên và lễ cầu siêu",
      "Thăm hỏi, sum họp và gửi lời yêu thương tới đấng sinh thành",
    ],
  },
  {
    id: "tet-trung-thu",
    name: "Tết Trung Thu",
    type: "Âm lịch",
    month: 8,
    day: 15,
    category: "Đại lễ",
    significance:
      "Tết Đoàn Viên dưới ánh trăng tròn sáng nhất mùa thu — ngày hội lung linh của thiếu nhi và phút giây quây quần ấm áp của mọi gia đình.",
    rituals: [
      "Bày mâm ngũ quả, bánh nướng, bánh dẻo phá cỗ trông trăng",
      "Rước đèn ông sao và xem múa lân rộn ràng",
      "Thưởng trà, tặng bánh tri ân người thân và đối tác",
    ],
  },
  {
    id: "ong-cong-ong-tao",
    name: "Tết Ông Công Ông Táo",
    type: "Âm lịch",
    month: 12,
    day: 23,
    category: "Truyền thống",
    significance:
      "Mở đầu không khí Tết cổ truyền — lễ tiễn Táo Quân cưỡi cá chép về chầu trời báo cáo một năm bình an và cầu phúc lộc cho gia đạo.",
    rituals: [
      "Sửa soạn mâm cỗ cúng Táo Quân trước giờ Ngọ",
      "Phóng sinh cá chép tại sông hồ thanh sạch",
      "Dọn dẹp gian bếp và nhà cửa chuẩn bị đón Tết",
    ],
  },
  {
    id: "dem-giao-thua",
    name: "Đêm Giao Thừa (Tất Niên)",
    type: "Âm lịch",
    month: 12,
    day: 30,
    isLastDayOfMonth12: true,
    category: "Đại lễ",
    significance:
      "Khoảnh khắc chuyển giao thiêng liêng giữa năm cũ và năm mới — tiễn biệt muộn phiền đã qua, đón nhận vượng khí và hy vọng tinh khôi.",
    rituals: [
      "Bữa cơm Tất Niên đoàn tụ đầy đủ các thành viên",
      "Cúng Giao Thừa ngoài trời và trong nhà đúng thời khắc chuyển năm",
      "Hái lộc đầu xuân và gửi lời chúc tốt đẹp lúc 0 giờ",
    ],
  },
  {
    id: "tet-duong-lich",
    name: "Tết Dương Lịch",
    type: "Dương lịch",
    month: 1,
    day: 1,
    category: "Quốc lễ",
    significance:
      "Ngày đầu tiên của năm mới theo lịch quốc tế — dịp nhìn lại hành trình đã qua và khởi động những mục tiêu mới đầy hứng khởi.",
    rituals: [
      "Đếm ngược chào năm mới cùng người thân và bạn bè",
      "Lập kế hoạch và ước nguyện cho hành trình năm mới",
      "Nghỉ ngơi, du xuân ngắn ngày tái tạo năng lượng",
    ],
  },
  {
    id: "quoc-te-phu-nu",
    name: "Ngày Quốc Tế Phụ Nữ",
    type: "Dương lịch",
    month: 3,
    day: 8,
    category: "Văn hóa",
    significance:
      "Ngày tôn vinh vẻ đẹp, trí tuệ và những đóng góp quý giá của phái đẹp trong gia đình cũng như toàn xã hội.",
    rituals: [
      "Gửi hoa tươi, quà tặng và lời chúc yêu thương tới mẹ, vợ và đồng nghiệp nữ",
      "Tổ chức bữa tối ấm áp tôn vinh những người phụ nữ thân yêu",
    ],
  },
  {
    id: "giai-phong-mien-nam",
    name: "Ngày Giải Phóng Miền Nam",
    type: "Dương lịch",
    month: 4,
    day: 30,
    category: "Quốc lễ",
    significance:
      "Dấu mốc lịch sử hào hùng thống nhất non sông đất nước (30/04/1975), khơi dậy niềm tự hào dân tộc và tinh thần tri ân các thế hệ đi trước.",
    rituals: [
      "Treo cờ Tổ quốc trang trọng",
      "Tham quan di tích lịch sử và sum họp gia đình dịp nghỉ lễ",
    ],
  },
  {
    id: "quoc-te-lao-dong",
    name: "Ngày Quốc Tế Lao Động",
    type: "Dương lịch",
    month: 5,
    day: 1,
    category: "Quốc lễ",
    significance:
      "Ngày tôn vinh giá trị sức lao động sáng tạo của người lao động toàn cầu và là dịp nghỉ ngơi quý báu cùng gia đình.",
    rituals: [
      "Nghỉ ngơi, tái tạo năng lượng sau những tháng làm việc chăm chỉ",
      "Du lịch hoặc quây quần cùng người thân, bạn bè",
    ],
  },
  {
    id: "quoc-khanh",
    name: "Ngày Quốc Khánh Việt Nam",
    type: "Dương lịch",
    month: 9,
    day: 2,
    category: "Quốc lễ",
    significance:
      "Ngày kỷ niệm Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa (02/09/1945).",
    rituals: [
      "Treo cờ Tổ quốc khắp phố phường",
      "Tham dự các hoạt động kỷ niệm, văn nghệ và sum họp gia đình",
    ],
  },
  {
    id: "phu-nu-viet-nam",
    name: "Ngày Phụ Nữ Việt Nam",
    type: "Dương lịch",
    month: 10,
    day: 20,
    category: "Văn hóa",
    significance:
      "Ngày đặc biệt tri ân phẩm chất kiên cường, đảm đang và dịu dàng của phụ nữ Việt Nam qua bao thế hệ.",
    rituals: [
      "Tặng hoa, thiệp chúc mừng và dành thời gian trọn vẹn cho người phụ nữ yêu thương",
      "Tổ chức gặp mặt tri ân tại gia đình và nơi làm việc",
    ],
  },
  {
    id: "nha-giao-viet-nam",
    name: "Ngày Nhà Giáo Việt Nam",
    type: "Dương lịch",
    month: 11,
    day: 20,
    category: "Văn hóa",
    significance:
      "Ngày hội tôn vinh truyền thống 'Tôn sư trọng đạo' cao đẹp — tri ân những người lái đò thầm lặng gieo hạt tri thức.",
    rituals: [
      "Thăm hỏi, gửi hoa và lời tri ân tới thầy cô giáo cũ và hiện tại",
      "Tổ chức họp lớp ôn lại kỷ niệm dưới mái trường xưa",
    ],
  },
];

function resolveNextHolidayOccurrence(
  spec: HolidaySpec,
  refSolar: Solar
): VietnameseHoliday {
  const refYear = refSolar.getYear();
  const refLunarYear = refSolar.getLunar().getYear();

  let targetSolar: Solar;
  let actualLunarDay = spec.day;
  let actualLunarMonth = spec.month;
  let actualLunarYear = refLunarYear;
  let actualIsLeap = false;

  if (spec.type === "Dương lịch") {
    let candidate = Solar.fromYmd(refYear, spec.month, spec.day);
    if (candidate.subtract(refSolar) < 0) {
      candidate = Solar.fromYmd(refYear + 1, spec.month, spec.day);
    }
    targetSolar = candidate;
    const targetLunar = targetSolar.getLunar();
    const rawM = targetLunar.getMonth();
    actualIsLeap = rawM < 0;
    actualLunarMonth = Math.abs(rawM);
    actualLunarDay = targetLunar.getDay();
    actualLunarYear = targetLunar.getYear();
  } else {
    // Check adjacent lunar years so Jan/Feb boundary transitions are always exact
    let bestSolar: Solar | null = null;
    let bestDiff = Number.POSITIVE_INFINITY;
    let bestDay = spec.day;
    let bestLunarYear = refLunarYear;

    for (let ly = refLunarYear - 1; ly <= refLunarYear + 2; ly++) {
      let dayInLunarMonth = spec.day;
      if (spec.isLastDayOfMonth12) {
        const m12 = LunarMonth.fromYm(ly, 12);
        dayInLunarMonth = m12 ? m12.getDayCount() : 29;
      } else {
        const lm = LunarMonth.fromYm(ly, spec.month);
        if (lm) {
          dayInLunarMonth = Math.min(spec.day, lm.getDayCount());
        }
      }

      const lunarDate = Lunar.fromYmd(ly, spec.month, dayInLunarMonth);
      const s = lunarDate.getSolar();
      const diff = s.subtract(refSolar);
      if (diff >= 0 && diff < bestDiff) {
        bestDiff = diff;
        bestSolar = s;
        bestDay = dayInLunarMonth;
        bestLunarYear = ly;
      }
    }

    targetSolar = bestSolar ?? Lunar.fromYmd(refLunarYear + 1, spec.month, spec.day).getSolar();
    actualLunarDay = bestDay;
    actualLunarMonth = spec.month;
    actualLunarYear = bestLunarYear;
    actualIsLeap = false;
  }

  const daysRemaining = Math.max(0, targetSolar.subtract(refSolar));
  const dateLabel =
    spec.type === "Âm lịch"
      ? `${pad2(actualLunarDay)}/${pad2(actualLunarMonth)} Âm lịch`
      : `${pad2(spec.day)}/${pad2(spec.month)} Dương lịch`;

  return {
    id: spec.id,
    name: spec.name,
    type: spec.type,
    dateLabel,
    solarYear: targetSolar.getYear(),
    solarMonth: targetSolar.getMonth(),
    solarDay: targetSolar.getDay(),
    solarDateStr: formatDateDMY(
      targetSolar.getDay(),
      targetSolar.getMonth(),
      targetSolar.getYear()
    ),
    lunarDateStr: formatLunarDateStr(
      actualLunarDay,
      actualLunarMonth,
      actualLunarYear,
      actualIsLeap
    ),
    daysRemaining,
    isToday: daysRemaining === 0,
    category: spec.category,
    significance: spec.significance,
    rituals: spec.rituals,
  };
}

export function getVietnameseHolidays(referenceDate: Date = new Date()): {
  nextHoliday: VietnameseHoliday;
  holidays: VietnameseHoliday[];
} {
  const safeDate =
    referenceDate instanceof Date && Number.isFinite(referenceDate.getTime())
      ? referenceDate
      : new Date();
  const refSolar = Solar.fromYmd(
    safeDate.getFullYear(),
    safeDate.getMonth() + 1,
    safeDate.getDate()
  );

  const holidays = VIETNAMESE_HOLIDAY_SPECS.map((spec) =>
    resolveNextHolidayOccurrence(spec, refSolar)
  ).sort((a, b) => {
    if (a.daysRemaining !== b.daysRemaining) {
      return a.daysRemaining - b.daysRemaining;
    }
    return a.name.localeCompare(b.name, "vi");
  });

  return {
    nextHoliday: holidays[0],
    holidays,
  };
}
