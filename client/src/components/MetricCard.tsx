import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  delta?: {
    value: string;
    positive: boolean;
  };
  icon?: LucideIcon;
}

export default function MetricCard({ label, value, delta, icon: Icon }: MetricCardProps) {
  return (
    <Card data-testid={`metric-card-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          {Icon && (
            <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
              <Icon className="w-4 h-4 text-primary" />
            </div>
          )}
        </div>
        <p className="text-3xl font-semibold font-mono tabular-nums text-foreground mb-2">
          {value}
        </p>
        {delta && (
          <div className="flex items-center gap-1">
            {delta.positive ? (
              <TrendingUp className="w-4 h-4 text-green-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-600" />
            )}
            <span className={`text-sm font-medium ${delta.positive ? 'text-green-600' : 'text-red-600'}`}>
              {delta.value}
            </span>
            <span className="text-sm text-muted-foreground">vs last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
