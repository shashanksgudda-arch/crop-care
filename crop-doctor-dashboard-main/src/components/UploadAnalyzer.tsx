import { useRef, useState } from "react";
import { Upload, Loader2, CheckCircle2, AlertTriangle, Sparkles, FlaskConical, SprayCan, ShieldAlert, Leaf, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CROPS } from "@/data/crops";
import { useTranslation } from "react-i18next";

type Diagnosis = {
  crop: string;
  healthy: boolean;
  disease: string;
  severity: "none" | "mild" | "moderate" | "severe";
  confidence: number;
  symptoms: string[];
  causes?: string[];
  pesticides: { name: string; dosage: string; application: string; safety?: string }[];
  organic_alternatives?: string[];
  prevention: string[];
};

const severityColor = (s: Diagnosis["severity"]) => {
  if (s === "none") return "bg-success/15 text-success";
  if (s === "mild") return "bg-primary-soft text-primary";
  if (s === "moderate") return "bg-warning/15 text-warning";
  return "bg-destructive/15 text-destructive";
};

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(file);
  });

export const UploadAnalyzer = () => {
  const { t, i18n } = useTranslation();
  const [preview, setPreview] = useState<string | null>(null);
  const [crop, setCrop] = useState<string>("auto");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Diagnosis | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    const base64 = await fileToBase64(file);
    setPreview(base64);
    setResult(null);
  };

  const analyze = async () => {
    if (!preview) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-crop", {
        body: { 
          imageBase64: preview, 
          cropType: crop === "auto" ? undefined : crop,
          language: i18n.language 
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResult(data.diagnosis);
      toast.success("Analysis complete");
    } catch (e: any) {
      toast.error(e.message || "Failed to analyze image");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6 shadow-card border-border/60">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="font-semibold">{t("upload.title")}</h3>
        </div>

        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) handleFile(f);
          }}
          className="relative aspect-video rounded-xl border-2 border-dashed border-border hover:border-primary/60 transition-colors bg-secondary/40 flex items-center justify-center cursor-pointer overflow-hidden"
        >
          {preview ? (
            <div className="relative w-full h-full group">
              <img src={preview} alt="Crop preview" className="w-full h-full object-cover" />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-3 right-3 rounded-full w-8 h-8 opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100 shadow-xl"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreview(null);
                  setResult(null);
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="text-center px-6">
              <Upload className="w-8 h-8 mx-auto text-primary mb-2" />
              <p className="text-sm font-medium">{t("upload.drop")}</p>
              <p className="text-xs text-muted-foreground mt-1">JPG, PNG up to 10MB</p>
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-3 mt-4">
          <Select value={crop} onValueChange={setCrop}>
            <SelectTrigger><SelectValue placeholder={t("upload.select_crop")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">{t("upload.auto_detect")}</SelectItem>
              {CROPS.map((c) => (
                <SelectItem key={c.id} value={c.name}>{c.emoji} {c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={analyze} disabled={!preview || loading}>
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("upload.analyzing")}</> : t("upload.analyze")}
          </Button>
        </div>
      </Card>

      <Card className="p-6 shadow-card border-border/60 min-h-[300px]">
        {!result && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground py-12">
            <div className="w-12 h-12 rounded-full bg-primary-soft flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <p className="text-sm">{t("results.placeholder")}</p>
            <p className="text-xs mt-1">{t("results.placeholder_desc")}</p>
          </div>
        )}
        {loading && (
          <div className="h-full flex flex-col items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-sm text-muted-foreground mt-3">{t("results.examining")}</p>
          </div>
        )}
        {result && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-xs uppercase tracking-wide text-muted-foreground font-bold">{result.crop}</p>
                <h3 className="text-xl font-semibold mt-1 flex items-center gap-2">
                  {result.healthy ? <CheckCircle2 className="w-5 h-5 text-success shrink-0" /> : <AlertTriangle className="w-5 h-5 text-warning shrink-0" />}
                  <span className="truncate">{result.disease}</span>
                </h3>
                <Badge className={`${severityColor(result.severity)} border-0 capitalize mt-2`}>
                  {result.severity} {t("results.severity")}
                </Badge>
              </div>
              <ConfidenceRing value={result.confidence} />
            </div>

            {result.symptoms?.length > 0 && (
              <Section title={t("results.symptoms")}>
                <ul className="text-sm space-y-1 list-disc pl-5 text-muted-foreground">
                  {result.symptoms.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </Section>
            )}

            {result.pesticides?.length > 0 && (
              <Section title={t("results.treatment")}>
                <div className="space-y-3">
                  {result.pesticides.map((p, i) => (
                    <div key={i} className="rounded-xl border border-primary/20 bg-primary-soft/40 overflow-hidden">
                      <div className="flex items-center gap-2 px-4 py-2.5 bg-primary-soft/70 border-b border-primary/10">
                        <FlaskConical className="w-4 h-4 text-primary" />
                        <p className="text-sm font-semibold">{p.name}</p>
                      </div>
                      <div className="p-4 space-y-2.5">
                        <InstructionRow icon={<SprayCan className="w-3.5 h-3.5" />} label={t("results.dosage")} value={p.dosage} />
                        <InstructionRow icon={<Leaf className="w-3.5 h-3.5" />} label={t("results.how_to_apply")} value={p.application} />
                        {p.safety && (
                          <InstructionRow icon={<ShieldAlert className="w-3.5 h-3.5" />} label={t("results.safety")} value={p.safety} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {result.organic_alternatives && result.organic_alternatives.length > 0 && (
              <Section title={t("results.organic")}>
                <div className="grid gap-3">
                  {result.organic_alternatives.map((s, i) => (
                    <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl border border-success/20 bg-success/5 hover:bg-success/10 transition-colors group">
                      <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                        <Leaf className="w-4 h-4 text-success" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground/90 leading-relaxed font-medium">
                          {s}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {result.prevention?.length > 0 && (
              <Section title={t("results.prevention")}>
                <ul className="text-sm space-y-1 list-disc pl-5 text-muted-foreground">
                  {result.prevention.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </Section>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">{title}</h4>
    {children}
  </div>
);

const InstructionRow = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="flex gap-2.5">
    <div className="w-6 h-6 rounded-md bg-background flex items-center justify-center text-primary shrink-0 mt-0.5">
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-sm text-foreground/90 mt-0.5">{value}</p>
    </div>
  </div>
);

const ConfidenceRing = ({ value }: { value: number }) => {
  const { t } = useTranslation();
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const r = 22;
  const c = 2 * Math.PI * r;
  const offset = c - (v / 100) * c;
  return (
    <div className="relative w-14 h-14 shrink-0" aria-label={`${v}% confidence`}>
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="5" />
        <circle
          cx="28" cy="28" r={r} fill="none"
          stroke="hsl(var(--primary))" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-semibold leading-none">{v}%</span>
        <span className="text-[9px] text-muted-foreground mt-0.5">{t("results.confidence")}</span>
      </div>
    </div>
  );
};