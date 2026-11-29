import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Construction, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-background">
      <Card className="max-w-md w-full">
        <CardContent className="p-8">
          <div className="mx-auto w-fit rounded-full bg-honey-500/10 p-4">
            <Construction className="h-10 w-10 text-honey-600" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold">404</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The page you are looking for does not exist or has been moved.
          </p>
          <Button asChild className="mt-6">
            <Link to="/">{t("common.back")}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function SetupErrorPage({ message }: { message?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-background">
      <Card className="max-w-lg w-full border-destructive/30">
        <CardContent className="p-8">
          <div className="mx-auto w-fit rounded-full bg-destructive/10 p-4">
            <AlertTriangle className="h-10 w-10 text-destructive" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-destructive">Setup error</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {message ?? "Firebase configuration is missing."}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Copy <code className="rounded bg-muted px-1.5 py-0.5">.env.example</code> to{" "}
            <code className="rounded bg-muted px-1.5 py-0.5">.env.local</code> and fill in your Firebase project values.
            See <code className="rounded bg-muted px-1.5 py-0.5">README.md</code> for setup instructions.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
