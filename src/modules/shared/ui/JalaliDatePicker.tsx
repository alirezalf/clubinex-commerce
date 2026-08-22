import { useState, useEffect } from "react";
import { CalendarDays } from "lucide-react";

interface JalaliDatePickerProps {
  value: string; // ISO date string "YYYY-MM-DD"
  onChange: (date: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

function toGregorianJalali(jalaliStr: string): string {
  // Convert "YYYY-MM-DD" Jalali to Gregorian ISO
  try {
    const [jy, jm, jd] = jalaliStr.split("-").map(Number);
    if (!jy || !jm || !jd) return "";
    // Use algorithmic conversion
    const jdn = jalaliToJdn(jy, jm, jd);
    const g = jdnToGregorian(jdn);
    return `${g.year}-${String(g.month).padStart(2, "0")}-${String(g.day).padStart(2, "0")}`;
  } catch {
    return "";
  }
}

function gregorianToJalaliStr(isoDate: string): string {
  try {
    const [gy, gm, gd] = isoDate.split("-").map(Number);
    if (!gy || !gm || !gd) return "";
    const jdn = gregorianToJdn(gy, gm, gd);
    const j = jdnToJalali(jdn);
    return `${j.year}-${String(j.month).padStart(2, "0")}-${String(j.day).padStart(2, "0")}`;
  } catch {
    return "";
  }
}

function jalaliToJdn(jy: number, jm: number, jd: number): number {
  const epbase = jy - 474;
  const epyear = 474 + (epbase % 2820);
  return (
    jd +
    (jm <= 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186) +
    Math.floor(((epyear * 682) - 110) / 2816) +
    (epyear - 1) * 365 +
    Math.floor(epbase / 2820) * 1029983 +
    (epbase % 2820 < 2819 ? 0 : -1) +
    79
  );
}

function jdnToJalali(jdn: number): { year: number; month: number; day: number } {
  const r = (((jdn - 1) % 1029983) + 1029983) % 1029983;
  const y = Math.floor(((2134 * r) + 1012200) / 76375) + 1;
  const k = jdn - jalaliToJdn(y, 1, 1);
  let m = k <= 185 ? Math.floor(((k - 1) / 31) + 1) : Math.floor(((k - 186) / 30) + 7);
  let d = k <= 185 ? ((k - 1) % 31) + 1 : ((k - 186) % 30) + 1;
  return { year: y, month: m, day: d };
}

function gregorianToJdn(y: number, m: number, d: number): number {
  const jy = y <= 0 ? y + 1 : y;
  const dy = (m > 2) ? 0 : 1;
  return Math.floor((1461 * (jy + 4800 + dy)) / 4) + Math.floor((367 * (m - 2 - dy * 12)) / 12) - Math.floor((3 * Math.floor((jy + 4900 + dy) / 100)) / 4) + d - 32075;
}

function jdnToGregorian(jdn: number): { year: number; month: number; day: number } {
  const l = jdn + 68569;
  const n = Math.floor((4 * l) / 146097);
  const l2 = l - Math.floor((146097 * n + 3) / 4);
  const i = Math.floor((4000 * (l2 + 1)) / 1461001);
  const l3 = l2 - Math.floor((1461 * i) / 4) + 31;
  const j = Math.floor((80 * l3) / 2447);
  const day = l3 - Math.floor((2447 * j) / 80);
  const l4 = Math.floor(j / 11);
  const month = j + 2 - 12 * l4;
  const year = 100 * (n - 49) + i + l4;
  return { year, month, day };
}

const MONTH_NAMES_FA = [
  "", "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
];

const DAY_NAMES_FA = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];

function daysInJalaliMonth(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  // Check leap year for Esfand
  const r = ((jy + 2346) % 2820) * 682 + 110;
  return r % 2820 < 2819 ? 29 : 30;
}

export function JalaliDatePicker({ value, onChange, label, className }: JalaliDatePickerProps) {
  const [showCalendar, setShowCalendar] = useState(false);

  // Calculate Jalali from Gregorian value
  const jalaliStr = value ? gregorianToJalaliStr(value) : "";
  const [jy, jm, jd] = jalaliStr ? jalaliStr.split("-").map(Number) : [1403, 1, 1];
  const [viewYear, setViewYear] = useState(jy || 1403);
  const [viewMonth, setViewMonth] = useState(jm || 1);

  useEffect(() => {
    if (jalaliStr) {
      const [y, m] = jalaliStr.split("-").map(Number);
      setViewYear(y);
      setViewMonth(m);
    }
  }, [jalaliStr]);

  const handleSelectDay = (day: number) => {
    const greg = toGregorianJalali(`${viewYear}-${String(viewMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
    onChange(greg);
    setShowCalendar(false);
  };

  const daysInMonth = daysInJalaliMonth(viewYear, viewMonth);
  const firstDayJdn = jalaliToJdn(viewYear, viewMonth, 1);
  const firstDayGreg = jdnToGregorian(firstDayJdn);
  const firstWeekDay = firstDayGreg.year > 0 ? new Date(firstDayGreg.year, firstDayGreg.month - 1, firstDayGreg.day).getDay() : 0;
  // Convert to Persian week (Saturday = 0)
  const startDay = (firstWeekDay + 1) % 7;

  return (
    <div className={`relative ${className || ""}`}>
      {label && <label className="text-sm text-muted-foreground mb-1 block">{label}</label>}
      <div className="flex items-center gap-2">
        <input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="clay-input flex-1 p-3 text-sm outline-none"
        />
      </div>
      {value && jalaliStr && (
        <p className="text-[10px] text-primary mt-1 flex items-center gap-1">
          <CalendarDays className="h-3 w-3" />
          {DAY_NAMES_FA[new Date(firstDayGreg.year, firstDayGreg.month - 1, firstDayGreg.day).getDay()]}, {jd} {MONTH_NAMES_FA[jm]} {jy.toLocaleString("fa-IR")}
        </p>
      )}

      {/* Calendar Popup */}
      {showCalendar && (
        <div className="absolute top-full left-0 mt-2 z-50 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 w-72">
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => { if (viewMonth === 1) { setViewMonth(12); setViewYear(viewYear - 1); } else setViewMonth(viewMonth - 1); }} className="text-lg px-2 hover:bg-gray-100 rounded-lg">›</button>
            <span className="text-sm font-bold">{MONTH_NAMES_FA[viewMonth]} {viewYear.toLocaleString("fa-IR")}</span>
            <button onClick={() => { if (viewMonth === 12) { setViewMonth(1); setViewYear(viewYear + 1); } else setViewMonth(viewMonth + 1); }} className="text-lg px-2 hover:bg-gray-100 rounded-lg">‹</button>
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] text-gray-400 mb-1">
            {["ش", "ی", "د", "س", "چ", "پ", "ج"].map((d) => <div key={d} className="py-1 font-medium">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: startDay }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const isSelected = viewYear === jy && viewMonth === jm && day === jd;
              return (
                <button
                  key={day}
                  onClick={() => handleSelectDay(day)}
                  className={`h-8 w-8 rounded-lg text-xs font-medium transition-colors ${
                    isSelected ? "bg-primary text-white" : "hover:bg-primary/10 text-gray-700"
                  }`}
                >
                  {day.toLocaleString("fa-IR")}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
