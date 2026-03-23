import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Navbar } from "@/components/layout/Navbar";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Search,
  Filter,
  Shield,
  Users,
  FileWarning,
  Activity,
  Eye,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from "lucide-react";

const mockStats = {
  totalUploads: 1247,
  tamperedDetections: 89,
  acceptedEvidence: 1098,
  activeUsers: 42,
};

const mockSuspiciousEvidence = [
  {
    id: "1",
    fileName: "document_scan_003.png",
    caseId: "CASE-2026-0142",
    trustScore: 45,
    status: "suspicious" as const,
    reason: "Inconsistent compression artifacts detected",
    uploadedBy: "Det. Johnson",
    uploadDate: "2026-01-14",
  },
  {
    id: "2",
    fileName: "photo_evidence_007.jpg",
    caseId: "CASE-2026-0135",
    trustScore: 23,
    status: "tampered" as const,
    reason: "Splicing detected in multiple regions",
    uploadedBy: "Off. Martinez",
    uploadDate: "2026-01-13",
  },
  {
    id: "3",
    fileName: "screenshot_modified.png",
    caseId: "CASE-2026-0128",
    trustScore: 31,
    status: "tampered" as const,
    reason: "Metadata manipulation detected",
    uploadedBy: "Det. Chen",
    uploadDate: "2026-01-12",
  },
];

export default function Admin() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredEvidence = mockSuspiciousEvidence.filter((e) => {
    const matchesSearch =
      e.fileName.toLowerCase().includes(search.toLowerCase()) ||
      e.caseId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "suspicious" && e.status === "suspicious") ||
      (statusFilter === "tampered" && e.status === "tampered");
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Shield className="w-6 h-6 text-primary" />
            Admin Panel
          </h1>
          <p className="text-muted-foreground">
            System monitoring and evidence oversight
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs text-trust-genuine font-medium">+12.5%</span>
            </div>
            <p className="text-2xl font-bold">{mockStats.totalUploads.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Total Uploads</p>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-trust-tampered/10 flex items-center justify-center">
                <FileWarning className="w-5 h-5 text-trust-tampered" />
              </div>
              <span className="text-xs text-trust-tampered font-medium">7.1%</span>
            </div>
            <p className="text-2xl font-bold">{mockStats.tamperedDetections}</p>
            <p className="text-sm text-muted-foreground">Tampered Detections</p>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-trust-genuine/10 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-trust-genuine" />
              </div>
              <span className="text-xs text-trust-genuine font-medium">88.1%</span>
            </div>
            <p className="text-2xl font-bold">{mockStats.acceptedEvidence.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Accepted Evidence</p>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <Activity className="w-4 h-4 text-trust-genuine animate-pulse" />
            </div>
            <p className="text-2xl font-bold">{mockStats.activeUsers}</p>
            <p className="text-sm text-muted-foreground">Active Users</p>
          </div>
        </div>

        {/* Suspicious Evidence Section */}
        <div className="glass-card">
          <div className="p-5 border-b border-border/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-trust-suspicious" />
                <h2 className="font-semibold text-lg">Flagged Evidence</h2>
              </div>

              <div className="flex gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Flagged</SelectItem>
                    <SelectItem value="suspicious">Suspicious</SelectItem>
                    <SelectItem value="tampered">Tampered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="divide-y divide-border/30">
            {filteredEvidence.map((item) => (
              <div
                key={item.id}
                className="p-5 hover:bg-secondary/20 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium truncate">{item.fileName}</h3>
                      <StatusBadge status={item.status} size="sm" />
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {item.reason}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>Case: {item.caseId}</span>
                      <span>By: {item.uploadedBy}</span>
                      <span>Date: {item.uploadDate}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-trust-tampered">
                        {item.trustScore}%
                      </p>
                      <p className="text-xs text-muted-foreground">Trust Score</p>
                    </div>

                    <Link to={`/analysis/${item.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4" />
                        Review
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredEvidence.length === 0 && (
            <div className="p-12 text-center">
              <CheckCircle2 className="w-12 h-12 text-trust-genuine mx-auto mb-4" />
              <p className="font-medium">No flagged evidence found</p>
              <p className="text-sm text-muted-foreground">
                All evidence matching your filters has been verified as authentic
              </p>
            </div>
          )}
        </div>

        {/* Read-only Notice */}
        <div className="mt-8 p-4 rounded-lg border border-border/50 bg-secondary/20 flex items-start gap-3">
          <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-sm">Read-Only Access</p>
            <p className="text-sm text-muted-foreground">
              For security purposes, stored evidence cannot be modified or deleted.
              All actions are logged and auditable.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
