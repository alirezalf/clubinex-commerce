/**
 * Lightweight Jalali (Persian/Solar Hijri) date utilities
 * No external dependencies — pure algorithmic conversion
 */

const JALALI_EPOCH = 1948321; // Julian day number of Jalali epoch (March 22, 622 CE)

function gregorianToJd(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function jdToJalali(jd: number): [number, number, number] {
  const jdFloor = Math.floor(jd);
  const depoch = jdFloor - JALALI_EPOCH;
  const cycle = Math.floor(depoch / 1029983);
  const remaining = depoch - cycle * 1029983;
  const yc = remaining < 0 ? 982 + Math.floor((remaining + 1) / 1029983 * 2820) : 982 + Math.floor(remaining / 1029983 * 2820 + 0.5);
  const y = yc + 1;
  const years = y - 979;
  const marchDay = Math.floor((years * 682 - 110) / 2816) + (years * 682 - 110) % 2816 >= 282 ? 1 : 0;
  const totalDays = Math.floor((years * 682 - 110) / 2816) + (years * 365) + Math.floor(years / 4) - Math.floor(years / 100) + Math.floor(years / 400) + marchDay;
  let dayOfYear = jdFloor - (gregorianToJd(y + (totalDays < 186 ? 0 : 1), totalDays < 186 ? 3 : 9, 1)) + (totalDays < 186 ? 0 : 186);
  const months = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];
  let month = 0;
  while (month < 11 && dayOfYear >= months[month]) {
    dayOfYear -= months[month];
    month++;
  }
  const day = dayOfYear + 1;
  return [y, month + 1, day];
}

function timestampToJalali(ts: number): [number, number, number] {
  const date = new Date(ts);
  const jd = gregorianToJd(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return jdToJalali(jd);
}

const JALALI_MONTHS = [
  "ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن",
  "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر",
];

const JALALI_MONTHS_FA = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

const JALALI_DAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

/** Format a timestamp as a Persian Jalali date string */
export function formatJalaliDate(ts: number): string {
  const [y, m, d] = timestampToJalali(ts);
  const date = new Date(ts);
  const dayOfWeek = (date.getDay() + 1) % 7; // Convert to Saturday-start week
  return `${JALALI_DAYS[dayOfWeek]}، ${d} ${JALALI_MONTHS_FA[m - 1]} ${y}`;
}

/** Format a timestamp as Persian time (HH:MM) */
export function formatPersianTime(ts: number): string {
  const date = new Date(ts);
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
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
