import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Anonymous HIV Risk Assessment submissions
 * No user identification required - completely anonymous
 * Stores assessment responses and AI analysis results
 */
export const assessments = mysqlTable("assessments", {
  id: int("id").autoincrement().primaryKey(),
  /** Unique session identifier for tracking (not linked to user identity) */
  sessionId: varchar("sessionId", { length: 64 }).notNull().unique(),
  /** Risk level classification: low, moderate, high */
  riskLevel: mysqlEnum("riskLevel", ["low", "moderate", "high"]).notNull(),
  /** Numeric risk score (0-30 scale) for percentage calculation */
  riskScore: int("riskScore").notNull().default(0),
  /** AI-generated recommendation text */
  recommendation: text("recommendation").notNull(),
  /** Whether testing is recommended */
  shouldTest: int("shouldTest").notNull(),
  /** JSON-encoded assessment responses (no PII) */
  responses: text("responses").notNull(), // JSON string
  /** Whether owner was notified (for high-risk results) */
  ownerNotified: int("ownerNotified").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = typeof assessments.$inferInsert;