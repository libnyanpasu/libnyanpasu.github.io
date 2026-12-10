import TranslateRounded from "~icons/material-symbols/translate-rounded";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nyanpasu/ui";
import { cn } from "@nyanpasu/utils";

export interface LanguageOption {
  value: string;
  label: string;
}

export default function LanguageSelect({
  value,
  options,
  label,
  className,
  compact = true,
}: {
  value: string;
  options: LanguageOption[];
  label: string;
  className?: string;
  /** Collapse to the icon on narrow screens. */
  compact?: boolean;
}) {
  const handleChange = (next: string) => {
    if (typeof window === "undefined" || !next) return;
    window.location.assign(next);
  };

  return (
    <Select variant="chip" value={value} onValueChange={handleChange}>
      <SelectTrigger aria-label={label} className={cn("gap-2 border-0 py-0 text-xs", className)}>
        <TranslateRounded className="size-4 shrink-0" aria-hidden />
        <SelectValue className={compact ? "max-sm:hidden" : undefined} />
      </SelectTrigger>
      <SelectContent className="min-w-40">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
