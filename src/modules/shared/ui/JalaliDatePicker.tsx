import { useState, useEffect, useRef } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { isoToJalali, jalaliToIso, MONTH_NAMES_FA, daysInJalaliMonth } from "@/lib/jalali";

interface JalaliDatePickerProps {
  value: string; // ISO date string "YYYY-MM-DD"
  onChange: (date: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

const DAY_NAMES_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

function getFirstDayOfWeekJalali(jy: number, jm: number): number {
  // Get the day of week for 1st of month
  // Convert first day of Jalali month to Gregorian then get day of week
  const isoDate = jalaliToIso(jy, jm, 1);
  const [gy, gm, gd] = isoDate.split("-").map(Number);
  // dayOfWeek: Saturday=0 in Persian, Sunday=1, ..., Friday=6
  const d = new Date(gy, gm - 1, gd);
  return (d.getDay() + 1) % 7; // Convert JS (Sun=0) to Persian (Sat=0)
}

export function JalaliDatePicker({ value, onChange, label, className }: JalaliDatePickerProps) {
  const [showCalendar, setShowCalendar] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse current Jalali from ISO value
  const jalaliStr = value ? isoToJalali(value) : "";
  const parts = jalaliStr ? jalaliStr.split("-").map(Number) : [1404, 1, 1];
  const [viewYear, setViewYear] = useState(parts[0]);
  const [viewMonth, setViewMonth] = useState(parts[1]);
  const selectedDay = parts[2] || 0;

  useEffect(() => {
    if (jalaliStr) {
      const [y, m] = jalaliStr.split("-").map(Number);
      setViewYear(y);
      setViewMonth(m);
    }
  }, [jalaliStr]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowCalendar(false);
      }
    };
    if (showCalendar) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showCalendar]);

  const handleSelectDay = (day: number) => {
    const isoDate = jalaliToIso(viewYear, viewMonth, day);
    onChange(isoDate);
    setShowCalendar(false);
  };

  const daysInMonth = daysInJalaliMonth(viewYear, viewMonth);
  const startOfWeek = getFirstDayOfWeekJalali(viewYear, viewMonth);

  const prevMonth = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };

  const displayText = jalaliStr
    ? `${parts[2]} ${MONTH_NAMES_FA[parts[1]]} ${parts[0]}`
    : "انتخاب تاریخ";

  return (
    <div className={`relative ${className || ""}`} ref={containerRef} style={{ zIndex: 10 }}>
      {label && <label className="text-sm text-muted-foreground mb-1 block">{label}</label>}
      {/* Clickable Jalali display field */}
      <button
        type="button"
        onClick={() => setShowCalendar(!showCalendar)}
        className="clay-input w-full p-3 text-sm outline-none text-left flex items-center gap-2 hover:bg-muted/50 transition-colors"
      >
        <CalendarDays className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className={jalaliStr ? "text-foreground" : "text-muted-foreground"}>
          {displayText}
        </span>
      </button>

      {/* Calendar Popup */}
      {showCalendar && (
        <div
          className="absolute top-full left-0 mt-2 rounded-2xl shadow-2xl border border-border p-4 w-72"
          style={{ zIndex: 60, background: "var(--card)", opacity: 1, direction: "rtl" }}
        >
          {/* Month/Year navigation */}
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={prevMonth}
              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold">
              {MONTH_NAMES_FA[viewMonth]} {viewYear.toLocaleString("fa-IR")}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] text-muted-foreground mb-1">
            {DAY_NAMES_SHORT.map((d) => (
              <div key={d} className="py-1 font-medium">{d}</div>
            ))}
          </div>

          {/* Day grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: startOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const isToday = jalaliStr === isoToJalali(new Date().toISOString().split("T")[0].replace(/\d{4}/, (y) => String(Number(y))));
              const isSelected = jalaliStr && day === selectedDay;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={`h-8 w-8 rounded-lg text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-primary text-primary-foreground shadow-md scale-110"
                      : "hover:bg-primary/10 text-foreground"
                  }`}
                >
                  {day.toLocaleString("fa-IR")}
                </button>
              );
            })}
          </div>

          {/* Today button */}
          <button
            type="button"
            onClick={() => {
              const today = new Date().toISOString().split("T")[0];
              onChange(today);
              setShowCalendar(false);
            }}
            className="w-full mt-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 rounded-lg transition-colors"
          >
            امروز
          </button>
        </div>
      )}
    </div>
  );
}
