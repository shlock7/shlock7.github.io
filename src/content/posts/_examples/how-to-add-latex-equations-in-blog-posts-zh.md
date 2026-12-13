---
author: Alberto Perdomo
pubDatetime: 2024-09-08T20:58:52.737Z
modDatetime: 2026-11-15T10:00:00.000Z
title: 如何在 Astro 博客文章中添加 LaTeX 公式
tags:
  - demo
description: 学习如何使用 Markdown、KaTeX 以及 remark/rehype 插件在 Astro 博客文章中添加 LaTeX 公式。
---

本文演示如何在 AstroPaper 的 Markdown 文件中使用 LaTeX 公式。LaTeX 是一套强大的排版系统，常用于数学和科学文档。

<figure>
  <img
    src="https://images.pexels.com/photos/22690748/pexels-photo-22690748/free-photo-of-close-up-of-complicated-equations-written-on-a-blackboard.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    alt="Free Close-up of complex equations on a chalkboard, showcasing chemistry and math symbols. Stock Photo"
  />
  <figcaption class="text-center">
    Photo by <a href="https://www.pexels.com/photo/close-up-of-complicated-equations-written-on-a-blackboard-22690748/">Vitaly Gariev</a>
  </figcaption>
</figure>

## 操作步骤

本节将介绍如何为 AstroPaper 的 Markdown 文件添加 LaTeX 支持。

1. 运行以下命令安装所需的 remark 和 rehype 插件：

   ```bash
   pnpm add rehype-katex remark-math katex@^0.16
   ```

   `rehype-katex` 使用 KaTeX 0.16 渲染公式，因此 `katex` 被固定在同一版本。这样可以让第 3 步中的 KaTeX CSS 与它所修饰的 HTML 保持同步。

2. 在 Astro 配置中把这些插件添加到 `unified()` Markdown 处理器：

   ```ts file=astro.config.ts
   // ...
   import remarkMath from "remark-math"; // [!code ++]
   import rehypeKatex from "rehype-katex"; // [!code ++]

   export default defineConfig({
     // ...
     markdown: {
       processor: unified({
         remarkPlugins: [remarkMath], // [!code ++]
         rehypePlugins: [
           // ...
           rehypeKatex, // [!code ++]
         ],
       }),
       // ...
     },
     // ...
   });
   ```

3. 在你的自定义 head 文件中导入 KaTeX CSS，该文件会在每个页面上渲染：

   ```astro file=src/custom/Head.astro
   ---
   // ...
   import "katex/dist/katex.min.css"; // [!code ++]
   // ...
   ---
   ```

   CSS 及其字体会在构建时与站点一起打包，因此不需要维护 CDN 链接。

4. 最后一步，在同一个文件中为块级公式设置主题的文本颜色。如果没有这一步，它们会沿用 Tailwind Typography 的默认颜色，在深色模式下难以阅读。

   ```astro file=src/custom/Head.astro
   ---
   // ...
   import "katex/dist/katex.min.css";
   // ...
   ---

   <!-- [!code ++:5] -->
   <style is:global>
     .app-prose .katex-display {
       color: var(--foreground);
     }
   </style>
   ```

   这里特意使用普通 CSS：在没有额外配置的情况下，Tailwind 的 `@apply` 无法在组件的 `<style>` 中使用。

好了，_voilà_，完成这些设置后，你就可以在 Markdown 文件中编写 LaTeX 公式，它们会在站点构建时被正确渲染。

---

## 行内公式

行内公式写在单个美元符号 `$...$` 之间。下面是一些示例：

1. 著名的质能方程：`$E = mc^2$`
2. 求根公式：`$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$`
3. 欧拉恒等式：`$e^{i\pi} + 1 = 0$`

---

## 块级公式

对于更复杂的公式，或者当你希望公式单独占一行时，请把公式放在双美元符号 `$$` 之间，且各自独占一行（如果写在同一行，`$$...$$` 会渲染为行内公式）：

高斯积分：

```bash
$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$
```

黎曼 zeta 函数的定义：

```bash
$$
\zeta(s) = \sum_{n=1}^{\infty} \frac{1}{n^s}
$$
```

微分形式的麦克斯韦方程组：

```bash
$$
\begin{aligned}
\nabla \cdot \mathbf{E} &= \frac{\rho}{\varepsilon_0} \\
\nabla \cdot \mathbf{B} &= 0 \\
\nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
\nabla \times \mathbf{B} &= \mu_0\left(\mathbf{J} + \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}\right)
\end{aligned}
$$
```

---

## 使用数学符号

LaTeX 提供了丰富的数学符号：

- 希腊字母：`$\alpha$`、`$\beta$`、`$\gamma$`、`$\delta$`、`$\epsilon$`、`$\pi$`
- 运算符：`$\sum$`、`$\prod$`、`$\int$`、`$\partial$`、`$\nabla$`
- 关系符号：`$\leq$`、`$\geq$`、`$\approx$`、`$\sim$`、`$\propto$`
- 逻辑符号：`$\forall$`、`$\exists$`、`$\neg$`、`$\wedge$`、`$\vee$`
