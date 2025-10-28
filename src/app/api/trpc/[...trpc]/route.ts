import { appRouter } from "@/server/router";
import { createTRPCContext } from "@/server/trpc-middlewares/trpc";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { NextRequest } from "next/server";

const handler = (request: NextRequest) => {
  // 添加 CORS 头部
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-trpc-source',
    'Access-Control-Max-Age': '86400', // 24 hours
  };

  // 处理预检请求
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  // 处理 tRPC 请求
  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req: request,
    router: appRouter,
    createContext: createTRPCContext,
    onError({ error, path }) {
      console.error(`tRPC Error on '${path}':`, error);
    },
    responseMeta({ type, errors }) {
      // 确保所有响应都包含 CORS 头
      return {
        headers: corsHeaders,
      };
    },
  });
}

export { handler as GET, handler as POST };