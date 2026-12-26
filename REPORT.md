# 移动端组件库接入验证报告

日期：2026-12-26。组件库版本：`ui` 仓库 main 的 `784c6b6`（样板 `1a91e99` 之后只多一个文档提交）。

路径没写仓库的，都在 `ui` 仓库里。`页面` 指 `apps/showcase-mobile/src/layouts/`，`样板路由` 指 `apps/showcase-mobile/src/app/sample/`，`组件` 指 `registry/mobile/ui/`。

## 结论

- 组件本身能用：页面用到的 59 项（主题和 58 个文件）装进新项目后不用改就能编译，iOS 上加载、出错、重试、刷新、加载更多、离开提醒都接得起来。
- 最该先修的是样板的报名页和 `FlatList`：接上真实接口后，提交失败会把人困在页面里，空列表是一片空白。
- README 的“装进项目”照做走不通第一步，更新一节会让人丢改动。
- 换橙色没有漏掉的蓝色，但只照 README 覆盖色阶，按钮上的白字对比度不够。
- Android 编译一次通过，主流程走完，表现和 iOS 一致；严重 3 在 Android 上也会出现。

| 编号 | 问题 | 改哪里 |
|---|---|---|
| 严重 1 | 提交出错后页面卡死，填的内容全丢 | 页面 `sign-up.tsx`、样板路由 `sign-up.tsx` |
| 严重 2 | 提交失败后“返回”一直没反应 | 样板路由 `sign-up.tsx` |
| 严重 3 | `FlatList` 没有数据时整页空白 | 组件 `flat-list.tsx` |
| 严重 4 | 更新一个组件会冲掉别的文件里的改动 | `README.md` |
| 严重 5 | `components.json` 照抄不能用 | `README.md` |
| 中 1–12 | 失败原因、页面数据、换肤、更新、文档等 | 见下文 |
| 低 1–10 | 细节 | 见下文 |

## 严重

### 严重 1　提交出错后页面卡死，填的内容全丢

- **重现**：报名填到第 3 步，让接口返回 500，`onSubmit` 直接抛错（请求库的默认行为），点“提交报名”。
- **现象**：按钮一直是“正在提交”，“上一步”不能点，“返回”、左边缘右滑都没反应。只能杀掉应用。
- **原因**：页面 `sign-up.tsx` 的 `submit` 是 `if (!(await onSubmit(form))) setStatus("failed")`，没有接住抛出来的错。样板路由里的 `submitting` 也一直是 `true`，离开提醒处在 `block`。
- **建议**：
  - 页面 `sign-up.tsx` 的 `submit` 加 `try/catch`，抛错也算 `failed`。
  - 样板路由 `sign-up.tsx` 把提交写成 `try { … } catch { setSubmitting(false); … }`，让人照抄时就带上这一步。

### 严重 2　提交失败后“返回”一直没反应

- **重现**：同上，但自己接住错误，按 `onSubmit` 的说明返回 `false`。
- **现象**：内容还在，按钮变成“没成功，点这里重试”，看着正常；可是“返回”和右滑再也没反应，也没有提示。
- **原因**：样板路由 `sign-up.tsx` 第 19 行 `setSubmitting(true)` 之后没有改回来。样板只演示了成功，所以看不出来。
- **建议**：同上，失败时 `setSubmitting(false)`。最好让样板能走一次失败，例如第一次提交固定失败。

### 严重 3　`FlatList` 没有数据时整页空白

- **重现**：`<FlatList data={[]} ListEmptyComponent={<PageState type="empty" … />} />`。Demo 里切到“空列表”，进“全部”。
- **现象**：`ListEmptyComponent` 不显示，页面全白。
- **原因**：组件 `flat-list.tsx` 第 73 行把 `data` 包成一个组 `[{ data }]`。React Native 的分组列表把组头、组尾也算成条目，有一个组就不算空。
- **建议**：没有任何条目时传空数组：

  ```ts
  const groups = useMemo(() => {
    const all = sections ?? [{ data }];
    return all.some((group) => group.data.length > 0) ? all : [];
  }, [sections, data]);
  ```

  已在 Demo 里临时改过验证：空列表能显示，下拉刷新照常，有数据时没有变化，类型检查通过。再给展示应用补一个空列表的示例。

### 严重 4　更新一个组件会冲掉别的文件里的改动

- **重现**：改 `text.tsx`、`brand-logo.tsx`、`haptics.ts`、`button.tsx`，在 `ui-theme.css` 末尾加一行，提交。
  - 只运行 `add @ui-mobile/dialog --overwrite`：`text.tsx` 的改动没了。早先在另一个试验项目里，`button.tsx` 的改动也一起没了。它们是 `dialog` 的依赖，会跟着重装。
  - 重装全部 59 项：五个文件全部还原成原版。
- **影响**：README 只点名 `text.tsx`、`brand-logo.tsx`，看的人会以为只更新 `dialog` 就只动 `dialog`。没提交过的改动会直接丢，git 里也找不回来。
- **建议**：改 `README.md` “装进项目”最后一段：
  1. 写明“会连依赖一起覆盖，所有改过的装好的文件都会还原”。
  2. 写明“先提交，再更新”。
  3. 推荐下面这个更稳妥的办法。

**更稳妥的更新办法（已在试验项目里走通）**：留一个只放原版的分支，更新交给 git 合并。

```bash
# 第一次：装好、还没改任何东西时，留下原版分支
git branch ui-vendor

# 以后更新
git switch ui-vendor
npx shadcn@4.24.1 add <所有装过的> --overwrite --yes
git add -A && git commit -m "chore: 更新组件库"
git switch main && git merge ui-vendor
```

已经改过文件的项目，从当初安装的那次提交拉出 `ui-vendor`。试验时 `button.tsx`、`text.tsx` 两边都改了，合并后两边的改动都在，`brand-logo.tsx` 的改动也保住了。改到同一行时 git 会报冲突，不会悄悄丢掉。

### 严重 5　`components.json` 照抄不能用

- **重现**：新项目照 README 第 1 步，只写 `registries` 那一段，再安装，报 `Invalid configuration found`。改用 `shadcn init`，报 `No Tailwind CSS configuration found`：它不认 NativeWind 分开写的 `@import`。
- **影响**：第一步就卡住，只能猜。
- **建议**：`README.md` 第 1 步直接给完整文件。试出来最少要这些：

  ```json
  {
    "style": "new-york",
    "tailwind": { "css": "src/global.css", "baseColor": "neutral" },
    "aliases": { "components": "@/components", "utils": "@/lib/utils" },
    "registries": { "@ui-mobile": { "url": "…", "headers": { "…": "…" } } }
  }
  ```

  同时写明 `tsconfig.json` 里要有对应的 `paths`，不要运行 `shadcn init`。

## 中

### 中 1　`onSubmit` 只返回成功或失败，说不出原因

- **重现**：接口返回 409“你已经报过名了”。
- **影响**：页面只会显示“没成功，点这里重试”，而重试永远不会成功。断网、超时、服务器出错也分不开。
- **建议**：页面 `sign-up.tsx` 的 `onSubmit` 改成失败时返回 `{ title, message, retry }`，原因用现成的 `Banner` 显示在第 3 步最上面；`retry` 是 `false` 时主按钮换成“查看活动”。Demo 的 `src/layouts/sign-up.tsx` 已经这样写，500、超时、重复提交都在界面上试过，可以直接参考；提交时断网写了文案，没有试。

### 中 2　页面并没有做到“数据都由外面传进来”

- **现象**：README 写“数据都由外面传进来……不用拆”。实际上首页、详情、报名、结果四个页面都直接引用 `sample-data.ts`。另外：
  - 页面 `sign-up.tsx` 第 42 行 `QUICK_DAYS` 在模块加载时就按固定的 `TODAY` 算好；真项目里应用开着过夜，“今天”就错了。
  - 第 49 行 `NEW_FORM` 是写死的常量，离开提醒靠 `form === NEW_FORM` 判断有没有改过。姓名、手机号来自登录信息时，这个判断不成立。
- **影响**：四个页面都要改接口。改完以后类型检查一次通过，路由基本不用动。
- **建议**：第二批页面开始前先定下来：页面只收 `activity`、`banners`、`posts`、`today`、`initialForm` 这类参数，`sample-data.ts` 只在展示应用的路由和 `screens/` 里引用；`QUICK_DAYS` 移进组件里算。或者改 README，写明现在还要自己拆。

### 中 3　标签页的路由搬动后，换页动效悄悄变了

- **重现**：把 `样板路由/(tabs)/_layout.tsx` 搬到 `app/(tabs)/`。
- **原因**：第 37 行 `const [, group, tab = "index"] = useSegments()` 按位置取，搬到最外层少了一段，取到的标签一直是首页。这样换到别的标签时，进来的一页只移 8，而不是设计要的 16。类型检查查不出来，也不报错。（看代码得出，没有逐帧对比。）
- **建议**：改成不依赖层数的写法，例如 `const segments = useSegments(); const at = segments.indexOf("(tabs)"); const tab = at < 0 ? undefined : (segments[at + 1] ?? "index")`。

### 中 4　只照 README 换色阶，亮的品牌色按钮看不清

- **重现**：把 11 级色阶换成橙色（600 是 `#d95408`）。主按钮白字对比度 4.02:1，要求 4.5:1。
- **原因**：亮的品牌色还要改 `brand-solid`、`-hover`、`-pressed`、`-on-solid` 四个语义色。workspace 的 `foundations/README.md` 有这张表，但组件库的 README 只说“对比度要求见……”，没说还有别的变量要改、写在哪里。
- **建议**：`README.md` 第 4 步补一段，Demo 的 `src/brand.css` 可以直接抄：

  ```css
  :root {
    --color-ui-brand-solid: var(--ui-palette-brand-400);
    --color-ui-brand-solid-hover: var(--ui-palette-brand-300);
    --color-ui-brand-solid-pressed: var(--ui-palette-brand-500);
    --color-ui-brand-on-solid: var(--ui-palette-brand-950);
  }
  ```

  写在 `:root` 里、不带 `@media`，浅色和深色都生效。改完以后主按钮三种状态是 7.06、9.11、5.47，浅色、深色在屏幕上都清楚。也可以把 Demo 的 `scripts/contrast.ts` 收进仓库，换完颜色跑一下就知道够不够。

### 中 5　亮的品牌色下，细线和小图形太浅

- **现象**：按中 4 改好以后，浅色下用 `brand-solid` 画的细线只有：白底 2.35:1，页面底 2.08:1，和灰色轨道之间 1.63:1（一般要求 3:1）。报名页的步骤条能看出来，但明显偏淡。
- **涉及**：组件 `steps.tsx`（157 行，104 行的描边）、`progress-bar.tsx`、`progress-ring.tsx`、`tabs.tsx`（86 行）、`slider.tsx`（232、314 行）、`timeline.tsx`、`upload-file-item.tsx`、`checkbox.tsx`、`switch.tsx`。
- **建议**：没有文字压在上面的细线、圆点，改用 `border-selected` 那一档颜色，轮播图下面的页码点已经是这样，换色后很清楚。workspace 已经写了“不要用 `color-brand-solid` 描边”，`slider.tsx` 314 行、`steps.tsx` 104 行正好违反。要不要给细线单独加一个变量，由设计定。

### 中 6　改了主题或换肤文件，界面没有变化

- **重现**：Metro 开着，改 `src/brand.css`。热更新没有反应，杀掉应用重开还是旧颜色。
- **原因**：Metro 不跟踪 `global.css` 里 `@import` 进来的文件。
- **影响**：换肤时会以为写错了；更新组件库后 `ui-theme.css` 变了，看到的还是旧主题。
- **已验证有效的办法**：重启 Metro（不用加 `--clear`），或者改一下 `global.css` 再存。
- **建议**：`README.md` 第 4 步和更新那一段各加一句。现在只有展示应用那一段提到要重启。

### 中 7　图文卡片没有能下拉刷新、能加载更多的长列表

- **现象**：首页是图文卡片的长列表。组件里的 `FlatList` 固定带分割线和白底，放不了 `PhotoCard`；样板用 `ScrollView` 把所有卡片一次画出来，条目多了不行。
- **能用的写法**：React Native 的 `FlatList` 加 `renderScrollComponent={(props) => <PullRefresh {...props} onRefresh={…} />}`，页脚放 `LoadMore`。200 条数据滚动、刷新、加载更多都正常。
- **建议**：组件 `flat-list.tsx` 加一种不带分割线、底色跟随页面的样子（例如 `divider={false}`）；或者在 README 里写上这个组合。样板首页也改成这样。

### 中 8　对话框里的操作失败了，没地方说原因

- **重现**：取消报名时接口返回 500。对话框还开着，这时弹轻提示会被遮罩盖住（`toast.tsx` 的注释里写了）。
- **Demo 的办法**：失败后把 `message` 换成“刚才没有取消成功，再试一次。”能用，但字是灰的，不显眼。
- **建议**：组件 `dialog.tsx` 加一个 `error?: string`，用错误色显示在按钮上方，并让读屏念出来。

### 中 9　装新组件时会停下来问

- **重现**：改过 `text.tsx`，再装一个依赖它的新组件，不加 `--overwrite`。即使加了 `--yes` 也会问 `text.tsx already exists. Would you like to overwrite? (y/N)`；在 CI 或脚本里没人回答，一个文件都装不上。
- **影响**：加 `--overwrite` 又回到严重 4。
- **建议**：README 写明在终端里逐个选 N；或者用上面的 `ui-vendor` 分支。

### 中 10　没有“更新全部装过的”

- **现象**：shadcn 不记得装过什么，要自己拿文件名去对清单。`--dry-run` 能列出会覆盖哪些；`--diff` 只显示前 5 个文件，还把自己的改动和上游的改动混在一起。`--diff` 要写在组件名后面，写在前面会卡住等输入。
- **建议**：生成清单时多出一个 `all.json`，把所有组件列为依赖；或者在 README 给一段脚本，按 `src/components/ui/` 里的文件反查名字。

### 中 11　页面要用的几个文件不在清单里

- **现象**：`use-leave-guard.ts`、`status-bar.tsx`、`use-scrolled.ts`、`layouts/state-area.tsx`、`sample-icons.tsx` 是页面必需的，但清单里没有，README 也没说。`fullScreenGestureEnabled: false`、状态栏颜色跟着页面变，也只能读样板代码才知道。
- **建议**：`use-leave-guard.ts`、`use-scrolled.ts`、`status-bar.tsx` 登记成安装项（第一个依赖 `expo-router`，可以单独标明）；README“装进项目”加一节“导航和状态栏”。

### 中 12　确认页看不全集合地点

- **重现**：地点文字很长时，确认页最多显示两行，后面是省略号，也点不开。详情页的地点只有一行。
- **原因**：组件 `description-list.tsx` 第 73 行，横排时固定 `numberOfLines={2}`。
- **影响**：提交前的确认信息应该能看全，尤其是地址。
- **建议**：给 `DescriptionItem` 加一个可以不限行数的选项，或者横排时也不限制。

## 低

1. **标签多了或太长会挤出屏幕**：页面 `activity-detail.tsx` 第 94 行 `flex-row gap-2` 没有换行，第二个标签会被推到屏幕外。加上 `flex-wrap`。
2. **提交时“修改”看着还能点**：点了没反应（代码里拦住了），但样子没变。组件 `section-header.tsx` 的 `action` 加 `disabled`。
3. **提交时“返回”没有任何提示**：`useLeaveGuard` 的 `block` 会静默拦住返回，慢接口下像死机，超时前最长 8 秒。建议提交时让返回按钮变灰，或者提示“正在提交”。
4. **更严格的类型检查过不了**：开 `noUnusedLocals`，`toast.tsx` 第 2 行多引入了 `View`；开 `noImplicitReturns`，`overlay.tsx` 第 105、123 行的 `useEffect` 有的分支没有返回值。开 `exactOptionalPropertyTypes` 约有 90 处，可以先不管。`strict` 加 `noUncheckedIndexedAccess` 没有问题。
5. **pnpm 12 安装以报错结尾**：`ERR_PNPM_IGNORED_BUILDS`，说的是 `@tailwindcss/oxide`。包已经装好，打包正常。README 提一句，或者给出允许构建的配置。
6. **`PageState` 没有“超时”**：只能借用 `error`，图标一样，文字自己写。
7. **没有详情页的骨架**：`Skeleton` 只有列表和卡片，详情页用 `SkeletonBlock` 自己拼。
8. **橙色和错误红太像**：操作菜单里“取消报名”（红）和“取消”（品牌色）颜色很接近，输入框的焦点边和错误边也是（1.95:1）。这是品牌色选择的问题，可以在换肤说明里提醒：品牌色接近红、橙时要检查这几处。
9. **深色的中性底偏蓝**：橙色旁边看得出来，例如标签栏 `#263440`。不影响使用。
10. **`formatDay` 不带年份**：跨年时“1月2日”没写是哪一年。

另外，`PullRefresh` 靠 `onRefresh` 抛错来显示“刷新失败”。TanStack Query 的 `refetch()` 默认出错也不抛，据我所知会显示成“已更新”，要写 `refetch({ throwOnError: true })`。**这一条没有实测**，建议核实后写进 `pull-refresh.tsx` 的说明。

## 已经验证没问题的

**接入**
- 装主题加一个按钮、装页面用到的组件、装清单里的全部 114 项，都没有缺依赖。
- pnpm 默认的依赖隔离方式能用；换一个目录别名（`~/components/kit`）、项目没有 `src/` 目录也能装，引用路径会自动改对。

**iOS（iPhone Air 模拟器），浅色**
- 首页：正常、慢（骨架屏）、断网、500、空列表、超长文字、图片打不开；下拉刷新成功和失败（失败时原来的内容还在）；加载更多、加载失败后重试。
- “全部”：组件库的 `FlatList` 有数据时滚动、连续加载多页。
- 详情：断网、超时、500 之间切换并重试；图片打不开后单独重试；已报名状态。
- 报名：选日期、填写、校验、弹出键盘时操作栏的位置、经验选择、确认；慢提交、超时、500、重复提交，失败后内容都在、能重试；提交时返回和右滑都拦得住。
- 离开提醒：点返回、左边缘右滑都会问，留下后内容还在。
- 结果页、查看活动、取消报名成功和失败。

**iOS，深色**
- 首页、长列表、出错页、“全部”、详情、报名第 1、2 步、选择器、取消报名的对话框和轻提示。没有漏掉的蓝色，对比度够。

**换肤**：`scripts/contrast.ts` 按 workspace 的要求检查，全部达到；那里没有检查的细线见中 5。

**Android（Pixel 8，API 36 模拟器），Debug 版**
- 浅色：首页、下拉刷新成功、详情、选日期、填写（键盘弹出时操作栏跟着上移，返回键先收键盘）、确认、500 后重试、提交成功。
- 深色：首页、切标签、详情、已报名、操作菜单、取消报名和轻提示、详情骨架屏、断网、超长文字、长列表、下拉刷新失败后内容还在。
- 返回键：改过内容会问，没改过直接走，提交时拦得住。
- 很快连点两下“提交报名”，服务器只收到一次，失败后重试也一样。

## 没有验证到的

- iOS 真机、Android 真机、Release 版。
- 提交报名时断网（加载时断网看过了）。
- 读屏、“减弱动态效果”、平板和横屏。
- 200 条数据只滚到三十条左右，没有滚到底，也没有测内存和帧率。
- 超长文字在 Android 上只看了详情页。
- 从 GitHub 带令牌的地址安装；这次全部从本地清单安装。
- 页面里没用到的组件（聊天、地图、扫码、上传等）只确认了能装、能通过类型检查，没有在界面上看。

## 搬页面时改了什么

第一个对照提交是 `71909b9`（原样复制），改动可以用 `git diff 71909b9` 看。

- `layouts/home.tsx`：数据改成参数，`ScrollView` 换成长列表，加上出错、空、刷新、加载更多。
- `layouts/activity-detail.tsx`、`sign-up.tsx`、`submitted.tsx`：`ACTIVITY` 等常量改成参数；报名页加失败原因。
- 路由从 `sample/` 搬到最外层，`joined.tsx`（示例状态）换成 `activity.tsx`（从接口拿）。
- 自己加的：`api.ts`、`use-load.ts`、`use-pages.ts`、`error-state.tsx`。组件库没有这类数据层，符合它的定位。

## 怎么运行 Demo

```bash
pnpm api
```

```bash
pnpm ios
```

```bash
pnpm android
```

直接用 gradle 编译 Android 时要加 `-PreactNativeDevServerPort=8093`，不然应用会去找 8081。

应用里“我的”可以切换假接口的情形和深浅色。也可以只让某个接口出错几次：

```bash
curl -X POST localhost:8094/scenario -d '{"name":"error","times":1,"only":"page=2"}'
```

iOS 和 Android 遇到连接中断的 GET 请求都会自己再试一次，所以“断网”不要配 `times: 1`，看不出效果。
