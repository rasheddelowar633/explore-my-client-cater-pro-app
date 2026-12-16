import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";

const iconTone = {
  brand: "bg-brand-50 text-brand-600",
  herb: "bg-herb-50 text-herb-600",
  gold: "bg-gold-400/15 text-gold-600",
  neutral: "bg-cream-dark text-ink-soft",
  red: "bg-red-50 text-red-600",
};

export default function StatCard({ icon: Icon, label, value, sub, tone = "brand", className = "" }) {
  return (
    <Card className={cn("p-5 flex items-start gap-4", className)}>
      {Icon && (
        <div className={cn("h-11 w-11 shrink-0 rounded-xl flex items-center justify-center", iconTone[tone] || iconTone.brand)}>
          <Icon size={20} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
        <p className="font-display text-2xl font-semibold text-ink mt-1 truncate">{value}</p>
        {sub && <p className="text-xs text-muted mt-1 truncate">{sub}</p>}
      </div>
    </Card>
  );
}
