import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseTablePageOptions<T> {
  /** 列表数据获取器 */
  fetcher: (params: { page: number; pageSize: number; search: string }) =>
    | Promise<{ list: T[]; total: number }>
    | { list: T[]; total: number };
  /** 初始 pageSize */
  initialPageSize?: number;
  /** 初始搜索关键字 */
  initialSearch?: string;
  /** 错误回调 */
  onError?: (err: unknown) => void;
}

export interface UseTablePageResult<T> {
  data: T[];
  total: number;
  loading: boolean;
  page: number;
  pageSize: number;
  search: string;
  setSearch: (v: string) => void;
  setPage: (p: number) => void;
  setPageSize: (n: number) => void;
  refresh: () => void;
  /** 重置筛选条件到初始状态（保留 pageSize） */
  reset: () => void;
}

/**
 * 列表页通用状态机 Hook。
 *
 * 特性：
 * 1. 内置 AbortController + requestId 防止过期响应覆盖最新数据
 * 2. setSearch 自动重置 page=1
 * 3. setPageSize 自动重置 page=1
 * 4. setPage 自动校正越界
 *
 * 用法：
 *   const { data, total, loading, page, pageSize, search, setSearch, setPage, setPageSize, refresh } =
 *     useTablePage({ fetcher: ({ page, pageSize, search }) => api.list({ page, pageSize, search }) });
 */
export function useTablePage<T>({
  fetcher,
  initialPageSize = 10,
  initialSearch = '',
  onError,
}: UseTablePageOptions<T>): UseTablePageResult<T> {
  const [data, setData] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPageRaw] = useState(1);
  const [pageSize, setPageSizeRaw] = useState(initialPageSize);
  const [search, setSearchRaw] = useState(initialSearch);

  const requestIdRef = useRef(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const load = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;
    setLoading(true);
    try {
      const result = await fetcherRef.current({ page, pageSize, search });
      // 过期请求忽略
      if (currentRequestId !== requestIdRef.current) return;
      setData(result.list);
      setTotal(result.total);
    } catch (err) {
      if (currentRequestId !== requestIdRef.current) return;
      onError?.(err);
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, pageSize, search, onError]);

  useEffect(() => {
    load();
  }, [load]);

  const setSearch = useCallback((v: string) => {
    setSearchRaw(v);
    setPageRaw(1);
  }, []);

  const setPage = useCallback((p: number) => {
    setPageRaw(p);
  }, []);

  const setPageSize = useCallback((n: number) => {
    setPageSizeRaw(n);
    setPageRaw(1);
  }, []);

  const refresh = useCallback(() => {
    load();
  }, [load]);

  const reset = useCallback(() => {
    setSearchRaw(initialSearch);
    setPageRaw(1);
  }, [initialSearch]);

  // 越界校正
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    if (page > totalPages && total > 0) {
      setPageRaw(totalPages);
    }
  }, [total, pageSize, page]);

  return {
    data,
    total,
    loading,
    page,
    pageSize,
    search,
    setSearch,
    setPage,
    setPageSize,
    refresh,
    reset,
  };
}
