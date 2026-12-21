declare module "lunar-javascript" {
  export interface JieQi {
    getName(): string;
    getSolar(): Solar;
    setName(name: string): void;
    setSolar(solar: Solar): void;
    isJie(): boolean;
    isQi(): boolean;
    toString(): string;
  }

  export type SolarTerm = JieQi;

  export class Solar {
    static readonly J2000: number;
    static fromYmd(year: number, month: number, day: number): Solar;
    static fromYmdHms(
      year: number,
      month: number,
      day: number,
      hour: number,
      minute: number,
      second: number
    ): Solar;
    static fromDate(date: Date): Solar;
    static fromJulianDay(julianDay: number): Solar;
    static fromBaZi(
      yearGanZhi: string,
      monthGanZhi: string,
      dayGanZhi: string,
      timeGanZhi: string,
      sect?: number,
      baseYear?: number
    ): Solar[];

    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getHour(): number;
    getMinute(): number;
    getSecond(): number;
    getWeek(): number;
    getWeekInChinese(): string;
    isLeapYear(): boolean;
    getFestivals(): string[];
    getOtherFestivals(): string[];
    getXingZuo(): string;
    getJulianDay(): number;
    getLunar(): Lunar;

    subtract(solar: Solar): number;
    subtractMinute(solar: Solar): number;
    isAfter(solar: Solar): boolean;
    isBefore(solar: Solar): boolean;

    nextYear(years: number): Solar;
    nextMonth(months: number): Solar;
    nextDay(days: number): Solar;
    nextWorkday(days: number): Solar;
    next(days: number, onlyWorkday?: boolean): Solar;
    nextHour(hours: number): Solar;

    toYmd(): string;
    toYmdHms(): string;
    toString(): string;
    toFullString(): string;
  }

  export class LunarTime {
    static fromYmdHms(
      lunarYear: number,
      lunarMonth: number,
      lunarDay: number,
      hour: number,
      minute: number,
      second: number
    ): LunarTime;

    getGanIndex(): number;
    getZhiIndex(): number;
    getGan(): string;
    getZhi(): string;
    getGanZhi(): string;
    getShengXiao(): string;
    getNaYin(): string;
    getTianShen(): string;
    getTianShenType(): string;
    getTianShenLuck(): string;
    getChong(): string;
    getSha(): string;
    getChongShengXiao(): string;
    getChongDesc(): string;
    getChongGan(): string;
    getChongGanTie(): string;
    getYi(): string[];
    getJi(): string[];
    getXun(): string;
    getXunKong(): string;
    getMinHm(): string;
    getMaxHm(): string;
    toString(): string;
  }

  export class LunarMonth {
    static fromYm(lunarYear: number, lunarMonth: number): LunarMonth | null;

    getIndex(): number;
    getGanIndex(): number;
    getZhiIndex(): number;
    getGan(): string;
    getZhi(): string;
    getGanZhi(): string;
    getYear(): number;
    getMonth(): number;
    getDayCount(): number;
    getFirstJulianDay(): number;
    isLeap(): boolean;
    next(n: number): LunarMonth | null;
    toString(): string;
  }

  export class LunarYear {
    static fromYear(lunarYear: number): LunarYear;

    getYear(): number;
    getGanIndex(): number;
    getZhiIndex(): number;
    getGan(): string;
    getZhi(): string;
    getGanZhi(): string;
    getJieQiJulianDays(): number[];
    getDayCount(): number;
    getMonthsInYear(): LunarMonth[];
    getMonths(): LunarMonth[];
    getMonth(lunarMonth: number): LunarMonth | null;
    getLeapMonth(): number;
    next(n: number): LunarYear;
    toString(): string;
    toFullString(): string;
  }

  export class Lunar {
    static fromYmd(lunarYear: number, lunarMonth: number, lunarDay: number): Lunar;
    static fromYmdHms(
      lunarYear: number,
      lunarMonth: number,
      lunarDay: number,
      hour: number,
      minute: number,
      second: number
    ): Lunar;
    static fromSolar(solar: Solar): Lunar;
    static fromDate(date: Date): Lunar;

    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getHour(): number;
    getMinute(): number;
    getSecond(): number;

    getYearGanIndex(): number;
    getYearGanIndexByLiChun(): number;
    getYearGanIndexExact(): number;
    getYearZhiIndex(): number;
    getYearZhiIndexByLiChun(): number;
    getYearZhiIndexExact(): number;
    getMonthGanIndex(): number;
    getMonthGanIndexExact(): number;
    getMonthZhiIndex(): number;
    getMonthZhiIndexExact(): number;
    getDayGanIndex(): number;
    getDayGanIndexExact(): number;
    getDayZhiIndex(): number;
    getDayZhiIndexExact(): number;
    getTimeGanIndex(): number;
    getTimeZhiIndex(): number;

    getYearGan(): string;
    getYearGanByLiChun(): string;
    getYearGanExact(): string;
    getYearZhi(): string;
    getYearZhiByLiChun(): string;
    getYearZhiExact(): string;
    getYearInGanZhi(): string;
    getYearInGanZhiByLiChun(): string;
    getYearInGanZhiExact(): string;

    getMonthGan(): string;
    getMonthGanExact(): string;
    getMonthZhi(): string;
    getMonthZhiExact(): string;
    getMonthInGanZhi(): string;
    getMonthInGanZhiExact(): string;

    getDayGan(): string;
    getDayGanExact(): string;
    getDayZhi(): string;
    getDayZhiExact(): string;
    getDayInGanZhi(): string;
    getDayInGanZhiExact(): string;

    getTimeGan(): string;
    getTimeZhi(): string;
    getTimeInGanZhi(): string;

    getYearShengXiao(): string;
    getYearShengXiaoByLiChun(): string;
    getYearShengXiaoExact(): string;
    getMonthShengXiao(): string;
    getDayShengXiao(): string;
    getTimeShengXiao(): string;

    getYearInChinese(): string;
    getMonthInChinese(): string;
    getDayInChinese(): string;

    getYearNaYin(): string;
    getMonthNaYin(): string;
    getDayNaYin(): string;
    getTimeNaYin(): string;

    getJie(): string;
    getQi(): string;
    getJieQi(): string;
    getCurrentJieQi(): JieQi | null;
    getCurrentJie(): JieQi | null;
    getCurrentQi(): JieQi | null;
    getPrevJieQi(wholeDay?: boolean): JieQi;
    getNextJieQi(wholeDay?: boolean): JieQi;
    getPrevJie(wholeDay?: boolean): JieQi;
    getNextJie(wholeDay?: boolean): JieQi;
    getPrevQi(wholeDay?: boolean): JieQi;
    getNextQi(wholeDay?: boolean): JieQi;
    getJieQiTable(): Record<string, Solar>;
    getJieQiList(): string[];

    getDayTianShen(): string;
    getDayTianShenType(): string;
    getDayTianShenLuck(): string;
    getTimeTianShen(): string;
    getTimeTianShenType(): string;
    getTimeTianShenLuck(): string;

    getDayYi(sect?: number): string[];
    getDayJi(sect?: number): string[];
    getTimeYi(): string[];
    getTimeJi(): string[];

    getDayChong(): string;
    getDayChongDesc(): string;
    getDaySha(): string;
    getZhiXing(): string;
    getWeek(): number;
    getWeekInChinese(): string;

    getTimes(): LunarTime[];
    getTime(): LunarTime;
    getSolar(): Solar;
    next(days: number): Lunar;
    toString(): string;
    toFullString(): string;
  }

  export class LunarUtil {
    static readonly GAN: string[];
    static readonly ZHI: string[];
    static readonly JIA_ZI: string[];
    static readonly SHENGXIAO: string[];
    static readonly TIAN_SHEN: string[];
    static readonly TIAN_SHEN_TYPE: Record<string, string>;
    static readonly NAYIN: Record<string, string>;
    static readonly JIE_QI: string[];
    static readonly JIE_QI_IN_USE: string[];
    static readonly YI_JI: string[];
    static getTimeZhiIndex(hm: string): number;
    static getJiaZiIndex(ganZhi: string): number;
    static getDayYi(monthGanZhi: string, dayGanZhi: string): string[];
    static getDayJi(monthGanZhi: string, dayGanZhi: string): string[];
  }

  export class SolarUtil {
    static readonly WEEK: string[];
    static readonly DAYS_OF_MONTH: number[];
    static readonly XINGZUO: string[];
    static isLeapYear(year: number): boolean;
    static getDaysOfMonth(year: number, month: number): number;
    static getDaysOfYear(year: number): number;
    static getDaysInYear(year: number, month: number, day: number): number;
    static getDaysBetween(
      ay: number,
      am: number,
      ad: number,
      by: number,
      bm: number,
      bd: number
    ): number;
    static getWeeksOfMonth(year: number, month: number, start: number): number;
  }
}
