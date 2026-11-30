import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { INDIA_CC, PHONE_MAX_DIGITS, normalizePhoneInput } from "@/lib/phone";

type Props = {
  id?: string;
  /** The 10 bare digits, without the country code. */
  value: string;
  onChange?: (digits: string) => void;
  disabled?: boolean;
  autoComplete?: string;
  className?: string;
};

/** Mobile number field that always carries +91: the code is fixed in front of the digits and cannot be typed away. */
export function PhoneInput({ id, value, onChange, disabled, autoComplete, className }: Props) {
  return (
    <div className={cn("relative", className)}>
      <span
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground"
      >
        {INDIA_CC}
      </span>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete={autoComplete}
        maxLength={PHONE_MAX_DIGITS + 6}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange?.(normalizePhoneInput(e.target.value))}
        className="pl-12"
      />
    </div>
  );
}
