import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import admin from "firebase-admin";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve frontend static files
const frontendDir = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendDir));

// Initialize Firebase Admin SDK
let db = null;
let initError = null;
const serviceAccountPath = path.join(__dirname, "serviceAccountKey.json");

try {
  if (admin.apps.length > 0) {
    db = admin.firestore();
  } else if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    db = admin.firestore();
  } else if (
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    process.env.FUNCTION_TARGET ||
    process.env.K_SERVICE
  ) {
    admin.initializeApp();
    db = admin.firestore();
  } else {
    initError = "Missing backend/serviceAccountKey.json (see README.md for setup).";
  }
} catch (err) {
  initError = `Firebase Admin init failed: ${err.message}`;
}

function requireDb(req, res, next) {
  if (!db) {
    return res.status(503).json({
      error: initError || "Firebase is not configured yet."
    });
  }
  next();
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    ok: Boolean(db),
    configured: Boolean(db),
    message: db ? "Firebase Admin connected." : initError
  });
});

// READ: Get all items
app.get("/api/items", requireDb, async (req, res) => {
  try {
    const snapshot = await db
      .collection("items")
      .orderBy("createdAt", "desc")
      .get();

    const items = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE: Add a new item
app.post("/api/items", requireDb, async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const description = String(req.body.description || "").trim();

    if (!title) {
      return res.status(400).json({ error: "Title is required." });
    }

    const docRef = await db.collection("items").add({
      title,
      description,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(201).json({ id: docRef.id, title, description });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE: Edit an existing item
app.put("/api/items/:id", requireDb, async (req, res) => {
  try {
    const { id } = req.params;
    const title = String(req.body.title || "").trim();
    const description = String(req.body.description || "").trim();

    if (!title) {
      return res.status(400).json({ error: "Title is required." });
    }

    const docRef = db.collection("items").doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return res.status(404).json({ error: "Item not found." });
    }

    await docRef.update({
      title,
      description,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json({ id, title, description });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE: Remove an item
app.delete("/api/items/:id", requireDb, async (req, res) => {
  try {
    const { id } = req.params;
    const docRef = db.collection("items").doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return res.status(404).json({ error: "Item not found." });
    }

    await docRef.delete();
    res.json({ deleted: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    if (!db) {
      console.warn(`Warning: ${initError}`);
    }
  });
}

export default app;
