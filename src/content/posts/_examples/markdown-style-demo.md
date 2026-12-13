---
title: Markdown 样式一览（md）
pubDatetime: 2026-12-13T10:00:00Z
description: 用纯 Markdown 展示本主题支持的全部排版样式：标题、强调、列表、引用、Callouts、表格、代码块、图片。
tags:
  - demo
draft: false
---

这是一篇纯 Markdown（`.md`）文章，逐项展示主题支持的排版样式。文章标题来自 frontmatter 的 `title`，正文请从 `##` 开始写。

## 标题

### 三级标题（主题会给它加斜体）

#### 四级标题

##### 五级标题

###### 六级标题

## 文本强调

普通段落。**粗体**、_斜体_、_**粗斜体**_、~~删除线~~、`行内代码`、<https://example.com>（自动链接）。

链接：[外部链接](https://docs.astro.build/)、[站内链接](/posts/how-to-configure-astropaper-theme-zh/)、[页内锚点](#表格)。

## 列表

无序列表：

- 第一项
- 第二项
  - 嵌套项
    - 再嵌套一层

有序列表：

1. 第一步
2. 第二步
   1. 子步骤

任务列表（GFM）：

- [x] 已完成
- [ ] 未完成

## 引用

> 引用块：左侧强调色边框，整体降低不透明度。
>
> 可以写多段。

## Callouts

由 `rehype-callouts` 提供，语法是 `> [!类型]`。

> [!NOTE]
> 补充说明。

> [!ABSTRACT]
> 摘要。

> [!INFO]
> 中性信息。

> [!TODO]
> 待办。

> [!TIP]
> 提示。

> [!SUCCESS]
> 成功。

> [!QUESTION]
> 疑问。

> [!WARNING]
> 警告。

> [!FAILURE]
> 失败。

> [!DANGER]
> 危险。

> [!BUG]
> 缺陷。

> [!EXAMPLE]
> 示例。

> [!QUOTE]
> 引述。

折叠：类型后加 `-` 默认收起，加 `+` 默认展开但可收起。

> [!WARNING]- 默认收起
> 读者展开后才能看到。

> [!TIP]+ 默认展开
> 可以折叠。

自定义标题：类型后面直接跟文字。

> [!NOTE] 你知道吗？
> 类型后面的文字会变成 Callout 的标题。

## 表格

| 左对齐       | 居中 | 右对齐 |
| :----------- | :--: | -----: |
| a            |  b   |      c |
| 长一点的内容 |  中  |    100 |

窄屏下表格可以横向滚动。

## 代码块

带语言高亮：

```bash
pnpm build
```

带文件名（`file="..."`）：

```ts file="src/config.ts"
const answer = 42;
```

行高亮（`// [!code highlight]`）：

```ts
const a = 1; // [!code highlight]
const b = 2;
```

词高亮（`// [!code word:count]`）：

```ts
const count = 1;
const total = count + 1; // [!code word:count]
```

Diff（`// [!code ++]` / `// [!code --]`）：

```ts
const old = 1; // [!code --]
const fresh = 2; // [!code ++]
```

## 图片

`src/assets/` 下的图片，用相对路径，会被 Astro 优化：

![Forrest Gump 台词](../../../assets/images/forrest-gump-quote.png)

`public/` 下的图片，用绝对路径，不做优化：

![默认 OG 图](/default-og.jpg)

远程图片：

![远程图片](https://images.pexels.com/photos/159618/still-life-school-retro-ink-159618.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1)

正文里的图片点击后可以放大。

## 分隔线

---

## 主题自动提供、无需手写的东西

- 目录：文章有 2 个以上 `##` / `###` 时自动生成，`hideToc: true` 可单篇关闭。
- 标签、发布时间、作者、分享按钮、「编辑此页」（`hideEditPost: true` 可关闭）。
- 动态 OG 图片：frontmatter 没写 `ogImage` 时自动生成，地址是 `/posts/<slug>/index.png`。

## 纯 Markdown 做不到的

- 引入并使用组件（如 `ResponsiveTable`、`LinkButton`）。
- 在正文里写变量、条件渲染、循环。
- 用 `<Image />` 精确控制图片的宽高与格式。

这些需要 MDX，见《MDX 样式一览（mdx）》。
