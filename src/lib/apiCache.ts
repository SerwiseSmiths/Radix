import { queryClient } from "./queryClient";
import api from "../config/api.config";

type RequestParams = Record<string, any> | undefined;

const buildKey = (method: string, url: string, params?: RequestParams) => {
  return ["radix", "api", method.toLowerCase(), url, params ?? null] as const;
};

export async function cachedApiGet<T = any>(
  url: string,
  params?: RequestParams
): Promise<T> {
  return queryClient.fetchQuery({
    queryKey: buildKey("GET", url, params),
    queryFn: async () => {
      const res = await api.get(url, params ? { params } : undefined);
      return res.data as T;
    },
  });
}

