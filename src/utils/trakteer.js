/* global trbtnOverlay */
import { TRAKTEER } from "../constants/donation";

// Script dan tombol hanya dibuat sekali.
let loading = null;

function createButton() {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TRAKTEER.scriptUrl;
    script.onerror = () => {
      script.remove();
      reject(new Error("Script Trakteer gagal dimuat."));
    };
    script.onload = () => {
      try {
        // Trakteer menaruh tombol tepat sebelum <script class="troverlay">.
        const marker = document.createElement("script");
        marker.className = "troverlay";
        document.body.appendChild(marker);

        const { text, color, embedUrl, iconUrl, size, position } = TRAKTEER;
        trbtnOverlay.draw(trbtnOverlay.init(text, color, embedUrl, iconUrl, size, position));
        resolve();
      } catch (error) {
        reject(error);
      }
    };
    document.body.appendChild(script);
  });
}

export function loadTrakteerButton() {
  loading ??= createButton().catch((error) => {
    loading = null;
    throw error;
  });
  return loading;
}

// Membuka jendela donasi Trakteer dengan menekan tombol buatannya.
export function openTrakteer() {
  document.querySelector(".trbtn-overlay-container a.trbtn")?.click();
}
