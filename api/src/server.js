import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

const PORT = process.env.API_PORT || 5000;
const STORAGE_DIR = process.env.STORAGE_DIR || "./data";
const WORKER_URL = `http://localhost:${process.env.WORKER_PORT || 8000}`;

const models = new Map();

app.get("/health", (_req, res) => res.json({ ok: true }));

app.get("/models", (_req, res) => {
  res.json({ models: Array.from(models.values()) });
});

app.post("/models", (req, res) => {
  const { name, task } = req.body || {};
  if (!name) return res.status(400).json({ error: "name is required" });

  const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
  const record = {
    id,
    name,
    task: task || "custom",
    filename: "",
    createdAt: new Date().toISOString(),
  };
  models.set(id, record);
  res.status(201).json({ model: record });
});

app.post("/models/:id/artifact", (req, res) => {
  const id = req.params.id;
  const { contentBase64, filename } = req.body || {};
  if (!models.has(id)) return res.status(404).json({ error: "model not found" });
  if (!contentBase64 || !filename) return res.status(400).json({ error: "contentBase64 and filename required" });

  const buf = Buffer.from(contentBase64, "base64");
  const outPath = path.join(STORAGE_DIR, filename);
  fs.writeFileSync(outPath, buf);
  const rec = models.get(id);
  rec.filename = filename;
  models.set(id, rec);
  res.json({ ok: true, model: rec });
});

app.post("/inference/:id", async (req, res) => {
  const id = req.params.id;
  if (!models.has(id)) return res.status(404).json({ error: "model not found" });

  try {
    const r = await fetch(`${WORKER_URL}/run`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: models.get(id),
        input: req.body?.input ?? {},
      }),
    });
    const data = await r.json();
    res.status(r.ok ? 200 : 500).json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "worker_unreachable" });
  }
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
