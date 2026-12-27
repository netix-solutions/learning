// A tiny stand-in for Supabase, so the app can be tested signed in without the
// real database. It holds one made-up family in memory and knows only the calls
// those screens make. Run: node mobile/tests/stand-in-supabase.mjs [port]
import { createServer } from "node:http";

const port = Number(process.argv[2] ?? 54999);
const PARENT = "11111111-1111-4111-8111-111111111111";
const KID = "22222222-2222-4222-8222-222222222222";
const EMAIL = "parent@example.com";
const PASSWORD = "sunny-day-1";
const since = "2026-01-01T00:00:00Z";

const users = new Map([
  [PARENT, { id: PARENT, aud: "authenticated", role: "authenticated", email: EMAIL, user_metadata: { role: "parent", phone: "8135550100" }, app_metadata: {}, created_at: since }],
  [KID, { id: KID, aud: "authenticated", role: "authenticated", email: "robin@students.local", user_metadata: { role: "student" }, app_metadata: {}, created_at: since }],
]);
const tables = {
  profiles: [
    { id: PARENT, role: "parent", display_name: "Sam", username: null, grade: null, avatar: "fox", xp: 0, streak_count: 0, created_at: since },
    { id: KID, role: "student", display_name: "Robin", username: "robin", grade: "2", avatar: "fox", xp: 120, streak_count: 2, created_at: since },
  ],
  parent_child: [{ parent_id: PARENT, child_id: KID }],
  app_settings: [{ id: "singleton", billing_enabled: process.env.BILLING === "on" }],
  subscriptions: [],
  coupon_redemptions: [],
};
const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const token = (id) => `${part({ alg: "HS256", typ: "JWT" })}.${part({ sub: id, exp: Math.floor(Date.now() / 1000) + 3600, aud: "authenticated", role: "authenticated" })}.c2ln`;
const caller = (req) => {
  try { return users.get(JSON.parse(Buffer.from(req.headers.authorization.split(".")[1], "base64url")).sub); } catch { return undefined; }
};

const clock = () => new Date().toISOString().slice(11, 23);
createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  // A request that never finishes is the first thing to look for when a test stalls.
  console.log(clock(), "asked", req.method, url.pathname);
  res.on("close", () => console.log(clock(), res.writableFinished ? "answered" : "DROPPED", req.method, url.pathname));
  let text = "";
  for await (const chunk of req) text += chunk;
  const body = text && req.headers["content-type"]?.includes("json") ? JSON.parse(text) : {};
  const send = (status, value) => { res.writeHead(status, { "content-type": "application/json" }); res.end(value === undefined ? "" : JSON.stringify(value)); };

  if (url.pathname === "/state") return send(200, { users: users.size });
  if (url.pathname === "/auth/v1/token") {
    const user = [...users.values()].find((u) => u.email === body.email);
    if (!user || user.id !== PARENT || body.password !== PASSWORD) return send(400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
    return send(200, { access_token: token(user.id), token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "refresh", user });
  }
  if (url.pathname === "/auth/v1/user") { const user = caller(req); return user ? send(200, user) : send(401, { msg: "No user" }); }
  if (url.pathname === "/auth/v1/logout") return send(204);
  const account = url.pathname.match(/^\/auth\/v1\/admin\/users\/(.+)$/)?.[1];
  if (account && req.method === "DELETE") {
    users.delete(account);
    tables.profiles = tables.profiles.filter((p) => p.id !== account);
    tables.parent_child = tables.parent_child.filter((l) => l.parent_id !== account && l.child_id !== account);
    return send(200, {});
  }
  if (account) return users.has(account) ? send(200, users.get(account)) : send(404, { msg: "User not found" });

  if (url.pathname === "/rest/v1/rpc/get_my_children")
    return send(200, tables.parent_child.map((l) => ({ ...tables.profiles.find((p) => p.id === l.child_id), total_attempts: 40, total_correct: 31 })));
  const table = url.pathname.match(/^\/rest\/v1\/(\w+)$/)?.[1];
  if (table && req.method === "GET") {
    let rows = tables[table] ?? [];
    for (const [key, value] of url.searchParams) {
      const [, op, want] = value.match(/^(eq|neq|in)\.(.*)$/) ?? [];
      if (op === "eq") rows = rows.filter((r) => String(r[key]) === want);
      if (op === "neq") rows = rows.filter((r) => String(r[key]) !== want);
      if (op === "in") rows = rows.filter((r) => want.slice(1, -1).split(",").includes(String(r[key])));
    }
    if (req.headers.accept?.includes("pgrst.object")) return rows.length === 1 ? send(200, rows[0]) : send(406, { code: "PGRST116", message: "no rows" });
    return send(200, rows);
  }
  console.log("not covered:", req.method, req.url);
  return send(200, url.pathname.includes("/rpc/") ? null : []);
}).listen(port, "127.0.0.1", () => console.log(`Stand-in Supabase on ${port}`));
