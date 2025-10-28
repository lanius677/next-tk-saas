/**
 * Dashboard页面组件
 * 
 * 该组件提供一个文件上传功能，允许用户选择图片文件并预览。
 * 使用Uppy库处理文件上传流程，并使用AwsS3插件配置上传参数。
 * 支持多文件选择和预览功能。
 */
'use client'

import { useEffect, useState } from "react";
import Uppy, { UppyFile, Meta, Body } from '@uppy/core';
import { useUppyState } from "./useUppyState";
import Image from "next/image";
import { trpcPureClient } from "@/utils/api";
import AwsS3 from "@uppy/aws-s3";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * 主页面组件，提供文件上传和预览功能
 * 
 * @returns 渲染Dashboard页面的React元素
 */
export default function Home() {
  /**
   * 初始化Uppy实例，配置AwsS3插件用于文件上传
   * 设置获取上传参数的方法，与后端服务通信获取预签名URL
   */
  const [uppy] = useState(() => {
    const uppy = new Uppy()
    uppy.use(AwsS3, {
      shouldUseMultipart: false,
      async getUploadParameters(file) {
        try {
          console.log(file);
          const result = await trpcPureClient.file.createPresignedURL.mutate({
            fileName: file.data instanceof File ? file.name : "test",
            contentType: file.data instanceof File ? file.type : "",
            size: file.size ?? 0
          });

          // 确保返回正确的格式给 Uppy
          return {
            method: 'PUT',
            url: result.url,
            fields: {}, // AwsS3 插件需要这个字段，即使为空
          };
        } catch (error) {
          console.error("Error getting upload parameters:", error);
          throw error; // 重新抛出错误让 Uppy 处理
        }
      },
    })
    return uppy
  })

  /**
   * 监听Uppy上传成功事件，保存文件信息到数据库
   * 在组件卸载时移除事件监听器
   */
  useEffect(() => {
    const handler = (file: UppyFile<Meta, Body> | undefined, response: NonNullable<UppyFile<Meta, Body>['response']>) => {
      console.log('response', response);
      if (file) {
        trpcPureClient.file.saveFile.mutate({
          name: file.data instanceof File ? file.name : "test",
          path: response.uploadURL ?? "",
          type: file.data instanceof File ? file.type : "",
        })
      }
    }

    uppy.on('upload-success', handler)
    return () => {
      uppy.off('upload-success', handler)
    }
  }, [uppy])

  // 获取当前已添加的文件列表
  const files = useUppyState(uppy, (s) => s.files ? Object.values(s.files) : [])
  const progress = useUppyState(uppy, (s) => s.totalProgress || 0)

  return (
    <div className="h-screen flex justify-center items-center">
      {/*
       * 文件输入控件，允许用户选择本地文件
       * 当文件被选中时，会将其添加到uppy实例中进行管理
       */}
      <Input
        type="file"
        accept="image/*"
        onChange={(e) => {
          if (e.target.files) {
            Array.from(e.target.files).forEach((file) => uppy.addFile({
              data: file,
              name: file.name,
            }))
          }
        }}
        multiple
      />
      {/*
       * 遍历所有已添加的文件并显示其预览
       * 只有当文件数据存在且为Blob或File类型时才创建预览
       */}
      {files.map((file) => {
        // 确保 file.data 存在并且是 Blob 或 File 类型再创建 URL
        if (file.data && (file.data instanceof Blob || file.data instanceof File)) {
          const url = URL.createObjectURL(file.data)
          return <Image src={url} key={file.id} alt="" width={100} height={100} />
        }
        return null;
      })}
      <Button
        onClick={() => {
          uppy.upload()
        }}
      >upload</Button>
      <div className="">{progress}</div>
    </div>
  );
}