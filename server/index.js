import express from "express";

const app = express();
const PORT = process.env.PORT || 3001;
const BKN_API = "https://api-rekrutmen.bkn.go.id/portal/api/spf";

app.get("/api/formasi", async (_req, res) => {
  try {
    const upstream = await fetch(BKN_API, {
      method: "GET",
      headers: {
        "Accept": "application/json, text/plain, */*",
        "User-Agent": "Mozilla/5.0",
        "Referer": "https://sscasn.bkn.go.id/daftar-formasi/",
        "Origin": "https://sscasn.bkn.go.id"
      },
      signal: AbortSignal.timeout(20000)
    });

    const body = await upstream.text();

    if (!upstream.ok) {
      console.error("BKN upstream status:", upstream.status, body.slice(0, 500));
      return res.status(upstream.status).json({
        error: true,
        message: `API BKN mengembalikan HTTP ${upstream.status}. Server BKN mungkin membatasi request dari luar situs resminya.`,
        upstreamStatus: upstream.status,
        details: body.slice(0, 500)
      });
    }

    let result;
    try {
      result = JSON.parse(body);
    } catch {
      return res.status(502).json({
        error: true,
        message: "Respons dari API BKN bukan JSON yang valid."
      });
    }

    res.set("Cache-Control", "public, max-age=60");
    return res.json(result);
  } catch (error) {
    console.error("Proxy error:", error);
    return res.status(502).json({
      error: true,
      message: error.name === "TimeoutError"
        ? "Koneksi ke API BKN timeout."
        : "Server proxy gagal menghubungi API BKN."
    });
  }
});

app.listen(PORT, () => {
  console.log(`BKN proxy berjalan di http://localhost:${PORT}`);
});
