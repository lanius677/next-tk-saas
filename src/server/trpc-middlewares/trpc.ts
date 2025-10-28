import { getServerSession } from "@/auth";
import { initTRPC, TRPCError } from "@trpc/server";

/**
 * 定义上下文类型
 */
type Context = {
  session: Awaited<ReturnType<typeof getServerSession>> | null;
};

/**
 * 创建 tRPC 上下文
 * @returns 包含会话信息的上下文对象
 */
export const createTRPCContext = async () => {
  const session = await getServerSession();
  return {
    session
  };
};

/**
 * 初始化 tRPC 实例
 * 这是配置 tRPC 的入口点，用于创建类型安全的 API 路由
 */
const t = initTRPC.context<Context>().create();

/**
 * 创建路由组合器和过程定义
 * router 用于定义 API 路由集合
 * publicProcedure 用于定义不需要认证的公开接口过程
 */
const router = t.router;
const procedure = t.procedure;

/**
 * 带日志记录的 procedure
 * 记录每个 API 调用的执行时间
 * @param opts - 包含上下文(ctx)和下一步(next)函数的对象
 * @returns 返回下一个中间件或处理程序的结果
 */
export const withLoggerProcedure = procedure.use(async ({ ctx, next }) => {
  const start = Date.now();
  const result = await next();
  console.log('Api time---->', Date.now() - start);
  return result;
});

/**
 * 会话中间件
 * 获取服务器会话信息并将其添加到上下文中
 * @param opts - 包含上下文(ctx)和下一步(next)函数的对象
 * @returns 返回下一个中间件或处理程序的结果，其中上下文包含会话信息
 */
export const withSessionMiddleware = t.middleware(async ({ ctx, next }) => {
  const session = await getServerSession();
  return next({
    ctx: {
      session
    }
  });
});

/**
 * 受保护的 procedure
 * 结合日志记录和会话验证的受保护路由过程
 * 只允许已认证用户访问
 */
export const protectedProcedure = withLoggerProcedure
  .use(withSessionMiddleware)
  .use(async ({ ctx, next }) => {
    if (!ctx.session?.user) {
      throw new TRPCError({
        code: 'FORBIDDEN'
      })
    }
    return next(
      {
        ctx: {
          session: ctx.session!
        }
      }
    )
  })

export { router }