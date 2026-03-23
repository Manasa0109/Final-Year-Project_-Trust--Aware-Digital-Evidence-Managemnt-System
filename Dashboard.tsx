import { useState, useEffect } from "react";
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
import { TrustMeter } from "@/components/TrustMeter";
import { StatusBadge } from "@/components/StatusBadge";
import { Navbar } from "@/components/layout/Navbar";
import {
  Search,
  Filter,
  Upload,
  Eye,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  FileImage,
  Calendar,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api, Evidence } from "@/services/api";

interface EvidenceMock {
  id: string;
  fileName: string;
  caseId: string;
  trustScore: number;
  status: "genuine" | "suspicious" | "tampered" | "pending";
  uploadDate: string;
  uploadedBy: string;
  type: string;
}

const mockEvidence: EvidenceMock[] = [
  {
    id: "1",
    fileName: "crime_scene_001.jpg",
    caseId: "CASE-2026-0142",
    trustScore: 87,
    status: "genuine",
    uploadDate: "2026-01-15",
    uploadedBy: "Det. Johnson",
    type: "Photograph",
  },
  // ... rest of mock evidence removed for brevity in state but kept for initial load if needed
];

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEvidence = async () => {
      try {
        console.log("Fetching evidence from API...");
        const data = await api.getEvidence();
        console.log("Evidence fetched successfully:", data);
        setEvidence(data.evidence || []);
      } catch (error) {
        console.error("Failed to fetch evidence:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvidence();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="container mx-auto px-4 pt-24 pb-16 flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading evidence...</p>
          </div>
        </main>
      </div>
    );
  }

  const filteredEvidence = evidence.filter((e) => {
    const matchesSearch =
      (e.fileName || "").toLowerCase().includes(search.toLowerCase()) ||
      (e.caseId || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Stats
  const stats = {
    total: evidence.length,
    accepted: evidence.filter((e) => e.status === "genuine").length,
    suspicious: evidence.filter((e) => e.status === "suspicious").length,
    rejected: evidence.filter((e) => e.status === "tampered").length,
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">Evidence Dashboard</h1>
            <p className="text-muted-foreground">
              Manage and monitor all digital evidence records
            </p>
          </div>
          <Link to="/upload">
            <Button variant="hero">
              <Upload className="w-4 h-4" />
              Upload Evidence
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="glass-card p-5">
            <p className="text-sm text-muted-foreground mb-1">Total Evidence</p>
            <p className="text-3xl font-bold">{stats.total}</p>
          </div>
          <div className="glass-card p-5 border-l-4 border-l-trust-genuine">
            <p className="text-sm text-muted-foreground mb-1">Real</p>
            <p className="text-3xl font-bold text-trust-genuine">{stats.accepted}</p>
          </div>
          <div className="glass-card p-5 border-l-4 border-l-trust-suspicious">
            <p className="text-sm text-muted-foreground mb-1">Artificial</p>
            <p className="text-3xl font-bold text-trust-suspicious">{stats.suspicious}</p>
          </div>
          <div className="glass-card p-5 border-l-4 border-l-trust-tampered">
            <p className="text-sm text-muted-foreground mb-1">Deepfake</p>
            <p className="text-3xl font-bold text-trust-tampered">{stats.rejected}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by filename or case ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="genuine">Real</SelectItem>
                <SelectItem value="suspicious">Artificial</SelectItem>
                <SelectItem value="tampered">Deepfake</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Evidence Table */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-4 px-5 text-sm font-semibold text-muted-foreground">
                    Evidence
                  </th>
                  <th className="text-left py-4 px-5 text-sm font-semibold text-muted-foreground hidden md:table-cell">
                    Case ID
                  </th>
                  <th className="text-left py-4 px-5 text-sm font-semibold text-muted-foreground">
                    Trust Score
                  </th>
                  <th className="text-left py-4 px-5 text-sm font-semibold text-muted-foreground">
                    Status
                  </th>
                  <th className="text-left py-4 px-5 text-sm font-semibold text-muted-foreground hidden lg:table-cell">
                    Date
                  </th>
                  <th className="text-right py-4 px-5 text-sm font-semibold text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredEvidence.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-border/30 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center overflow-hidden shrink-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <FileImage className="w-5 h-5 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium truncate max-w-[200px]">
                            {item.fileName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.type} • {item.uploadedBy}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-5 hidden md:table-cell">
                      <span className="font-mono text-sm">{item.caseId}</span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="w-32">
                        {item.status === "pending" ? (
                          <span className="text-sm text-muted-foreground">Pending...</span>
                        ) : (
                          <TrustMeter score={item.trustScore} showLabel={false} size="sm" />
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <StatusBadge status={item.status} size="sm" />
                    </td>
                    <td className="py-4 px-5 hidden lg:table-cell">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {item.uploadDate}
                      </div>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={`/analysis/${item.id}`}>
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to={`/custody/${item.id}`}>
                              <Calendar className="w-4 h-4 mr-2" />
                              Chain of Custody
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between py-4 px-5 border-t border-border/50">
            <p className="text-sm text-muted-foreground">
              Showing {filteredEvidence.length} of {evidence.length} records
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" disabled>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" disabled>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
