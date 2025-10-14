'use client'

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SessionProvider, UserInfo } from "./UserInfo";
import { trpcClientReact } from "@/utils/api";

export default function Home() {

  // const session=await getServerSession()

  // if(!session?.user) redirect('/api/auth/signin')

  const {data,isLoading}=trpcClientReact.hello.useQuery()

  return (
    <div className="h-screen flex items-center justify-center">
      {/* App Name  */}
      <form className="flex flex-col gap-4">
        <Input
          name="name"
          className="w-[300px]"
          placeholder="username" />
        <Textarea name="description" className="w-[300px]" placeholder="description" />
        <Button type="submit">Submit</Button>
        {data?.hello}
        {isLoading && <p>Loading...</p>}
      </form>
      <SessionProvider>
        <UserInfo></UserInfo>
      </SessionProvider>
    </div>
  );
}
