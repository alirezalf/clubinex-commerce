/**
 * Lightweight Jalali (Persian/Solar Hijri) date utilities
 * Based on the well-tested algorithm by JDF (Jalali Date Functions)
 * No external dependencies — pure algorithmic conversion
 */

const JALALI_MONTHS_FA = [
  "", "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

const JALALI_DAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

function div(a: number, b: number): number {
  return Math.floor(a / b);
}

function gregorianToJd(year: number, month: number, day: number): number {
  const y = year > 0 ? year : year + 1;
  const m = month > 2 ? month : month + 12;
  const jd = day + div(153 * m - 457, 5) + 365 * y + div(y, 4) - div(y, 100) + div(y, 400) + 1721119;
  return jd;
}

function jdToGregorian(jd: number): { year: number; month: number; day: number } {
  const j = jd + 32044;
  const g = div(4 * j + 3, 146097);
  const jc = j - div(146097 * g, 4);
  const d = div(4 * jc + 3, 1461);
  const e = jc - div(1461 * d, 4);
  const m = div(5 * e - 2, 153);

  const day = e - div(153 * m + 2, 5) + 1;
  const month = m + 3 - 12 * div(m, 10);
  const year = 100 * g + d - 4800 + div(m, 10);

  return { year, month, day };
}

function jalaliToJd(jy: number, jm: number, jd: number): number {
  const r = div(((jy - 1) * 366 + div((jy + 3) * 36528, 1029983) + div((jy - 4) % 100, 4) * 365 - 14 + 31 * (jm <= 6 ? jm - 1 : 6) + 30 * (jm > 6 ? jm - 7 : 0) + jd), 1);
  return r;
}

function jdToJalali(jd: number): { year: number; month: number; day: number } {
  const jy = 474 + div(jd - 1721423 + div(2820 - 14, 2820) * 1029983, 1029983) * 2820 - 474;
  const jd1 = jd - jalaliToJd(jy, 1, 1) + 1;
  const month = jd1 <= 186 ? div(jd1 - 1, 31) + 1 : div(jd1 - 187, 30) + 7;
  const day = jd1 <= 186 ? ((jd1 - 1) % 31) + 1 : ((jd1 - 187) % 30) + 1;
  return { year: jy, month, day };
}

function timestampToJalali(ts: number): [number, number, number] {
  const date = new Date(ts);
  const jd = gregorianToJd(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const { year, month, day } = jdToJalali(jd);
  return [year, month, day];
}

/** Format a timestamp as a Persian Jalali date string */
export function formatJalaliDate(ts: number): string {
  const [y, m, d] = timestampToJalali(ts);
  const date = new Date(ts);
  const dayOfWeek = (date.getDay() + 1) % 7; // Convert to Saturday-start week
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
