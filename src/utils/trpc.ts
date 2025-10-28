// import { getServerSession } from "@/auth";
// import { initTRPC, TRPCError } from "@trpc/server";
// import { createCallerFactory } from "@trpc/server/unstable-core-do-not-import";

// /**
//  * 创建 tRPC 上下文对象
//  * 该函数用于初始化 tRPC 的上下文，验证用户会话并提供给后续的路由处理器使用
//  * @returns 包含用户会话信息的上下文对象
//  * @throws TRPCError 当用户未认证时抛出 UNAUTHORIZED 错误
//  */
// export async function createTRPCContext() {
//   const session = await getServerSession()
//   console.log('session===>', session);
//   if(!session?.user){
//     throw new TRPCError({
//       code: 'UNAUTHORIZED',
//     });
//   }

//   return {
//     session
//   };
// }

// /**
//  * 初始化 tRPC 实例
//  * 这是配置 tRPC 的入口点，用于创建类型安全的 API 路由
//  */
// const t = initTRPC.context<typeof createTRPCContext>().create();

// /**
//  * 创建路由组合器和过程定义
//  * router 用于定义 API 路由集合
//  * publicProcedure 用于定义不需要认证的公开接口过程
//  */
// export const router = t.router;


// export const publicProcedure = t.procedure;

// /**
//  * 中间件函数，用于记录 API 调用时间
//  * @param opts - 中间件选项对象，包含上下文和下一个处理函数
//  * @returns Promise<any> - 执行结果
//  */
// const middleware = t.middleware(async ({ctx,next})=>{
//   const start=Date.now();

//   const result=await next();

//   console.log('Api time---->',Date.now()-start);

//   return result;
// });
 
// /**
//  * 应用了日志中间件的公共过程
//  */
// const loggedProcedure=publicProcedure.use(middleware);

// /**
//  * 定义测试路由
//  * 包含一个简单的 hello 查询接口，返回固定的问候信息
//  */
// export const testRouter = router({
//   hello: loggedProcedure.query(async ({ ctx }) => {
//     console.log('ctx===>', ctx);
//     return {
//       hello: 'world',
//     };
//   }),
// });


// /**
//  * 导出路由器类型定义
//  * 用于在前端生成类型安全的客户端调用
//  */
// export type TestRouter = typeof testRouter;

// /**
//  * 创建服务端调用器
//  * 用于在服务端直接调用路由方法
//  */
// export const serverCaller = createCallerFactory()(testRouter);