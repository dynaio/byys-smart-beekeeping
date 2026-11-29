import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthProvider";

export function SuspendedPage() {
  const { t } = useTranslation();
  const { signOut } = useAuth();
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center shadow-xl border-destructive/30">
          <CardContent className="p-8">
            <div className="mx-auto w-fit rounded-full bg-destructive/10 p-4">
              <ShieldX className="h-10 w-10 text-destructive" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-destructive">{t("auth.suspendedTitle")}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{t("auth.suspendedSubtitle")}</p>
            <Button asChild variant="outline" className="mt-6" onClick={() => void signOut()}>
              <Link to="/">{t("auth.logout")}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
