'use client'

import { useSession, SessionProvider as NextAuthProvider, SessionProviderProps } from "next-auth/react"

export function UserInfo() {
  const { data: session, status } = useSession()

  if (status === "loading") {
    return <div>Loading...</div>
  }

  if (status === "unauthenticated") {
    return <div>Not signed in</div>
  }

  return (
    <div>
      <div>User ID: {session?.user?.id}</div>
      <div>Name: {session?.user?.name}</div>
      <div>Email: {session?.user?.email}</div>
    </div>
  )
}

export function SessionProvider(props: SessionProviderProps) {
  return <NextAuthProvider {...props} />
}