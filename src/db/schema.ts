import {
  boolean,
  timestamp,
  pgTable,
  text,
  primaryKey,
  integer,
  varchar,
  uuid,
} from "drizzle-orm/pg-core"
import postgres from "postgres"
import { drizzle } from "drizzle-orm/postgres-js"
import type { AdapterAccountType } from "@auth/core/adapters"
import { relations } from "drizzle-orm"

// 数据库连接字符串，用于连接 PostgreSQL 数据库
const connectionString = "postgres://postgres:postgres@localhost:5432/drizzle"
// 创建 PostgreSQL 连接池实例，最大连接数为 1
const pool = postgres(connectionString, { max: 1 })

// 使用 drizzle-orm 初始化数据库客户端实例
export const db = drizzle(pool)

// 定义 users 表结构，用于存储用户基本信息
export const users = pgTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
})

// 定义 accounts 表结构，用于存储第三方账户信息，与 users 表关联
export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    {
      // 设置 provider 和 providerAccountId 为联合主键
      compoundKey: primaryKey({
        columns: [account.provider, account.providerAccountId],
      }),
    },
  ]
)

// 定义 sessions 表结构，用于存储用户会话信息
export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
})

// 定义 verificationTokens 表结构，用于存储邮箱验证令牌信息
export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (verificationToken) => [
    {
      // 设置 identifier 和 token 为联合主键
      compositePk: primaryKey({
        columns: [verificationToken.identifier, verificationToken.token],
      }),
    },
  ]
)

// 定义 authenticators 表结构，用于存储 WebAuthn 认证器信息
export const authenticators = pgTable(
  "authenticator",
  {
    credentialID: text("credentialID").notNull().unique(),
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    providerAccountId: text("providerAccountId").notNull(),
    credentialPublicKey: text("credentialPublicKey").notNull(),
    counter: integer("counter").notNull(),
    credentialDeviceType: text("credentialDeviceType").notNull(),
    credentialBackedUp: boolean("credentialBackedUp").notNull(),
    transports: text("transports"),
  },
  (authenticator) => [
    {
      // 设置 userId 和 credentialID 为联合主键
      compositePK: primaryKey({
        columns: [authenticator.userId, authenticator.credentialID],
      }),
    },
  ]
)

// 定义 files 表结构，用于存储用户上传的文件信息
// export const files = pgTable("files", {
//   id: text("id")
//     .primaryKey()
//     .$defaultFn(() => crypto.randomUUID()),
//   name: text("name").notNull(),
//   size: integer("size").notNull(),
//   type: text("type").notNull(),
//   url: text("url").notNull(),
//   userId: text("userId")
//     .notNull()
//     .references(() => users.id, { onDelete: "cascade" }),
//   uploadedAt: timestamp("uploadedAt", { mode: "date" }).notNull().defaultNow(),
// })


// 定义 files 表结构，用于存储用户上传的文件信息
export const files = pgTable("files", {
  id: uuid("id").notNull().primaryKey().defaultRandom(),
  name:varchar("name",{length:100}).notNull(),
  type:varchar("type",{length:100}).notNull(),
  createdAt: timestamp("created_at",{mode:"date"}).notNull().defaultNow(),
  deleteAt: timestamp("delete_at",{mode:"date"}),
  path: varchar("path",{length:1024}).notNull(),
  url: varchar("url",{length:1024}).notNull(),
  userId:text("user_id").notNull(),
  contentType:varchar("content_type",{length:100}).notNull(),
})

// 定义 files 表与其他表的关系，建立文件与用户的一对一关联
export const filesRelations=relations(files,({one})=>({
  files:one(users,{fields:[files.userId],references:[users.id]})
}))