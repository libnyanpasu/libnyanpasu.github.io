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
}: {
  value: string;
  options: LanguageOption[];
  label: string;
  className?: string;
}) {
  const handleChange = (next: string) => {
    if (typeof window === "undefined" || !next) return;
    window.location.assign(next);
  };

  return (
    <Select variant="chip" value={value} onValueChange={handleChange}>
      <SelectTrigger aria-label={label} className={cn("gap-2 border-0 py-0 text-xs", className)}>
        <TranslateRounded className="size-4 shrink-0" aria-hidden />
        <SelectValue className="max-sm:hidden" />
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
