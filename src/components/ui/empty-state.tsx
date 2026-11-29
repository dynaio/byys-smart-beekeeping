import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "./card";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  icon: Icon = AlertTriangle,
  action,
  className,
}: {
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("border-dashed", className)}>
      <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <div className="rounded-full bg-muted p-3 text-muted-foreground">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="font-display font-semibold">{title}</p>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground max-w-md">{description}</p>
          )}
        </div>
        {action}
      </CardContent>
    </Card>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="border-destructive/30">
      <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <div>
          <p className="font-display font-semibold text-destructive">{title}</p>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent"
          >
            Retry
          </button>
        )}
      </CardContent>
    </Card>
  );
}
