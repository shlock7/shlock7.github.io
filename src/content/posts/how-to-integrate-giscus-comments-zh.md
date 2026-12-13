---
author: FjellOverflow
pubDatetime: 2024-07-25T11:11:53Z
modDatetime: 2026-11-15T10:00:00Z
title: 如何将 Giscus 评论集成到 AstroPaper
slug: how-to-integrate-giscus-comments-zh
featured: false
draft: false
tags:
  - astro
  - blog
  - docs
description: 使用 Giscus 为托管在 GitHub Pages 上的静态博客添加评论功能。
---

把一个轻量的静态博客托管在 [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) 这样的平台上有诸多优势，但也失去了一些交互性。幸运的是，[Giscus](https://giscus.app/) 的出现提供了一种在静态站点上嵌入用户评论的方式。

## _Giscus_ 的工作原理

[Giscus 使用 GitHub API](https://github.com/giscus/giscus?tab=readme-ov-file#how-it-works) 读取 _GitHub_ 用户发表的评论，并将其存储在与仓库关联的 `Discussions` 中。

在你的站点上嵌入 _Giscus_ 的客户端脚本包，并用正确的仓库 URL 配置它，用户就可以查看和发表评论（需登录 _GitHub_）。

这种方式是无服务器的，因为评论存储在 _GitHub_ 上，并在客户端从那里动态加载，因此非常适合像 _AstroPaper_ 这样的静态博客。

## 设置 _Giscus_

在 [giscus.app](https://giscus.app/) 上可以轻松完成 _Giscus_ 的设置，但我还是简要介绍一下流程。

### 前置条件

让 _Giscus_ 正常工作需要满足以下前置条件：

- 仓库是[公开的](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility#making-a-repository-public)
- 已安装 [Giscus 应用](https://github.com/apps/giscus)
- 你的仓库已开启 [Discussions](https://docs.github.com/en/github/administering-a-repository/managing-repository-settings/enabling-or-disabling-github-discussions-for-a-repository) 功能

如果出于任何原因无法满足其中任何一个条件，很遗憾，就无法集成 _Giscus_。

### 配置 _Giscus_

接下来需要配置 _Giscus_。在大多数情况下，预选的默认值已经足够合适，只有当你有明确理由并且清楚自己在做什么时才需要修改它们。不必过于担心选错，你随时可以在之后调整配置。

不过你需要：

- 为界面选择合适的语言
- 指定要连接的 _GitHub_ 仓库，通常就是你托管在 _GitHub Pages_ 上的 _AstroPaper_ 博客所在的仓库
- 如果你想确保没有人能直接在 _GitHub_ 上随意发表评论，请在 _GitHub_ 上创建并设置一个 `Announcement` 类型的讨论
- 定义配色方案

配置完成后，_Giscus_ 会为你生成一个 `<script>` 标签，下一步会用到它。

## 简单的 script 标签

现在你应该得到了一个类似这样的 script 标签：

```html
<script
  src="https://giscus.app/client.js"
  data-repo="[ENTER REPO HERE]"
  data-repo-id="[ENTER REPO ID HERE]"
  data-category="[ENTER CATEGORY NAME HERE]"
  data-category-id="[ENTER CATEGORY ID HERE]"
  data-mapping="pathname"
  data-strict="0"
  data-reactions-enabled="1"
  data-emit-metadata="0"
  data-input-position="bottom"
  data-theme="preferred_color_scheme"
  data-lang="en"
  crossorigin="anonymous"
  async
></script>
```

只需把它添加到站点的源代码中即可。_AstroPaper_ 会在每个文章页面上渲染 `src/custom/PostEnd.astro`，位置就在 `Share this post:` 按钮之后，所以把它粘贴到那里。这个文件属于你自己：主题更新永远不会改动它。

_AstroPaper_ 使用 Astro 的[客户端路由](https://docs.astro.build/en/guides/view-transitions/)，因此脚本默认只会运行一次。给 script 标签加上 `data-astro-rerun`，这样在切换到另一篇文章时评论会重新加载。

```astro file=src/custom/PostEnd.astro
---
// ...
---

<!-- [!code ++:7] -->
<script
  src="https://giscus.app/client.js"
  data-repo="[ENTER REPO HERE]"
  data-repo-id="[ENTER REPO ID HERE]"
  data-category="[ENTER CATEGORY NAME HERE]"
  data-category-id="[ENTER CATEGORY ID HERE]"
  data-astro-rerun></script>
```

这样就完成了！你已经成功在 _AstroPaper_ 中集成了评论！

## 带浅色/深色主题的 React 组件

布局中嵌入的 script 标签相当静态，_Giscus_ 的配置（包括 `theme`）都被硬编码进了布局。考虑到 _AstroPaper_ 提供了浅色/深色主题切换，如果评论能随站点其余部分一起在浅色与深色主题之间无缝过渡就太好了。要实现这一点，需要采用更精细的方式来嵌入 _Giscus_。

首先，我们来安装 _Giscus_ 的 [React 组件](https://www.npmjs.com/package/@giscus/react)：

```bash
pnpm astro add react
pnpm add @giscus/react
```

然后在 `src/components` 中新建一个 `Comments.tsx` React 组件：

```tsx file=src/components/Comments.tsx
import Giscus, { type GiscusProps, type Theme } from "@giscus/react";
import { useEffect, useState } from "react";

const GISCUS: GiscusProps = {
  repo: "[ENTER REPO HERE]",
  repoId: "[ENTER REPO ID HERE]",
  category: "[ENTER CATEGORY NAME HERE]",
  categoryId: "[ENTER CATEGORY ID HERE]",
  mapping: "pathname",
  reactionsEnabled: "0",
  emitMetadata: "0",
  inputPosition: "bottom",
  lang: "en",
  loading: "lazy",
};

interface CommentsProps {
  lightTheme?: Theme;
  darkTheme?: Theme;
}

export default function Comments({
  lightTheme = "light",
  darkTheme = "dark",
}: CommentsProps) {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme
  );

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      setTheme(root.dataset.theme);
    });

    observer.observe(root, { attributeFilter: ["data-theme"] });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-8">
      <Giscus theme={theme === "dark" ? darkTheme : lightTheme} {...GISCUS} />
    </div>
  );
}
```

这个 _React_ 组件不仅封装了原生的 _Giscus_ 组件，还引入了额外的 props，即 `lightTheme` 和 `darkTheme`。_AstroPaper_ 会把当前主题以 `data-theme` 设置在 `<html>` 元素上，因此该组件会监听这个属性。无论主题变化来自主题按钮还是浏览器设置，_Giscus_ 评论都会在深色与浅色主题之间切换。

文件顶部的 `GISCUS` 配置保存着来自 [giscus.app](https://giscus.app/) 的值。注意，在那里指定 `theme` 会覆盖 `lightTheme` 和 `darkTheme` props，导致主题变成静态设置，与之前用 `<script>` 标签嵌入 _Giscus_ 的方式类似。

最后一步，把新的 Comments 组件添加到 `src/custom/PostEnd.astro` 中（替换掉上一步的 `script` 标签）。

```astro file=src/custom/PostEnd.astro
---
// ...
import Comments from "@/components/Comments"; // [!code ++]
// ...
---

<!-- [!code ++:1] -->
<Comments client:only="react" />
```

就是这样！
