'use client'

import { trpcClient, trpcClientReact } from "@/utils/api";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

/**
 * TRPCProver组件用于提供trpc和react-query上下文
 * 该组件将trpc客户端和react-query客户端包装在应用程序周围，
 * 使子组件能够使用trpc hooks和react-query的功能
 * @param children - React子组件
 */
export function TRPCProver({children}: {children: React.ReactNode}) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <trpcClientReact.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </trpcClientReact.Provider>
  )
}