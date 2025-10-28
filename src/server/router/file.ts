import z from "zod";
import { protectedProcedure, router } from "../trpc-middlewares/trpc";
import { PutObjectCommand, PutObjectCommandInput, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { files } from "@/db/schema";
import { db } from "@/db/db";

/**
 * 腾讯云COS存储桶配置
 * 注意：BUCKET名称需要根据实际创建的存储桶名称进行调整
 */
const BUCKET = "image-saas"; // 或 "image-saas-1305276646"，根据创建时的名称
const REGION = "ap-guangzhou";
const ENDPOINT = 'https://image-saas-1305276646.cos.ap-guangzhou.myqcloud.com';

/**
 * 读取腾讯云凭证信息
 * 从环境变量中获取COS访问密钥，如果缺失则退出程序
 */
const COS_APP_ID = process.env.COS_APP_ID;
const COS_APP_SECRETKEY = process.env.COS_APP_SECRETKEY;
if (!COS_APP_ID || !COS_APP_SECRETKEY) {
  console.error("Missing Tencent Cloud credentials");
  process.exit(1);
}

/**
 * 文件相关路由处理器
 * 提供创建预签名URL的功能，用于安全上传文件到COS
 */
export const fileRouter = router({
  /**
   * 创建预签名URL用于文件上传
   * 客户端可以使用返回的URL在指定时间内直接上传文件到COS，无需暴露密钥
   * 
   * @param ctx - TRPC上下文信息（来自protectedProcedure）
   * @param input - 包含文件信息的输入对象
   * @param input.fileName - 原始文件名
   * @param input.contentType - 文件MIME类型
   * @param input.size - 文件大小（字节）
   * @returns 包含预签名URL和文件key的对象
   */
  createPresignedURL: protectedProcedure
    .input(
      z.object({
        fileName: z.string(),
        contentType: z.string(),
        size: z.number()
      })
    )
    .mutation(async ({ ctx, input }) => {
      // 获取当前日期并格式化为YYYY-MM-DD格式
      const date = new Date()
      const isoString = date.toISOString()
      const dateString = isoString.split('T')[0]

      // 构造上传参数
      const params: PutObjectCommandInput = {
        Bucket: BUCKET,
        Key: `${dateString}/${input.fileName.replaceAll(" ", "_")}`,
        ContentType: input.contentType,
        ContentLength: input.size,
      }

      // 初始化S3客户端
      const s3Client = new S3Client({
        region: REGION,
        endpoint: ENDPOINT,
        credentials: {
          accessKeyId: COS_APP_ID,
          secretAccessKey: COS_APP_SECRETKEY,
        },
        forcePathStyle: true,
      });

      // 生成预签名URL
      const command = new PutObjectCommand(params)
      const url = await getSignedUrl(s3Client, command, { expiresIn: 60 })

      return {
        url,
        key: params.Key
      }
    }),

  /**
   * 保存文件信息到数据库
   * 将上传成功的文件信息保存到数据库中
   * 
   * @param ctx - TRPC上下文信息，包含用户会话信息
   * @param input - 文件基本信息
   * @param input.name - 文件名
   * @param input.path - 文件路径
   * @param input.type - 文件类型
   * @returns 保存后的文件记录
   */
  saveFile: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        path: z.string(),
        type: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { session } = ctx
      const url = new URL(input.path)

      // 确保 session.user.id 存在
      const userId = session!.user!.id!;

      // 插入文件信息到数据库
      const photo = await db
        .insert(files)
        .values({
          ...input,
          name: input.name,
          path: url.pathname,           // 存储 COS 中的 Key（如 /2025-10-28/photo.jpg）
          userId: userId,
          contentType: input.type,
          url: url.toString(),          // 完整的公开访问 URL
          type: input.type.split('/')[0], // 提取主类型，如 "image" from "image/jpeg"
        })
        .returning();
      return photo[0]
    })
})