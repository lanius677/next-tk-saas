import { NextRequest } from "next/server";
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { createTRPCContext, testRouter } from "@/utils/trpc";
/**
 * 处理 HTTP 请求的函数
 * 使用 fetchRequestHandler 来处理传入的请求并将其路由到相应的 tRPC 程序
 * @param request - Next.js 的请求对象，包含客户端发送的请求信息
 * @returns 处理后的响应结果
 */
const handle = (request: NextRequest) => {
  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req: request,
    router: testRouter,
    createContext: createTRPCContext
  });
}

/**
 * 导出 HTTP 方法处理器
 * 将 handle 函数同时导出为 GET 和 POST 方法，以支持不同的 HTTP 请求方式
 */
export { handle as GET, handle as POST };