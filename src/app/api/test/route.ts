import { createUserSchema } from "@/db/validate-schema";
import { NextRequest, NextResponse } from "next/server";


/**
 * 处理GET请求，验证查询参数并返回验证结果
 * @param requset Next.js请求对象，包含查询参数
 * @returns 返回包含验证结果的JSON响应
 */
export function GET(requset: NextRequest) {
  console.log("====>");

  // 从查询参数中获取name和email
  const id= requset.nextUrl.searchParams.get('id')
  const name = requset.nextUrl.searchParams.get('name')
  const email = requset.nextUrl.searchParams.get('email')

  // 使用预定义模式验证参数
  const res = createUserSchema.safeParse({
    id,
    name,
    email
  })
 
  if(res.success){
    return NextResponse.json({
      success: true,
      data: res.data
    })
  }else{
    return NextResponse.json({
      success: false,
      error: res.error.message
    })
  }
}