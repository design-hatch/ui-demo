// 本地假接口：node server/index.ts，端口 8094。
// 切换情形：curl -X POST localhost:8094/scenario -d '{"name":"error","times":1}'，应用里“我的”也能切。
// times 是只生效几次，不传就一直生效，用来看“第一次失败、重试成功”。
import { readFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { resolve } from "node:path";
import { activity, banners, LONG, posts } from "./data.ts";

const PORT = 8094;
const PAGE = 10;
const SCENARIOS = [
  "normal",
  "slow", // 3 秒
  "timeout", // 一直不回，等应用自己超时
  "offline", // 直接断开连接
  "error", // 500
  "empty", // 空列表
  "duplicate", // 提交时说已经报过名
  "long", // 超长文字
  "many", // 200 条
  "broken-image", // 图片 404
] as const;
type Scenario = (typeof SCENARIOS)[number];

let scenario: Scenario = "normal";
let times = Infinity;
/** 只对路径里带这段字的请求生效，例如 page=2，用来单独看“加载更多失败” */
let only = "";
let signedUpOn: string | undefined;
let submitCount = 0;

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

function send(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

async function readBody(request: IncomingMessage): Promise<Record<string, unknown>> {
  let text = "";
  for await (const chunk of request) text += chunk;
  return text ? JSON.parse(text) : {};
}

/** 这一次请求用哪种情形。用一次少一次 */
function take(url: string): Scenario {
  if (scenario === "normal" || !url.includes(only)) return "normal";
  const now = scenario;
  if (--times <= 0) reset();
  return now;
}
function reset() {
  scenario = "normal";
  times = Infinity;
  only = "";
}

createServer(async (request, response) => {
  const { method = "GET", url = "/" } = request;
  const { pathname, searchParams } = new URL(url, "http://localhost");

  if (pathname === "/scenario") {
    if (method === "POST") {
      const body = await readBody(request);
      if (!SCENARIOS.includes(body.name as Scenario)) return send(response, 400, { SCENARIOS });
      scenario = body.name as Scenario;
      times = typeof body.times === "number" ? body.times : Infinity;
      only = typeof body.only === "string" ? body.only : "";
      if (body.signedUpOn !== undefined) signedUpOn = (body.signedUpOn as string) || undefined;
    }
    return send(response, 200, { scenario, only, submitCount, signedUpOn });
  }
  if (pathname.startsWith("/photos/")) {
    if (scenario === "broken-image") return send(response, 404, {});
    try {
      const file = pathname.slice("/photos/".length).replaceAll("/", "");
      const body = await readFile(resolve(import.meta.dirname, "../assets/photos", file));
      return void response.writeHead(200, { "content-type": "image/jpeg" }).end(body);
    } catch {
      return send(response, 404, {});
    }
  }

  const now = take(`${method} ${url}`);
  console.log(new Date().toISOString().slice(11, 23), method, url, now);
  // 正常也留 300 毫秒，像真的接口
  await wait(now === "slow" ? 3000 : 300);
  if (now === "timeout") return;
  if (now === "offline") return void request.socket.destroy();
  if (now === "error") return send(response, 500, { message: "服务器出错了" });

  if (method === "GET" && pathname === "/banners") {
    return send(response, 200, now === "empty" ? [] : banners(now === "long"));
  }
  if (method === "GET" && pathname === "/posts") {
    const page = Number(searchParams.get("page") ?? 1);
    const all = now === "empty" ? [] : posts(scenario === "many" ? 200 : 25, now === "long");
    return send(response, 200, {
      items: all.slice((page - 1) * PAGE, page * PAGE),
      hasMore: page * PAGE < all.length,
    });
  }
  if (method === "GET" && pathname === "/activities/1") {
    return send(response, 200, { ...activity(now === "long"), signedUpOn: signedUpOn ?? null });
  }
  if (method === "POST" && pathname === "/sign-ups") {
    submitCount++;
    const body = await readBody(request);
    console.log("  提交第", submitCount, "次", JSON.stringify(body));
    if (now === "duplicate" || signedUpOn)
      return send(response, 409, { message: now === "long" ? LONG : "你已经报过名了" });
    signedUpOn = String(body.date);
    return send(response, 201, { signedUpOn });
  }
  if (method === "DELETE" && pathname === "/sign-ups") {
    signedUpOn = undefined;
    return send(response, 200, {});
  }
  send(response, 404, { message: "没有这个接口" });
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
