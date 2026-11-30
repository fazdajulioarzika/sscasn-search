/* global trbtnOverlay */
import { useEffect, useRef } from "react";

const SCRIPT_URL =
  "https://edge-cdn.trakteer.id/js/trbtn-overlay.min.js?v=14-05-2025";
const EMBED_URL = "https://trakteer.id/v1/xxj99dzf7xfgar6mnixh/tip/embed/modal";
const ICON_URL = "https://cdn.trakteer.id/images/mix/cendol.png";

// Tombol dibuat sekali saja, lalu ditempel di tempat komponen berada.
let buttonPromise = null;

function createButton() {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.onerror = () => {
      script.remove();
      reject(new Error("Script Trakteer gagal dimuat."));
    };
    script.onload = () => {
      // Trakteer menaruh tombol tepat sebelum <script class="troverlay">.
      const holder = document.createElement("div");
      const marker = document.createElement("script");
      marker.className = "troverlay";
      holder.appendChild(marker);
      document.body.appendChild(holder);

      const id = trbtnOverlay.init(
        "Dukung Saya di Trakteer",
        "#0F766E",
        EMBED_URL,
        ICON_URL,
        "40",
        "inline"
      );
      trbtnOverlay.draw(id);
      resolve(holder);
    };
    document.body.appendChild(script);
  });
}

export default function TrakteerButton() {
  const containerRef = useRef(null);

  useEffect(() => {
    let active = true;
    buttonPromise ??= createButton();
    buttonPromise
      .then((holder) => {
        if (active) containerRef.current.appendChild(holder);
      })
      // Misalnya diblokir pemblokir iklan: web tetap jalan tanpa tombol.
      .catch(() => {
        buttonPromise = null;
      });

    return () => {
      active = false;
    };
  }, []);

  return <div ref={containerRef} />;
}
