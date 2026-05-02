import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { promises as fs } from "fs";
import cors from "cors";
import jwt from "jsonwebtoken";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-change-me";
const DB_PATH = path.join(process.cwd(), "database.sqlite");

// Initialize local SQLite
const sqlite = new Database(DB_PATH);
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    collection_name TEXT,
    data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_collection ON items(collection_name);
`);

// Auth Middleware
const authMiddleware = (req: any, res: any, next: any) => {
  if (req.method === "GET") return next();

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Missing token" });
  }

  const token = authHeader.split(" ")[1];
  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  const api = express.Router();

  // Login
  api.post("/login", (req, res) => {
    const { password } = req.body;
    const adminPass = process.env.ADMIN_PASSWORD || "admin123";
    if (password === adminPass) {
      const token = jwt.sign({ user: "admin" }, JWT_SECRET, { expiresIn: "24h" });
      res.json({ token, user: { email: "admin@example.com" } });
    } else {
      res.status(401).json({ error: "Invalid password" });
    }
  });

  // Get items in collection
  api.get("/collection/:name", (req, res) => {
    const { name } = req.params;
    try {
      const stmt = sqlite.prepare("SELECT data FROM items WHERE collection_name = ? ORDER BY created_at DESC");
      const rows = stmt.all(name) as any[];
      res.json(rows.map(r => JSON.parse(r.data)));
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get specific doc
  api.get("/doc/:collection/:id", (req, res) => {
    const { collection, id } = req.params;
    try {
      const stmt = sqlite.prepare("SELECT data FROM items WHERE id = ? AND collection_name = ?");
      const row = stmt.get(id, collection) as any;
      res.json(row ? JSON.parse(row.data) : {});
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Protected Routes
  api.use(authMiddleware);

  // Set doc
  api.post("/doc/:collection/:id", (req, res) => {
    const { collection, id } = req.params;
    const data = req.body;
    try {
      const stmtGet = sqlite.prepare("SELECT data FROM items WHERE id = ? AND collection_name = ?");
      const existing = stmtGet.get(id, collection) as any;

      if (existing) {
        const merged = { ...JSON.parse(existing.data), ...data };
        sqlite.prepare("UPDATE items SET data = ? WHERE id = ? AND collection_name = ?")
          .run(JSON.stringify(merged), id, collection);
        res.json(merged);
      } else {
        sqlite.prepare("INSERT INTO items (id, collection_name, data) VALUES (?, ?, ?)")
          .run(id, collection, JSON.stringify(data));
        res.json(data);
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Add item to collection
  api.post("/collection/:name", (req, res) => {
    const { name } = req.params;
    const itemData = req.body;
    if (!itemData.id) itemData.id = Date.now().toString();
    try {
      sqlite.prepare("INSERT INTO items (id, collection_name, data) VALUES (?, ?, ?)")
        .run(itemData.id, name, JSON.stringify(itemData));
      res.json(itemData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update item
  api.put("/collection/:name/:id", (req, res) => {
    const { name, id } = req.params;
    const itemData = req.body;
    try {
      sqlite.prepare("UPDATE items SET data = ? WHERE id = ? AND collection_name = ?")
        .run(JSON.stringify(itemData), id, name);
      res.json({ status: "ok" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete item
  api.delete("/collection/:name/:id", (req, res) => {
    const { name, id } = req.params;
    try {
      sqlite.prepare("DELETE FROM items WHERE id = ? AND collection_name = ?")
        .run(id, name);
      res.json({ status: "ok" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.use("/api", api);

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
