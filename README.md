# shlock7.github.io

我的个人博客，基于 [AstroPaper](https://github.com/satnaing/astro-paper) 主题搭建，静态构建后发布在 GitHub Pages。

- 站点：https://shlock7.github.io
- 仓库：https://github.com/shlock7/shlock7.github.io

## 技术栈

| 能力   | 用到的                                              |
| ------ | --------------------------------------------------- |
| 框架   | Astro 7（静态输出）                                 |
| 样式   | Tailwind CSS v4                                     |
| 内容   | Markdown / MDX（Astro Content Collections）         |
| 搜索   | Pagefind（构建后生成索引）                          |
| 分享图 | Satori + Sharp 动态生成 OG 图片                     |
| 字体   | Astro Fonts API（Noto Serif SC + Google Sans Code） |

主题自带：明暗模式、标签与归档页、文章目录、RSS、sitemap、草稿与分页。

## 目录结构

```
astro-paper.config.ts   站点信息与功能开关（标题、作者、社交链接、分享按钮等）
astro.config.ts         Astro 配置（字体、集成、Markdown 处理）
src/content/posts/      文章（.md / .mdx）
src/content/pages/      独立页面（关于页）
src/pages/              路由；og.png.ts 与 posts/[...slug]/index.png.ts 负责 OG 图片
src/layouts/            页面骨架（含 <Font /> 字体引入）
src/styles/             theme.css（设计变量与字体映射）、typography.css（正文排版）
src/utils/              文章路径、目录树、代码块转换等工具
src/assets/icons/       界面图标；socials/ 下是社交与分享按钮图标
public/                 静态资源（favicon、默认 OG 图）
.github/workflows/      deploy.yml（发布）、ci.yml（PR 检查）
```

## 本地开发

要求：Node >= 22.23.4（CI 用 Node 24）、pnpm。

| 命令                        | 作用                                      |
| --------------------------- | ----------------------------------------- |
| `pnpm install`              | 安装依赖                                  |
| `pnpm dev`                  | 启动开发服务器                            |
| `pnpm build`                | `astro check` → 构建 → 生成 Pagefind 索引 |
| `pnpm preview`              | 本地预览构建产物                          |
| `pnpm format` / `pnpm lint` | Prettier 格式化 / ESLint 检查             |

### 已知问题：本地构建拉不到 Google 字体

`pnpm build` 会从 Google Fonts 下载字体，直连被阻断时报 `UND_ERR_CONNECT_TIMEOUT` 或 `CannotFetchFontFile`。这是网络问题而非配置问题，GitHub Actions 上构建正常。

本地要完整构建，需要让 Node 走代理（Node 23 不支持 `NODE_USE_ENV_PROXY`，需 Node >= 24）：

```bash
NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:7897 pnpm build
```

## 写文章

文章放在 `src/content/posts/`，新建 `.md` 或 `.mdx` 文件即可。

- 文件名不要以 `_` 开头，否则不会被发布。
- 以 `_` 开头的目录（如 `_color-schemes/`）只用于分组，不会出现在 URL 里。
- 发布规则：`draft: true` 的文章不发布；`pubDatetime` 晚于构建当天（按站点时区）的文章在生产环境也不发布，开发环境下能看到。

frontmatter 字段：

| 字段                       | 必填 | 说明                           |
| -------------------------- | ---- | ------------------------------ |
| `title`                    | 是   | 文章标题                       |
| `pubDatetime`              | 是   | 发布时间（ISO 8601）           |
| `description`              | 是   | 摘要，用于列表页、SEO 与 RSS   |
| `author`                   | 否   | 缺省用站点作者                 |
| `modDatetime`              | 否   | 修改时间                       |
| `slug`                     | 否   | 自定义 URL，缺省用文件名       |
| `tags`                     | 否   | 缺省 `["others"]`              |
| `featured`                 | 否   | 首页「精选」区块会展示         |
| `draft`                    | 否   | 草稿                           |
| `ogImage`                  | 否   | 指定分享图；写了就不再动态生成 |
| `canonicalURL`             | 否   | 原文链接                       |
| `hideToc` / `hideEditPost` | 否   | 隐藏目录 / 「编辑此页」链接    |
| `timezone`                 | 否   | 覆盖站点时区                   |

示例：

```md
---
title: 文章标题
pubDatetime: 2026-12-13T10:00:00Z
description: 一句话摘要
tags:
  - docs
draft: false
---
```

每篇文章的分享图地址是 `https://shlock7.github.io/posts/<slug>/index.png`，也可以从页面源码的 `<meta property="og:image">` 里看到。

## 站点配置

改 `astro-paper.config.ts`：

- `site`：正式地址 `url`、标题、简介、作者、`lang`、时区
- `posts`：列表页与首页每页文章数
- `features`：明暗模式、动态 OG、归档页、返回按钮、搜索、目录、「编辑此页」
- `socials` / `shareLinks`：页头页脚的社交链接与文章底部的分享按钮，`name` 对应 `src/assets/icons/socials/` 下的图标文件名

## 字体

在 `astro.config.ts` 的 `fonts` 里配置了三项：

| CSS 变量                  | 字体                      | 来源                                          | 用途       |
| ------------------------- | ------------------------- | --------------------------------------------- | ---------- |
| `--font-noto-serif-sc`    | Noto Serif SC（思源宋体） | npm `@fontsource/noto-serif-sc`（woff2 切片） | 正文       |
| `--font-google-sans-code` | Google Sans Code          | Google Fonts                                  | 代码块     |
| `--font-noto-serif-sc-og` | Noto Serif SC             | Google Fonts（完整 TTF）                      | 仅 OG 图片 |

`src/styles/theme.css` 把 `--font-app` 指向思源宋体、`--font-mono` 指向 Google Sans Code；`src/styles/typography.css` 给 `code` 与 `pre` 加上 `font-mono`。

OG 图片为什么要单独一条：Satori 不支持 woff2，也无法在同一个 family 的多个 unicode-range 切片之间补字，所以必须给它一份完整的 TTF。代价是构建产物里会多出两个约 14.8MB 的 TTF，它们只在构建期使用，浏览器不会加载。

## 部署

- 平台：GitHub Pages，Source 设为 **GitHub Actions**
- 工作流：`.github/workflows/deploy.yml`，用官方 `withastro/action@v5` 构建、`actions/deploy-pages@v4` 发布
- 触发：推送到 `main` 分支，或在 Actions 页面手动触发
- 仓库名是 `<username>.github.io`，站点在根路径，无需配置 `base`
- PR 会跑 `.github/workflows/ci.yml`（lint、格式检查、构建）

## 致谢与许可

主题来自 [satnaing/astro-paper](https://github.com/satnaing/astro-paper)，MIT 许可，详见 [LICENSE](LICENSE)。
