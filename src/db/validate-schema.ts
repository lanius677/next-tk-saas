import { users } from "@/db/schema";
import { z } from "zod";
import { createInsertSchema } from "drizzle-zod";

// 🔥 自动生成 Zod Schema
export const createUserSchema = createInsertSchema(users, {
  // 可选：覆盖或增强自动生成的规则
  name: (schema) => schema.min(1).max(100),
  email: z.email(),
});

export type UserInput = z.infer<typeof createUserSchema>;