import { fileRouter } from "./router/file";
import { router } from "./trpc-middlewares/trpc";

/**
 * 应用主路由实例
 * 
 * 该路由实例整合了所有子路由，目前包含文件相关路由。
 * 可以通过扩展此对象来添加更多的路由模块。
 * 
 * @example
 * // 使用方式
 * // appRouter.file.someFileOperation()
 */
export const appRouter = router({
  file: fileRouter,
})

/**
 * 应用路由类型定义
 * 
 * 用于类型推断和前后端类型共享，确保类型安全。
 * 该类型会自动根据appRouter的结构进行推断。
 */
export type AppRouter = typeof appRouter;