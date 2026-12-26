# ui-demo

[ui](https://github.com/design-hatch/ui) 组件库的示例项目：一个 Expo 应用，用命令装上移动端组件，换成自己的品牌色，再接上接口。想看组件在真实项目里怎么用，看这里；想逐个看组件的各种样子，看 `ui` 仓库的展示应用。

内容是一个虚构的活动应用：首页、全部文章、活动详情、三步报名、报名结果。“发现”和“消息”只占位。

## 可以看什么

| 想知道                                 | 看哪里                                                                       |
| -------------------------------------- | ---------------------------------------------------------------------------- |
| 装组件要哪些配置                       | `components.json`、`tsconfig.json`、`metro.config.ts`、`postcss.config.json` |
| 怎么换品牌色                           | `src/brand.css`；换完运行 `node scripts/contrast.ts` 核对对比度              |
| 加载、出错、重试、空列表               | `src/use-load.ts`、`src/error-state.tsx`、`src/app/activity/index.tsx`       |
| 卡片长列表的下拉刷新、加载更多         | `src/use-pages.ts`、`src/layouts/home.tsx`                                   |
| 分步表单，提交失败说明原因、能不能重试 | `src/layouts/sign-up.tsx`、`src/app/activity/sign-up.tsx`                    |
| 没填完就离开时提醒，提交时不让走       | `src/use-leave-guard.ts`                                                     |

`src/components/ui/` 和 `src/ui-theme.css` 是装进来的，没有改过；其他都是这个项目自己的代码。

## 运行

需要 Node 24 以上和 pnpm。iOS 要有 Xcode，Android 要有 JDK 17 和 Android SDK。

```bash
pnpm install
```

先开本地的假接口，再另开一个终端编译应用，第一次要几分钟：

```bash
pnpm api
```

```bash
pnpm ios
```

```bash
pnpm android
```

假接口的地址写在 `src/api.ts`，只给模拟器用；要在真机上看，换成电脑在局域网里的地址。

## 切换各种情形

应用里的“我的”可以切换深浅色，也可以让假接口变慢、超时、断网、出错、返回空列表等，看页面怎么应对。

也可以用命令只让某个接口出错几次，例如第二页第一次加载失败、重试后成功：

```bash
curl -X POST localhost:8094/scenario -d '{"name":"error","times":1,"only":"page=2"}'
```

## 更新组件

组件取自 `ui` 仓库的 `0088f6d`。更新会覆盖装好的文件，做法见 `ui` 仓库 README 的“更新”。

## 许可证

代码用 [MIT 许可证](LICENSE)。图标取自 Lucide 等项目，许可证见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。示例照片由 AI 生成，里面的人物是虚构的。
