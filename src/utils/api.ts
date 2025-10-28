import { createTRPCClient, httpBatchLink, httpLink } from '@trpc/client'
import { createTRPCReact } from '@trpc/react-query'
import { AppRouter } from '@/server/router'

// 创建一个React Query集成的TRPC客户端实例，用于在React组件中调用TRPC服务
export const trpcClientReact = createTRPCReact<AppRouter>({})

// 创建TRPC客户端配置，指定API服务的链接方式和地址
export const trpcClient = trpcClientReact.createClient({
  links: [
    // 配置HTTP链接，指定TRPC服务端点URL
    httpLink({
      url: 'http://localhost:3000/api/trpc',
    }),
  ],
})

export const trpcPureClient = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: 'http://localhost:3000/api/trpc',
    }),
  ],
})