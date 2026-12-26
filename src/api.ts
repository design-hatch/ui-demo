import type { ImageSourcePropType } from "react-native";
import { Platform } from "react-native";
import type { Activity, Banner, Page, Post, SignUpBody } from "./api-types";

// Android 模拟器里 localhost 是模拟器自己
export const BASE = `http://${Platform.OS === "android" ? "10.0.2.2" : "localhost"}:8094`;
const TIMEOUT = 8000;

export type ApiErrorKind = "offline" | "timeout" | "server" | "conflict";
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  constructor(kind: ApiErrorKind, message: string) {
    super(message);
    this.kind = kind;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);
  try {
    const response = await fetch(BASE + path, {
      method,
      signal: controller.signal,
      headers: { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const result = await response.json();
    if (response.status === 409) throw new ApiError("conflict", result.message);
    if (!response.ok) throw new ApiError("server", result.message ?? "服务器出错了");
    return result as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw controller.signal.aborted
      ? new ApiError("timeout", "等了太久没有回应")
      : new ApiError("offline", "网络连不上");
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  banners: () => request<Banner[]>("GET", "/banners"),
  posts: (page: number) => request<Page<Post>>("GET", `/posts?page=${page}`),
  activity: () => request<Activity>("GET", "/activities/1"),
  signUp: (body: SignUpBody) => request<{ signedUpOn: string }>("POST", "/sign-ups", body),
  cancelSignUp: () => request<unknown>("DELETE", "/sign-ups"),
  scenario: () => request<{ scenario: string }>("GET", "/scenario"),
  setScenario: (name: string) => request<{ scenario: string }>("POST", "/scenario", { name }),
};

export const imageOf = (path: string): ImageSourcePropType => ({ uri: BASE + path });

/** 2027-01-02 按手机时区当成那一天，不用 new Date("2027-01-02")，那是按 UTC 算的 */
export function parseDay(day: string): Date {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}
export function formatIsoDay(date: Date): string {
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
