import { useState } from "react";
import { Search, Leaf } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CROPS } from "@/data/crops";
import { useTranslation } from "react-i18next";

export const CropDashboard = () => {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [activeCrop, setActiveCrop] = useState<string>(CROPS[0].id);

  const filtered = CROPS.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );
  const selected = CROPS.find((c) => c.id === activeCrop) ?? CROPS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{t("library.title")}</h2>
          <p className="text-sm text-muted-foreground mt-1">{t("library.desc")}</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("library.filter")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 bg-background"
          />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {filtered.map((c) => {
          const active = c.id === activeCrop;
          return (
            <button
              key={c.id}
              onClick={() => setActiveCrop(c.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                active
                  ? "bg-primary text-primary-foreground border-primary shadow-soft"
                  : "bg-background text-foreground border-border hover:border-primary/50 hover:bg-primary-soft/40"
              }`}
            >
              <span className="mr-1.5">{c.emoji}</span>{c.name}
            </button>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-sm text-muted-foreground py-2">{t("library.no_results", { query })}</p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {selected.commonDiseases.map((d) => (
          <Card key={d.name} className="p-5 shadow-card border-border/60 hover:shadow-soft transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-primary-soft flex items-center justify-center">
                <Leaf className="w-4 h-4 text-primary" />
              </div>
              <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">{selected.name}</Badge>
            </div>
            <h3 className="font-semibold text-base">{d.name}</h3>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mt-3">{t("library.symptoms")}</p>
            <p className="text-sm mt-1">{d.symptoms}</p>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mt-3">{t("library.treatment")}</p>
            <p className="text-sm mt-1 text-foreground/80">{d.treatment}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};