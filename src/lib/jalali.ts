/**
 * Jalali (Persian/Solar Hijri) date utilities
 * Uses a well-tested Gregorian ↔ Jalali conversion algorithm
 * No external dependencies
 */

const JALALI_MONTHS_FA = [
  "", "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

const JALALI_DAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

const G_DAY_MONTHS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

/** Convert Gregorian date to Jalali [year, month, day] */
function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + G_DAY_MONTHS[gm - 1];

  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;

  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  let jm: number;
  let jd: number;

  if (days < 186) {
    jm = 1 + Math.floor(days / 31);
    jd = 1 + (days % 31);
  } else {
    jm = 7 + Math.floor((days - 186) / 30);
    jd = 1 + ((days - 186) % 30);
  }

  return [jy, jm, jd];
}

/** Convert Jalali date to Gregorian {year, month, day} */
function jalaliToGregorian(jy: number, jm: number, jd: number): { year: number; month: number; day: number } {
  // First convert Jalali to JD number
  const jy2 = jy + 1595;
  let days = -355668 + 365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4) + jd + (jm < 7 ? (jm - 1) * 31 : ((jm - 7) * 30 + 186));

  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  let gd = days + 1;
  const salA = [31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  while (gm < 12 && gd > salA[gm]) {
    gd -= salA[gm];
    gm++;
  }

  return { year: gy, month: gm + 1, day: gd };
}

function timestampToJalali(ts: number): [number, number, number] {
  const date = new Date(ts);
  return gregorianToJalali(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/** Format a timestamp as a Persian Jalali date string */
export function formatJalaliDate(ts: number): string {
  const [y, m, d] = timestampToJalali(ts);
  const date = new Date(ts);
  // Saturday = 0 in Persian week
  const dayOfWeek = (date.getDay() + 1) % 7;
  return `${JALALI_DAYS[dayOfWeek]}، ${d} ${JALALI_MONTHS_FA[m]} ${y.toLocaleString("fa-IR")}`;
}

/** Format a timestamp as Persian time (HH:MM:SS) */
export function formatPersianTime(ts: number): string {
  const date = new Date(ts);
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const seconds = date.getSeconds().toString().padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

/** Format a timestamp as full Jalali date + time */
export function formatJalaliDateTime(ts: number): string {
  return `${formatJalaliDate(ts)} — ${formatPersianTime(ts)}`;
}

/** Convert a number to Persian digits */
export function toPersianDigits(num: number | string): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(num).replace(/\d/g, (d) => persianDigits[parseInt(d)]);
}

/** Format a number with Persian thousand separators */
export function formatPersianNumber(num: number): string {
  return toPersianDigits(num.toLocaleString("en-US"));
}

/** Convert ISO date string to Jalali string "YYYY-MM-DD" */
export function isoToJalali(isoDate: string): string {
  const [gy, gm, gd] = isoDate.split("-").map(Number);
  if (!gy || !gm || !gd) return "";
  const [jy, jm, jd] = gregorianToJalali(gy, gm, gd);
  return `${jy}-${String(jm).padStart(2, "0")}-${String(jd).padStart(2, "0")}`;
}

/** Convert Jalali string "YYYY-MM-DD" to ISO date string */
export function jalaliToIso(jy: number, jm: number, jd: number): string {
  const g = jalaliToGregorian(jy, jm, jd);
  return `${g.year}-${String(g.month).padStart(2, "0")}-${String(g.day).padStart(2, "0")}`;
}

export const MONTH_NAMES_FA = JALALI_MONTHS_FA;

export function daysInJalaliMonth(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  // Check if Jalali year is leap (366 days)
  const jd1 = jalaliToJdBase(jy, 1, 1);
  const jd2 = jalaliToJdBase(jy + 1, 1, 1);
  return (jd2 - jd1) === 366 ? 30 : 29;
}

function jalaliToJdBase(jy: number, jm: number, jd: number): number {
  const jy2 = jy + 1595;
  return -355668 + 365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4) + jd + (jm < 7 ? (jm - 1) * 31 : ((jm - 7) * 30 + 186));
}
