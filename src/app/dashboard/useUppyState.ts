import { Uppy, State } from "@uppy/core";
import { useSyncExternalStoreWithSelector } from "use-sync-external-store/shim/with-selector";
import { Meta, Body } from "@uppy/utils";
import { useMemo } from "react";

/**
 * 自定义React Hook，用于订阅Uppy实例的状态变化
 * 
 * 该Hook使用useSyncExternalStoreWithSelector来安全地订阅Uppy的状态变化，
 * 允许组件响应Uppy状态的更新并根据选择器函数返回相应的状态片段
 * 
 * @template T - 选择器函数返回值的类型
 * @template TMeta - Uppy元数据类型，默认为Record<string, never>
 * @template TBody - Uppy请求体类型，默认为Record<string, never>
 * @param uppy - Uppy实例，用于获取状态和订阅变化
 * @param selector - 状态选择器函数，从Uppy完整状态中选择需要的部分
 * @returns 选择器函数返回的结果
 */
export function useUppyState<T,
  TMeta extends Meta = Record<string, never>,
  TBody extends Body = Record<string, never>,
>(uppy: Uppy<TMeta, TBody>, selector: (state: State<TMeta, TBody>) => T) {

  const store = uppy.store;

  // 使用useMemo缓存subscribe函数，避免不必要的重新订阅
  const subscribe = useMemo(() => store.subscribe.bind(store), [store])
  // 使用useMemo缓存getSnapshot函数，避免不必要的状态获取
  const getSnapshot = useMemo(() => {
    return () => {
      const state = store.getState();
      // 确保返回的是一个对象而不是 undefined
      return state || {};
    };
  }, [store]);

// 1.  [subscribe](file://j:\htdocs\tk-saas\src\app\dashboard\useUppyState.ts#L26-L26): 用于订阅状态变化。
// 2.  [getSnapshot](file://j:\htdocs\tk-saas\src\app\dashboard\useUppyState.ts#L28-L28): 用于获取当前状态。
// 3.  [getSnapshot](file://j:\htdocs\tk-saas\src\app\dashboard\useUppyState.ts#L28-L28): 在服务器端渲染（SSR）或 hydration 过程中用于获取初始快照。
// 4.  `selector`: 一个选择器函数，它接收完整的 Uppy 状态，并返回你关心的那部分数据。

  return useSyncExternalStoreWithSelector(
    subscribe,
    getSnapshot,
    getSnapshot,
    selector,
  );
}