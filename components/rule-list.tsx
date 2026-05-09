import { Lock } from "lucide-react";

export function RuleList({
  rules,
}: {
  rules: { id: string; rule_text: string; sort_order: number }[];
}) {
  return (
    <ol className="space-y-4">
      {rules.map((r, i) => (
        <li
          key={r.id}
          className="flex gap-4 rounded-xl border border-border/60 bg-card/40 p-4 backdrop-blur-sm"
        >
          <span className="font-mono text-sm text-canon-amber">{String(i + 1).padStart(2, "0")}</span>
          <p className="flex-1 text-sm leading-relaxed text-foreground/90">
            {r.rule_text}
          </p>
          <Lock className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden />
        </li>
      ))}
    </ol>
  );
}
