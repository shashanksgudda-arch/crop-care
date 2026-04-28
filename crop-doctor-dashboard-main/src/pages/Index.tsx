import { Leaf, ScanLine, ShieldCheck, Sprout } from "lucide-react";
import { UploadAnalyzer } from "@/components/UploadAnalyzer";
import { CropDashboard } from "@/components/CropDashboard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSelector } from "@/components/LanguageSelector";
import heroLeaf from "@/assets/hero-leaf.jpg";
import { useTranslation } from "react-i18next";

const Index = () => {
  const { t } = useTranslation();

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft">
              <Leaf className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <p className="font-semibold leading-none">CropCare</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">AI plant doctor for farmers</p>
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-6">
            <nav className="hidden sm:flex gap-6 text-sm text-muted-foreground">
              <a href="#scan" className="hover:text-foreground transition-colors">{t("nav.scan")}</a>
              <a href="#library" className="hover:text-foreground transition-colors">{t("nav.library")}</a>
              <a href="#how" className="hover:text-foreground transition-colors">{t("nav.how")}</a>
            </nav>
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-hero">
        <div className="container py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full bg-primary-soft text-primary">
              <Sprout className="w-3 h-3" /> {t("hero.badge")}
            </span>
            <h1 className="mt-5 text-4xl md:text-5xl font-semibold tracking-tight leading-tight">
              {t("hero.title")}
            </h1>
            <p className="mt-4 text-muted-foreground text-base md:text-lg max-w-md">
              {t("hero.desc")}
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
              <Stat icon={<ScanLine className="w-4 h-4" />} value="AI" label={t("hero.stat.vision")} />
              <Stat icon={<Leaf className="w-4 h-4" />} value="8+" label={t("hero.stat.crops")} />
              <Stat icon={<ShieldCheck className="w-4 h-4" />} value="Free" label={t("hero.stat.free")} />
            </div>
          </div>
          <div className="relative">
            <img
              src={heroLeaf}
              alt="Healthy green leaf representing crop health"
              width={1280}
              height={800}
              className="rounded-3xl shadow-soft w-full h-auto"
            />
          </div>
        </div>
      </section>

      {/* Scan section */}
      <section id="scan" className="container py-16 md:py-20">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">{t("scan.title")}</h2>
          <p className="text-sm text-muted-foreground mt-1">{t("scan.desc")}</p>
        </div>
        <UploadAnalyzer />
      </section>

      {/* Dashboard / Library */}
      <section id="library" className="bg-secondary/40 border-y border-border/60">
        <div className="container py-16 md:py-20">
          <CropDashboard />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="container py-16 md:py-20">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-center">{t("how.title")}</h2>
        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {[
            { n: "01", t: t("how.step1.title"), d: t("how.step1.desc") },
            { n: "02", t: t("how.step2.title"), d: t("how.step2.desc") },
            { n: "03", t: t("how.step3.title"), d: t("how.step3.desc") },
          ].map((s) => (
            <div key={s.n} className="p-6 rounded-2xl bg-background border border-border/60 shadow-card">
              <p className="text-xs font-mono text-primary">{s.n}</p>
              <h3 className="font-semibold mt-2">{s.t}</h3>
              <p className="text-sm text-muted-foreground mt-1">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="container py-8 text-xs text-muted-foreground flex items-center justify-between">
          <p>© {new Date().getFullYear()} CropCare</p>
          <p>{t("footer.made_with")}</p>
        </div>
      </footer>
    </main>
  );
};

const Stat = ({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) => (
  <div className="rounded-xl bg-background/70 border border-border/60 px-3 py-2.5">
    <div className="flex items-center gap-1.5 text-primary">{icon}<span className="font-semibold text-sm">{value}</span></div>
    <p className="text-[11px] text-muted-foreground mt-0.5">{label}</p>
  </div>
);

export default Index;
