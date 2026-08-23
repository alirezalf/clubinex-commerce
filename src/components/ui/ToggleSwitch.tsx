/**
 * کامپوننت مستقل سوئیچ (Toggle Switch)
 * طراحی جداسازی شده برای جلوگیری از مشکل overflow
 * قابل استفاده در هر بخش از برنامه
 */
interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  size?: "sm" | "md";
  disabled?: boolean;
}

export function ToggleSwitch({ checked, onChange, size = "md", disabled = false }: ToggleSwitchProps) {
  const isSm = size === "sm";
  const trackW = isSm ? 8 : 11; // w-8 or w-11
  const trackH = isSm ? 4 : 6;  // h-4 or h-6
  const thumbSize = isSm ? 3 : 5; // w-3/h-3 or w-5/h-5
  const thumbOff = isSm ? "translate-x-0.5" : "translate-x-0.5";
  const thumbOn = isSm ? "translate-x-[14px]" : "translate-x-[22px]";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex shrink-0 items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${isSm ? "h-4 w-8" : "h-6 w-11"} ${checked ? "bg-primary" : "bg-muted"}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out ${isSm ? "h-3 w-3" : "h-5 w-5"} ${checked ? thumbOn : thumbOff}`}
        style={{ marginInlineStart: "2px" }}
      />
    </button>
  );
}
