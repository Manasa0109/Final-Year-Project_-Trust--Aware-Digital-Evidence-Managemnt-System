import { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  api,
  AnalysisResponse,
  AnomalyAnalysisResponse,
} from "@/services/api";
import { Navbar } from "@/components/layout/Navbar";
import { XCircle, Target, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
const METRIC_MEANINGS: Record<string, string> = {
  concentration: "How strongly the model focuses on specific regions",
  uniformity: "How evenly attention is spread across the image",
  boundary: "Sensitivity around object or face edges",
  frequency: "Response to noise and compression artifacts",
  symmetry: "Left-right balance of attention",
};
export default function Analysis() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [analysisData, setAnalysisData] =
    useState<AnalysisResponse | null>(location.state?.analysis || null);
  const [isLoading, setIsLoading] =
    useState(!location.state?.analysis && !!id);
  const [error, setError] = useState<string | null>(null);
  const [selectedMode, setSelectedMode] =
    useState<"face" | "compression" | "conservative">("conservative");
  const [advancedResults, setAdvancedResults] =
    useState<AnomalyAnalysisResponse | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [stabilityResult, setStabilityResult] =
    useState<{ explanation_stability: number; stable: boolean } | null>(null);
  const [stabilityLoading, setStabilityLoading] = useState(false);
  useEffect(() => {
    if (!analysisData && id) {
      (async () => {
        try {
          setIsLoading(true);
          const data = await api.getAnalysisResult(id);
          setAnalysisData(data);
        } catch {
          setError("Unable to retrieve analysis result.");
        } finally {
          setIsLoading(false);
        }
      })();
    }
  }, [id, analysisData]);
  const handleAdvancedAnalysis = async () => {
    try {
      setAnalysisLoading(true);
      const analysisId = analysisData?.metadata?.analysis_id;
      if (!analysisId) return alert("Analysis ID missing");

      const res = await api.advancedForensics(analysisId, selectedMode);
      setAdvancedResults(res);
    } catch {
      alert("Advanced analysis failed");
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleStabilityCheck = async () => {
    try {
      setStabilityLoading(true);
      const analysisId = analysisData?.metadata?.analysis_id;
      if (!analysisId) return alert("Analysis ID missing");

      const res = await api.checkExplanationStability(analysisId);
      setStabilityResult(res);
    } catch {
      alert("Stability check failed");
    } finally {
      setStabilityLoading(false);
    }
  };
  const handleProceedToBlockchain = async () => {
    try {
      const analysisId = analysisData?.metadata?.analysis_id;
      if (!analysisId) return alert("Analysis ID missing");

      const res = await api.storeToBlockchain(analysisId);
      navigate(`/custody/${res.custody_id}`);
    } catch {
      alert("Failed to store on blockchain");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <main className="container mx-auto px-4 pt-32 text-center">
          <p className="text-xl font-medium">Analyzing Image…</p>
        </main>
      </div>
    );
  }

  if (error || !analysisData) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <main className="container mx-auto px-4 pt-32 text-center">
          <XCircle className="w-16 h-16 text-gray-500 mx-auto mb-6" />
          <h1 className="text-2xl font-bold mb-4">No Analysis Found</h1>
          <Button onClick={() => navigate("/upload")}>
            Start New Analysis
          </Button>
        </main>
      </div>
    );
  }

  const isSuspicious = analysisData.result === "Suspicious";

  const allowBlockchain =
    analysisData.result === "Real" || analysisData.result === "Suspicious";

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="container mx-auto px-4 py-12 max-w-5xl">

        {/* RESULT */}
        <div className="text-center mb-6">
          <div
            className={cn(
              "inline-block px-8 py-2 rounded-full border font-bold text-2xl uppercase",
              analysisData.result === "Real"
                ? "bg-green-50 border-green-300 text-green-800"
                : analysisData.result === "Suspicious"
                ? "bg-red-50 border-red-300 text-red-800"
                : "bg-gray-100 border-gray-300 text-gray-800"
            )}
          >
            {analysisData.result}
          </div>
        </div>
        {isSuspicious && analysisData.metadata?.source_analysis && (
          <div className="text-center mb-4">
            <span className="text-sm text-gray-600">Image Source:</span>
            <span className="ml-2 px-3 py-1 rounded-full text-sm font-semibold bg-yellow-100 text-yellow-800">
              {analysisData.metadata.source_analysis.detected_source}
            </span>
            <div className="text-xs text-gray-500 mt-1">
              Compression: <b>{analysisData.metadata.source_analysis.compression_level}</b> |
              Artifact Score: {analysisData.metadata.source_analysis.artifact_score}
            </div>
          </div>
        )}
        {isSuspicious && analysisData.metadata?.uncertainty_analysis && (
          <div className="text-center mb-6">
            <div className="inline-block px-4 py-2 bg-yellow-50 text-yellow-800 rounded-lg text-sm font-medium">
              {analysisData.metadata.uncertainty_analysis.note}
            </div>
          </div>
        )}
        {/* IMAGE GRID */}
<div className="p-8 border rounded-2xl shadow-sm">

  <div className="grid md:grid-cols-3 gap-6">

    <div>
      <h3 className="text-sm text-center mb-2">Original Image</h3>
      <img src={analysisData.input_image_url} className="rounded-lg border" />
    </div>

    <div>
      <h3 className="text-sm text-center mb-2">Grad-CAM Heatmap</h3>
      <img src={analysisData.heatmap} className="rounded-lg border" />
    </div>

    <div>
      <h3 className="text-sm text-center mb-2">Overlay Result</h3>
      <img src={analysisData.grad_cam} className="rounded-lg border" />
    </div>

  </div>

  <div className="mt-6 space-y-3">

    <select
      value={selectedMode}
      onChange={(e) => setSelectedMode(e.target.value as any)}
      className="w-full p-3 border rounded-lg"
    >
      <option value="conservative">Conservative (Balanced)</option>
      <option value="face">Face Optimized</option>
      <option value="compression">Compression Optimized</option>
    </select>

    <Button className="w-full" onClick={handleAdvancedAnalysis}>
      <Target className="w-4 h-4 mr-2" /> Advanced Analysis
    </Button>

    <Button variant="outline" className="w-full" onClick={handleStabilityCheck}>
      Verify Explanation Stability
    </Button>

    <Button
      variant="hero"
      className="w-full"
      disabled={!allowBlockchain}
      onClick={handleProceedToBlockchain}
    >
      <Shield className="w-4 h-4 mr-2" /> Store on Blockchain
    </Button>

  </div>

</div>


        {stabilityResult && (
          <div className="mt-8 p-6 border rounded-xl text-center">
            <h2 className="text-xl font-bold mb-2">Explanation Stability</h2>
            <div className="text-4xl font-bold mb-2">
              {stabilityResult.explanation_stability.toFixed(2)}%
            </div>
            <div
              className={cn(
                "text-sm font-semibold",
                stabilityResult.stable ? "text-green-700" : "text-red-700"
              )}
            >
              {stabilityResult.stable
                ? "Explanation is stable"
                : "Explanation is unstable"}
            </div>
          </div>
        )}

        {advancedResults && (
          <div className="mt-10 p-8 border rounded-xl">
            <h2 className="text-2xl font-bold text-center mb-4">
              Advanced Forensics
            </h2>

            <div className="text-center text-5xl font-bold mb-6">
              {advancedResults.anomaly_score.toFixed(2)}%
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {Object.entries(advancedResults.anomalies).map(([k, v]) => (
                <div key={k} className="border p-4 rounded text-center">
                  <div className="font-bold">{k.toUpperCase()}</div>
                  <div className="text-xl font-semibold">
                    {(v as number).toFixed(2)}%
                  </div>
                  <div className="text-xs text-gray-600">
                    {METRIC_MEANINGS[k]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
