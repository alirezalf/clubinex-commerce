/**
 * کامپوننت مستقل سوئیچ (Toggle Switch)
 * با پشتیبانی صحیح از RTL — جهت track همیشه LTR است
 */
interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  size?: "sm" | "md";
  disabled?: boolean;
}

export function ToggleSwitch({ checked, onChange, size = "md", disabled = false }: ToggleSwitchProps) {
  const isSm = size === "sm";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex shrink-0 items-center overflow-hidden rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${isSm ? "h-4 w-8" : "h-6 w-11"} ${checked ? "bg-primary" : "bg-muted"}`}
      // اجبار LTR روی track تا translate-x همیشه درست کار کند
      style={{ direction: "ltr" }}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out ${isSm ? "h-3 w-3" : "h-5 w-5"}        ${checked ? (isSm ? "translate-x-[14px]" : "translate-x-[22px]") : "translate-x-[1px]"}`}
      />
    </button>
  );
}
