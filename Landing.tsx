import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FlowDiagram } from "@/components/FlowDiagram";
import { Navbar } from "@/components/layout/Navbar";
import {
  Shield,
  Upload,
  FileSearch,
  Lock,
  Brain,
  Database,
  ArrowRight,
  CheckCircle2,
  ChevronRight
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Authenticity Verification",
    description: "Deep learning models analyze evidence for tampering, providing explainable trust scores with visual heatmaps.",
  },
  {
    icon: Lock,
    title: "Secure Reporting",
    description: "Verified evidence is recorded with cryptographic timestamps, ensuring an immutable trail of forensic analysis.",
  },
  {
    icon: Database,
    title: "Forensic Data Vault",
    description: "Secure storage for all analyzed evidence with multi-layered encryption to protect sensitive investigation data.",
  },
  {
    icon: FileSearch,
    title: "Chain of Custody",
    description: "Complete audit trail of every access, verification, and modification attempt with timestamped logs.",
  },
];

const stats = [
  // { value: "99.7%", label: "Detection Accuracy" },
  // { value: "50ms", label: "Verification Speed" },
  // { value: "100%", label: "Immutable Records" },
  // { value: "0", label: "Data Breaches" },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <Navbar />
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 cyber-grid opacity-30" />
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />

        <div className="container mx-auto px-4 py-32 relative z-10">
          <div className="max-w-4xl mx-auto text-center">

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6 leading-tight animate-fade-in" style={{ animationDelay: "100ms" }}>
              <span className="text-gradient-primary">AI-Verified</span>
              <br />
              <span className="text-foreground">Secure Forensic</span>
              <br />
              <span className="text-muted-foreground">Digital Evidence</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in" style={{ animationDelay: "200ms" }}>
              Revolutionize digital forensics with AI-powered authenticity verification
              and secure encrypted storage. Trust, transparency, and accountability—guaranteed.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: "300ms" }}>
              <Link to="/upload">
                <Button variant="hero" size="xl" className="group">
                  <Upload className="w-5 h-5" />
                  Upload Evidence
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="glass" size="xl" className="group">
                  <FileSearch className="w-5 h-5" />
                  View Records
                  <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Flow Diagram Section */}
      <section className="py-20 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              A seamless workflow from evidence upload to secure, tamper-evident storage
            </p>
          </div>
          <FlowDiagram />
        </div>
      </section>

      {/* Stats Section */}
      {/* <section className="py-16 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="text-center animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="text-3xl sm:text-4xl font-bold text-gradient-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* Features Section */}
      <section className="py-24 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
              Enterprise-Grade Security
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Built for the highest standards of digital forensics and legal compliance
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="glass-card p-6 group hover:border-primary/50 transition-colors animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="glass-card p-8 sm:p-12 text-center max-w-3xl mx-auto relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5" />
            <div className="relative z-10">
              <Shield className="w-12 h-12 text-primary mx-auto mb-6" />
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">
                Ready to Secure Your Evidence?
              </h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                Join leading forensic laboratories and law enforcement agencies
                in the fight against digital evidence tampering.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/upload">
                  <Button variant="hero" size="lg">
                    Upload Evidence
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="outline" size="lg">
                    View Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span className="font-semibold">SecureVault Evidence</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 SecureVault. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
