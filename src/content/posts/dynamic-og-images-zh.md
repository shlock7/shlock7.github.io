---
author: Sat Naing
pubDatetime: 2022-12-28T04:59:04.866Z
modDatetime: 2026-06-03T00:00:00.000Z
title: AstroPaper 博客文章中的动态 OG 图片生成
slug: dynamic-og-image-generation-in-astropaper-blog-posts-zh
featured: false
draft: false
tags:
  - docs
  - release
description: AstroPaper v1.4.0 的新功能，为博客文章引入动态 OG 图片生成。
---

AstroPaper v1.4.0 的新功能，为博客文章引入动态 OG 图片生成。

![Dynamic OG image generation in AstroPaper blog posts](/posts/dynamic-og-image-generation-in-astropaper-blog-posts/index.png)

## 简介

OG 图片（又称社交图片）在社交媒体互动中扮演着重要角色。如果你不知道 OG 图片是什么意思，它指的是当我们在 Facebook、Discord 等社交媒体上分享网站 URL 时所显示的图片。

> 严格来说，Twitter 使用的社交图片并不叫 OG 图片。不过在本文中，我会用 OG 图片这个词来指代所有类型的社交图片。

## 默认/静态 OG 图片（旧方式）

AstroPaper 早已提供了一种为文章添加 OG 图片的方式。作者可以在 frontmatter 的 `ogImage` 中指定 OG 图片。即使作者没有在 frontmatter 中定义 OG 图片，也会使用默认的 OG 图片作为兜底（本例中为 `public/default-og.jpg`）。但问题在于默认的 OG 图片是静态的，这意味着所有未在 frontmatter 中包含 OG 图片的文章都会一直使用同一张默认 OG 图片，尽管每篇文章的标题/内容各不相同。

## 动态 OG 图片

为每篇文章生成动态 OG 图片，可以让作者不必为每一篇文章都指定 OG 图片。此外，这还能避免兜底的 OG 图片在所有文章中都完全相同。

在 AstroPaper v1.4.0 中，动态 OG 图片生成使用了 Vercel 的 [Satori](https://github.com/vercel/satori) 包。

在 AstroPaper v6+ 中，思路保持不变（Satori 渲染 SVG，再通过 [Sharp](https://sharp.pixelplumbing.com/) 生成 PNG），但字体来自 Astro 的 **Fonts** 配置，并通过 [`experimental_getFontFileURL()`](https://astro.build/blog/astro-620/) 加载，因此 OG 图片生成可以复用与站点相同的字体管线。

动态 OG 图片会在构建时为符合以下条件的文章生成：

- frontmatter 中未包含 OG 图片
- 未被标记为草稿。

## AstroPaper 动态 OG 图片的构成

动态 OG 图片包含 _文章标题_、_作者名_ 和 _站点标题_。作者名和站点标题取自 `astro-paper.config.ts` 中的 `site.author` 与 `site.title`。标题则来自文章 frontmatter 的 `title`。

![Example Dynamic OG Image link](https://user-images.githubusercontent.com/53733092/209704501-e9c2236a-3f4d-4c67-bab3-025aebd63382.png)

### 非拉丁字符的问题

> [!CAUTION]
> 含有非拉丁字符的标题开箱即用时无法正常显示。请将 Google 字体系列切换为覆盖你所使用书写系统的字体，并**同时**包含 `400` 和 `700` 两种字重 —— Satori 对常规体和粗体使用独立的缓冲区，缺少其中任意一种都会导致渲染不一致。

```ts file="astro.config.ts"
import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  fonts: [
    {
      // Example: Japanese coverage (pick what you need for your audience)
      name: "Noto Sans JP",
      cssVariable: "--font-google-sans-code",
      provider: fontProviders.google(),
      fallbacks: ["monospace"],
      weights: [400, 700],
      styles: ["normal", "italic"],
      formats: ["woff", "ttf"],
    },
  ],
});
```

如果你修改了 `cssVariable`，还需要同步更新以下文件中的对应键：

- `src/pages/og.png.ts`
- `src/pages/posts/[...slug]/index.png.ts`

> 更多信息请查看[这个 PR](https://github.com/satnaing/astro-paper/pull/318)。

> [!WARNING] 注意事项
>
> - **构建时间**会随内容量增长 —— 构建时会为每篇符合条件的文章生成一张 PNG。v6 中生成速度更快（PR [#632](https://github.com/satnaing/astro-paper/pull/632)），但在非常庞大的站点上，你可以在 `astro-paper.config.ts` 中使用 `features.dynamicOgImage: false` 将其关闭。
> - **RTL 语言**尚不支持。
> - 标题中的**表情符号**可能比较棘手 —— 有些可能无法正确渲染。
