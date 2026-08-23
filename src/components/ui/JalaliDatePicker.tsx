/**
 * JalaliDatePicker — فیلد تاریخ شمسی زیبا و ساده
 * تقویم با fixed positioning برای نمایش صحیح روی همه المان‌ها
 */
import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Calendar, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { gregorianToJalali, jalaliToGregorian, JALALI_MONTHS_FA } from "@/lib/jalali";

interface JalaliDatePickerProps {
  value?: string;
  onChange: (jalaliStr: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  label?: string;
}

const WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

function getDaysInJalaliMonth(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  const isLeap = ((jy + 12) % 33) % 4 === 1;
  return isLeap ? 30 : 29;
}

function getFirstDayOfWeek(jy: number, jm: number): number {
  const [gy, gm, gd] = jalaliToGregorian(jy, jm, 1);
  const d = new Date(gy, gm - 1, gd).getDay();
  return d === 6 ? 0 : d + 1;
}

export function JalaliDatePicker({ value, onChange, placeholder = "انتخاب تاریخ", className = "", disabled = false, label }: JalaliDatePickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const now = new Date();
  const todayJalali = gregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());

  const parseValue = (v?: string) => {
    if (!v) return { jy: todayJalali[0], jm: todayJalali[1], jd: todayJalali[2] };
    const parts = v.split("/");
    if (parts.length === 3) {
      return { jy: parseInt(parts[0]) || todayJalali[0], jm: parseInt(parts[1]) || todayJalali[1], jd: parseInt(parts[2]) || todayJalali[2] };
    }
    return { jy: todayJalali[0], jm: todayJalali[1], jd: todayJalali[2] };
  };

  const initial = parseValue(value);
  const [viewYear, setViewYear] = useState(initial.jy);
  const [viewMonth, setViewMonth] = useState(initial.jm);
  const [selectedDay, setSelectedDay] = useState<number | null>(initial.jd || null);

  // محاسبه موقعیت dropdown
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (open && buttonRef.current) {
      const r = buttonRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 4, left: Math.min(r.left, window.innerWidth - 310) });
    }
  }, [open]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [open]);

  const daysInMonth = getDaysInJalaliMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfWeek(viewYear, viewMonth);

  const handleSelect = (day: number) => {
    setSelectedDay(day);
    onChange(`${viewYear}/${String(viewMonth).padStart(2, "0")}/${String(day).padStart(2, "0")}`);
    setOpen(false);
  };

  const prevMonth = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };

  const displayText = value || "";

  return (
    <div ref={ref} className={`relative ${className}`}>
      {label && <label className="text-xs font-medium text-muted-foreground mb-1 block">{label}</label>}
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2 rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-right outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:opacity-50"
      >
        <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className={displayText ? "text-foreground" : "text-muted-foreground"}>
          {displayText || placeholder}
        </span>
        {displayText && (
          <button type="button" onClick={(e) => { e.stopPropagation(); onChange(""); setSelectedDay(null); }}
            className="mr-auto p-0.5 rounded hover:bg-muted">
            <X className="h-3 w-3 text-muted-foreground" />
          </button>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            style={{ position: "fixed", top: pos.top, left: pos.left, zIndex: 9999 }}
            className="w-[300px] bg-card rounded-2xl border border-border shadow-xl overflow-hidden"
          >
            {/* هدر */}
            <div className="flex items-center justify-between p-3 bg-primary/5 border-b border-border/50">
              <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors">
                <ChevronRight className="h-4 w-4 text-primary" />
              </button>
              <div className="text-center">
                <p className="text-sm font-bold text-foreground">{JALALI_MONTHS_FA[viewMonth - 1]}</p>
                <p className="text-[10px] text-muted-foreground">{viewYear}</p>
              </div>
              <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors">
                <ChevronLeft className="h-4 w-4 text-primary" />
              </button>
            </div>

            {/* هفته‌ها */}
            <div className="grid grid-cols-7 gap-0 px-2 pt-2">
              {WEEKDAYS.map((d) => (
                <div key={d} className="text-center text-[10px] font-semibold text-muted-foreground py-1">{d}</div>
              ))}
            </div>

            {/* روزها */}
            <div className="grid grid-cols-7 gap-0 p-2">
              {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const isToday = day === todayJalali[2] && viewMonth === todayJalali[1] && viewYear === todayJalali[0];
                const isSelected = day === selectedDay;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleSelect(day)}
                    className={`flex items-center justify-center h-8 rounded-lg text-xs font-medium transition-all ${
                      isSelected
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : isToday
                          ? "bg-primary/10 text-primary font-bold"
                          : "text-foreground hover:bg-primary/5"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* دکمه امروز */}
            <div className="border-t border-border/50 p-2">
              <button
                type="button"
                onClick={() => {
                  const [jy, jm, jd] = todayJalali;
                  setViewYear(jy); setViewMonth(jm); setSelectedDay(jd);
                  onChange(`${jy}/${String(jm).padStart(2, "0")}/${String(jd).padStart(2, "0")}`);
                  setOpen(false);
                }}
                className="w-full py-1.5 text-xs text-primary font-medium hover:bg-primary/5 rounded-lg transition-colors"
              >
                امروز
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * JalaliDateRange — فیلد بازه تاریخ شمسی
 */
interface JalaliDateRangeProps {
  from?: string;
  to?: string;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
  className?: string;
}

export function JalaliDateRange({ from, to, onFromChange, onToChange, className = "" }: JalaliDateRangeProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <JalaliDatePicker value={from} onChange={onFromChange} placeholder="از تاریخ" className="flex-1" />
      <span className="text-muted-foreground text-xs">تا</span>
      <JalaliDatePicker value={to} onChange={onToChange} placeholder="تا تاریخ" className="flex-1" />
      {(from || to) && (
        <button
          onClick={() => { onFromChange(""); onToChange(""); }}
          className="text-[10px] text-destructive hover:underline shrink-0"
        >
          پاک کردن
        </button>
      )}
    </div>
  );
}
