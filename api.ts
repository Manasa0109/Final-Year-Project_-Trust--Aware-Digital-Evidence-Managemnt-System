const API_BASE_URL = "http://localhost:8000/api";

export interface AnalysisResponse {
  id: number;
  result: "Real" | "Suspicious" | "Artificial";
  confidence: number;
  trust_score: number;
  grad_cam: string;
  heatmap: string;
  input_image_url: string;
  metadata: {
    analysis_id?: string;
    source_analysis?: {
      detected_source: string;
      compression_level: string;
      artifact_score: number;
    };
    uncertainty_analysis?: {
      score: number;
      note: string;
      method: string;
    };
    raw_scores?: Record<string, string>;
  };
}

export interface AnomalyAnalysisResponse {
  anomaly_score: number;
  anomalies: Record<string, number>;
  allow_blockchain: boolean;
  
  heatmap_url: string;
  method: string;
  mode: "face" | "compression" | "conservative";
  weights: Record<string, number>;
}
export interface CustodyEvent {
  id: string;
  type: "upload" | "blockchain" | "ipfs" | "verification" | "access";
  title: string;
  description: string;
  timestamp: string;
  user: string;
  txHash?: string;
  cid?: string;
}

export const api = {
  analyzeImage: async (file: File): Promise<AnalysisResponse> => {
    const formData = new FormData();
    formData.append("input_image", file);

    const res = await fetch(`${API_BASE_URL}/analyze/`, {
      method: "POST",
      body: formData,
    });
    return res.json();
  },

  getAnalysisResult: async (id: string | number): Promise<AnalysisResponse> => {
    const res = await fetch(`${API_BASE_URL}/analysis/${id}/`);
    return res.json();
  },

  advancedForensics: async (analysisId: string, mode: any) => {
    const res = await fetch(`${API_BASE_URL}/advanced-forensics/${analysisId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode }),
    });
    return res.json();
  },

  checkExplanationStability: async (analysisId: string) => {
    const res = await fetch(`${API_BASE_URL}/analysis/${analysisId}/stability`, {
      method: "POST",
    });
    return res.json();
  },

  storeToBlockchain: async (analysisId: string) => {
    const res = await fetch(`${API_BASE_URL}/store-blockchain/${analysisId}`, {
      method: "POST",
    });
    return res.json();
  },
  getCustodyEvents: async (custodyId: string) => {
  const res = await fetch(
    `${API_BASE_URL}/custody/events/${custodyId}`
  );
  return res.json();
},

};

