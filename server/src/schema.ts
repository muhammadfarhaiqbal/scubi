import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const chats = sqliteTable("chats", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull().default("New chat"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  chatId: integer("chat_id").notNull(),
  role: text("role", { enum: ["user", "assistant"] }).notNull(),
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
export const goals = sqliteTable("goals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  detail: text("detail").notNull().default(""),
  progress: integer("progress").notNull().default(0),
  done: integer("done").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
export const savedItems = sqliteTable("saved_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull().default("note"),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey(),
  assistantName: text("assistant_name").notNull().default("Nova"),
  userName: text("user_name").notNull().default("Farhan"),
  tokenBalance: integer("token_balance").notNull().default(100),
  wakeEnabled: integer("wake_enabled").notNull().default(0),
});
export const connectedApps = sqliteTable("connected_apps", {
  appId: text("app_id").primaryKey(),
  connected: integer("connected").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
export const appTasks = sqliteTable("app_tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  appId: text("app_id").notNull(),
  appName: text("app_name").notNull(),
  command: text("command").notNull(),
  summary: text("summary").notNull(),
  status: text("status", { enum: ["running", "done", "failed"] }).notNull().default("running"),
  result: text("result").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
export const tokenPurchases = sqliteTable("token_purchases", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  planId: text("plan_id").notNull(),
  planName: text("plan_name").notNull(),
  tokens: integer("tokens").notNull(),
  pricePkr: integer("price_pkr").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const paperAccount = sqliteTable("paper_account", {
  id: integer("id").primaryKey(),
  cash: real("cash").notNull().default(100000),
});
export const paperHoldings = sqliteTable("paper_holdings", {
  symbol: text("symbol").primaryKey(),
  qty: real("qty").notNull(),
  avgCost: real("avg_cost").notNull(),
});
export const paperTrades = sqliteTable("paper_trades", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  symbol: text("symbol").notNull(),
  side: text("side", { enum: ["buy", "sell"] }).notNull(),
  qty: real("qty").notNull(),
  price: real("price").notNull(),
  total: real("total").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const contacts = sqliteTable("contacts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
