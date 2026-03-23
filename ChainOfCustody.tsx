import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import {
  Upload,
  Brain,
  Database,
  Box,
  Eye,
  Shield,
  ArrowLeft,
  ExternalLink,
  User,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { api, CustodyEvent } from "@/services/api";

// Mock data removed in favor of API fetching

const iconMap = {
  upload: Upload,
  verification: Brain,
  blockchain: Database,
  ipfs: Box,
  access: Eye,
};

const colorMap = {
  upload: "bg-primary/20 text-primary border-primary/30",
  verification: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  blockchain: "bg-trust-genuine/20 text-trust-genuine border-trust-genuine/30",
  ipfs: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  access: "bg-muted text-muted-foreground border-border",
};

export default function ChainOfCustody() {
  const { id } = useParams();
  const [events, setEvents] = useState<CustodyEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      if (id) {
        try {
          setIsLoading(true);
          const data = await api.getCustodyEvents(id);
          setEvents(data.events);
        } catch (error) {
          console.error("Failed to fetch custody events:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchEvents();
  }, [id]);

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-16">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-3">
                <Shield className="w-6 h-6 text-primary" />
                Chain of Custody
              </h1>
              <p className="text-muted-foreground">
                Complete audit trail for evidence ID: {id}
              </p>
            </div>
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Vertical Line */}
            <div className="absolute left-[27px] top-0 bottom-0 w-0.5 bg-border" />

            <div className="space-y-6">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="text-muted-foreground">Retrieving custody trail...</p>
                </div>
              ) : events.length === 0 ? (
                <div className="text-center py-20 glass-card">
                  <p className="text-muted-foreground">No events recorded for this evidence.</p>
                </div>
              ) : (
                events.map((event, index) => {
                const Icon = iconMap[event.type];
                const colorClass = colorMap[event.type];

                return (
                  <div
                    key={event.id}
                    className="relative flex gap-4 animate-fade-in"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    {/* Icon */}
                    <div
                      className={cn(
                        "relative z-10 w-14 h-14 rounded-xl flex items-center justify-center border shrink-0",
                        colorClass
                      )}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 glass-card p-5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{event.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>{formatDate(event.timestamp)}</span>
                          <span>•</span>
                          <span>{formatTime(event.timestamp)}</span>
                        </div>
                      </div>

                      <p className="text-muted-foreground mb-3">
                        {event.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span>{event.user}</span>
                        </div>

                        {event.txHash && (
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-muted-foreground truncate max-w-[200px]">
                              {event.txHash}
                            </span>
                            <Button variant="ghost" size="sm" className="h-6 px-2">
                              <ExternalLink className="w-3 h-3" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Summary */}
          {!isLoading && events.length > 0 && (
            <div className="glass-card p-6 mt-10">
              <h2 className="font-semibold mb-4">Custody Summary</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-primary">{events.length}</p>
                  <p className="text-xs text-muted-foreground">Total Events</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-trust-genuine">
                    {events.filter(e => e.type === 'blockchain').length}
                  </p>
                  <p className="text-xs text-muted-foreground">Blockchain Entries</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {events.filter(e => e.type === 'access').length}
                  </p>
                  <p className="text-xs text-muted-foreground">Access Logs</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-purple-400">
                    {events.filter(e => e.type === 'verification').length}
                  </p>
                  <p className="text-xs text-muted-foreground">AI Verifications</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
