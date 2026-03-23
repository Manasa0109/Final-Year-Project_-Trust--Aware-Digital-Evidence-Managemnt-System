import numpy as np
from skimage import filters
from scipy import fftpack
from scipy.ndimage import zoom
def analyze_gradcam_anomalies(
    heatmap,
    mode="conservative",
    predicted_class="Real"
):
    
    hm = np.asarray(heatmap, dtype=np.float32)
    if hm.ndim > 2:
        hm = np.squeeze(hm)
    if hm.ndim != 2:
        hm = hm[..., 0]
    orig_hm = hm.copy()

    hm = hm - hm.min()
    hm = hm / (hm.max() + 1e-10)

    h, w = hm.shape
    if max(h, w) > 64:
        scale = 64 / max(h, w)
        hm = zoom(hm, (scale, scale), order=1)
    def uniformity_anomaly(hm_raw):
        std = np.std(hm_raw)
        return np.clip((0.25 - std) / 0.25 * 100, 0, 100)
    def boundary_anomaly(hm_norm):
        edges = filters.sobel(hm_norm)
        active = hm_norm > np.percentile(hm_norm, 75)
        if np.sum(active) == 0:
            return 0.0
        return np.mean(np.abs(edges[active])) * 100
    def frequency_anomaly(hm_norm):
        fft = fftpack.fftshift(fftpack.fft2(hm_norm))
        mag = np.abs(fft)
        h, w = mag.shape
        center = mag[h//4:3*h//4, w//4:3*w//4]
        hf_energy = mag.sum() - center.sum()
        return hf_energy / (mag.sum() + 1e-10) * 100
    def symmetry_anomaly(hm_norm):
        if mode not in ["face", "conservative"]:
            return 0.0
        mid = hm_norm.shape[1] // 2
        left = hm_norm[:, :mid]
        right = np.fliplr(hm_norm[:, mid:])
        min_w = min(left.shape[1], right.shape[1])
        if min_w == 0:
            return 0.0
        return np.mean(np.abs(left[:, :min_w] - right[:, :min_w])) * 100
    def concentration_anomaly(hm_norm):
        flat = np.sort(hm_norm.flatten())[::-1]
        cumsum = np.cumsum(flat)
        cumsum /= (cumsum[-1] + 1e-10)
        idx = np.searchsorted(cumsum, 0.8)
        return (idx / len(flat)) * 100
    anomalies = {
        "uniformity": uniformity_anomaly(orig_hm),
        "boundary": boundary_anomaly(hm),
        "frequency": frequency_anomaly(hm),
        "symmetry": symmetry_anomaly(hm),
        "concentration": concentration_anomaly(hm),
    }
    weights = {
        "face": {
            "uniformity": 0.35,
            "symmetry": 0.25,
            "frequency": 0.15,
            "boundary": 0.10,
            "concentration": 0.15,
        },
        "compression": {
            "frequency": 0.40,
            "boundary": 0.25,
            "uniformity": 0.15,
            "symmetry": 0.05,
            "concentration": 0.15,
        },
        "conservative": {
            "uniformity": 0.25,
            "frequency": 0.25,
            "symmetry": 0.15,
            "boundary": 0.15,
            "concentration": 0.20,
        },
    }[mode]
    score = sum(anomalies[k] * weights[k] for k in anomalies)

    if predicted_class.lower() == "real":
        is_clean = score < 45
    else:
        is_clean = score < 25

    faithfulness_flag = (
        anomalies["concentration"] > 60 and
        anomalies["uniformity"] < 30
    )
    if predicted_class.lower() != "real" and is_clean:
        final_decision = "AI image with clean but global explanation"
    elif not is_clean:
        final_decision = "Unstable / suspicious Grad-CAM explanation"
    else:
        final_decision = "Reliable Grad-CAM explanation"
    return {
        "anomaly_score": float(score),
        "is_clean": is_clean,
        "predicted_class": predicted_class,
        "mode": mode,
        "anomalies": anomalies,
        "weights": weights,
        "faithfulness_warning": faithfulness_flag,
        "final_decision": final_decision,
        "research_method": "Grad-CAM Forensic v7.0 (class-aware)",
    }
