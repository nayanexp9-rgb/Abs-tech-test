import { Hono, Context, Next } from "hono";
import { handle } from "hono/cloudflare-pages";

interface Env {
  DB: any; // D1Database (provided by Cloudflare)
  ADMIN_PASSWORD?: string;
  JWT_SECRET?: string;
}

const app = new Hono<{ Bindings: Env }>().basePath("/api");

// 1. Auth Middleware
const authMiddleware = async (c: Context<{ Bindings: Env }>, next: Next) => {
  if (c.req.method === "GET") return await next();
  
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized: Missing token" }, 401);
  }
  return await next();
};

// 3. API Routes
app.post("/login", async (c) => {
  const { password } = await c.req.json();
  const adminPass = c.env.ADMIN_PASSWORD || "admin123";
  if (password === adminPass) {
    return c.json({
      token: "production-jwt-token",
      user: { email: "admin@example.com" },
    });
  }
  return c.json({ error: "Invalid password" }, 401);
});

// Get Collection
app.get("/collection/:name", async (c) => {
  const name = c.req.param("name");
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT * FROM items WHERE collection_name = ? ORDER BY created_at DESC"
    ).bind(name).all();
    return c.json(results.map(r => JSON.parse(r.data as string)));
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Get Individual Doc
app.get("/doc/:collection/:id", async (c) => {
  const { collection, id } = c.req.param();
  try {
    const row = await c.env.DB.prepare(
      "SELECT data FROM items WHERE id = ? AND collection_name = ?"
    ).bind(id, collection).first();
    return c.json(row ? JSON.parse(row.data) : {});
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Protected Write Ops
app.use("*", authMiddleware);

app.post("/doc/:collection/:id", async (c) => {
  const { collection, id } = c.req.param();
  const data = await c.req.json();
  const db = c.env.DB;
  
  try {
    const existing = await db.prepare(
      "SELECT * FROM items WHERE id = ? AND collection_name = ?"
    ).bind(id, collection).first();
    
    if (existing) {
      const merged = { ...JSON.parse(existing.data), ...data };
      await db.prepare(
        "UPDATE items SET data = ? WHERE id = ? AND collection_name = ?"
      ).bind(JSON.stringify(merged), id, collection).run();
      return c.json(merged);
    } else {
      await db.prepare(
        "INSERT INTO items (id, collection_name, data) VALUES (?, ?, ?)"
      ).bind(id, collection, JSON.stringify(data)).run();
      return c.json(data);
    }
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.post("/collection/:name", async (c) => {
  const { name } = c.req.param();
  const itemData = await c.req.json();
  if (!itemData.id) itemData.id = Date.now().toString();
  try {
    await c.env.DB.prepare(
      "INSERT INTO items (id, collection_name, data) VALUES (?, ?, ?)"
    ).bind(itemData.id, name, JSON.stringify(itemData)).run();
    return c.json(itemData);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.put("/collection/:name/:id", async (c) => {
  const { name, id } = c.req.param();
  const itemData = await c.req.json();
  try {
    await c.env.DB.prepare(
      "UPDATE items SET data = ? WHERE id = ? AND collection_name = ?"
    ).bind(JSON.stringify(itemData), id, name).run();
    return c.json({ status: "ok" });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.delete("/collection/:name/:id", async (c) => {
  const { name, id } = c.req.param();
  try {
    await c.env.DB.prepare(
      "DELETE FROM items WHERE id = ? AND collection_name = ?"
    ).bind(id, name).run();
    return c.json({ status: "ok" });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});


export const onRequest = handle(app);
