// // app/api/debug-cos-connection/route.ts
// import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
// import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// // ✅ 1. 定义配置
// const BUCKET = "image-saas"; // 或 "image-saas-1305276646"，根据创建时的名称
// const REGION = "ap-guangzhou";
// const ENDPOINT = 'https://image-saas-1305276646.cos.ap-guangzhou.myqcloud.com';

// // ✅ 2. 读取环境变量（添加默认值或检查）
// const COS_APP_ID = process.env.COS_APP_ID;
// const COS_APP_SECRETKEY = process.env.COS_APP_SECRETKEY;

// // ✅ 3. 在 try 外部创建 client 可能导致错误，所以移到内部或确保安全
// // 我们将 client 创建移到 try 内部，避免因环境变量缺失导致初始化失败

// export async function GET() {
//   try {
//     // 🔍 调试日志
//     console.log('COS_APP_ID:', COS_APP_ID ? 'Present' : 'MISSING');
//     console.log('COS_APP_SECRETKEY:', COS_APP_SECRETKEY ? 'Present' : 'MISSING');
//     console.log('Endpoint:', ENDPOINT);

//     // ❌ 如果环境变量缺失，这里会抛错，且不在 try 内！
//     // 所以我们把 client 创建放在 try 内部

//     if (!COS_APP_ID || !COS_APP_SECRETKEY) {
//       return Response.json(
//         {
//           success: false,
//           message: "Missing Tencent Cloud credentials",
//           error: "COS_APP_ID or COS_APP_SECRETKEY is not set in environment variables",
//         },
//         { status: 500 }
//       );
//     }

//     const s3Client = new S3Client({
//       region: REGION,
//       endpoint: ENDPOINT,
//       credentials: {
//         accessKeyId: COS_APP_ID,
//         secretAccessKey: COS_APP_SECRETKEY,
//       },
//       forcePathStyle: true,
//     });

//     // 测试生成上传预签名 URL
//     const putCommand = new PutObjectCommand({
//       Bucket: BUCKET,
//       Key: "test-upload.txt",
//       ContentType: "text/plain",
//     });
//     const putUrl = await getSignedUrl(s3Client, putCommand, { expiresIn: 300 });

//     // 测试生成下载预签名 URL
//     const getCommand = new GetObjectCommand({
//       Bucket: BUCKET,
//       Key: "test-upload.txt",
//     });
//     const getUrl = await getSignedUrl(s3Client, getCommand, { expiresIn: 300 });

//     return Response.json({
//       success: true,
//       message: "Successfully connected to Tencent Cloud COS",
//       testUploadUrl: putUrl,
//       testDownloadUrl: getUrl,
//     });
//   } catch (error: any) {
//     console.error("COS Connection Test Error:", error);
//     return Response.json(
//       {
//         success: false,
//         message: "Failed to connect to COS",
//         error: error.message,
//         // 可选：调试信息（仅开发环境）
//         stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
//       },
//       { status: 500 }
//     );
//   }
// }