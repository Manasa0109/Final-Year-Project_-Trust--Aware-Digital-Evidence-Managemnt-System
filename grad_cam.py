import numpy as np
import cv2
from PIL import Image
import matplotlib.cm as cm
import os

def save_and_display_gradcam(img_path, heatmap, cam_path, alpha=0.4):

    img = Image.open(img_path).convert("RGB")
    img = np.array(img)

    heatmap = np.uint8(255 * heatmap)
    heatmap = cv2.resize(heatmap, (img.shape[1], img.shape[0]))

    jet = cm.get_cmap("jet")
    jet_colors = jet(np.arange(256))[:, :3]
    jet_heatmap = jet_colors[heatmap]
    jet_heatmap = np.uint8(jet_heatmap * 255)

    heatmap_path = cam_path.replace("gradcam", "heatmap")

    Image.fromarray(jet_heatmap).save(heatmap_path)

    superimposed = jet_heatmap * alpha + img
    superimposed = np.uint8(superimposed)

    
    Image.fromarray(superimposed).save(cam_path)

    print("Saved:")
    print("Heatmap →", heatmap_path)
    print("Overlay →", cam_path)

    return {
        "heatmap_path": heatmap_path,
        "overlay_path": cam_path
    }
