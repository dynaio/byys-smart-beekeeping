import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Search, ChevronDown } from "lucide-react";
import { getPublishedFaqs } from "@/lib/firebase/repositories/faqs";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { FAQ } from "@/types";

export function FaqPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const { data: faqs = [], isLoading, error } = useQuery<FAQ[]>({
    queryKey: ["faqs", "published"],
    queryFn: getPublishedFaqs,
  });

  const filtered = useMemo(() => {
    if (!query.trim()) return faqs;
    const q = query.toLowerCase();
    return faqs.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        (f.category ?? "").toLowerCase().includes(q),
    );
  }, [faqs, query]);

  const categories = useMemo(
    () => Array.from(new Set(faqs.map((f) => f.category).filter(Boolean))),
    [faqs],
  );

  return (
    <div className="py-20">
      <div className="container-tight">
        <div className="mb-10 text-center">
          <h1 className="font-display text-4xl font-bold md:text-5xl">{t("faq.title")}</h1>
          <p className="mt-4 text-muted-foreground">{t("faq.subtitle")}</p>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("faq.search")}
            className="pl-9"
          />
        </div>

        {categories.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setQuery(c)}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs hover:bg-accent"
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {isLoading && <p className="text-center text-muted-foreground py-12">{t("common.loading")}</p>}
        {error && (
          <EmptyState
            title={t("errors.generic")}
            description={(error as Error).message}
          />
        )}
        {!isLoading && !error && filtered.length === 0 && (
          <EmptyState title={t("faq.noResults")} icon={Search} />
        )}

        <div className="space-y-3">
          {filtered.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <Card key={faq.id} className="overflow-hidden">
                <button
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <div className="flex items-start gap-3">
                    {faq.category && <Badge variant="honey">{faq.category}</Badge>}
                    <p className="font-display font-medium">{faq.question}</p>
                  </div>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && (
                  <CardContent className="px-5 pb-5 pt-0">
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{faq.answer}</p>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
