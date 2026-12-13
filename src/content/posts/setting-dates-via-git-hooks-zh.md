---
author: Simon Smale
pubDatetime: 2024-01-03T20:40:08Z
modDatetime: 2026-11-01T10:00:00Z
title: 如何使用 Git Hooks 设置创建日期和修改日期
featured: false
draft: false
tags:
  - docs
  - FAQ
canonicalURL: https://smale.codes/posts/setting-dates-via-git-hooks/
description: 如何在 AstroPaper 上使用 Git Hooks 设置创建日期和修改日期
---

在这篇文章中，我将介绍如何使用 pre-commit git hook 自动填写 AstroPaper 博客主题 frontmatter 中的创建日期（`pubDatetime`）和修改日期（`modDatetime`）。

## 让它们无处不在

[Git hooks](https://git-scm.com/book/en/v2/Customizing-Git-Git-Hooks) 非常适合自动化一些任务，例如[为提交信息添加分支名](https://gist.github.com/SSmale/3b380e5bbed3233159fb7031451726ea)或[检查分支名](https://itnext.io/using-git-hooks-to-enforce-branch-naming-policy-ffd81fa01e5e)，以及[阻止你提交明文密钥](https://gist.github.com/SSmale/367deee757a9b2e119d241e120249000)。它们最大的缺点是客户端 hook 是按机器安装的。

你可以通过准备一个 `hooks` 目录，然后手动把它们复制到 `.git/hooks` 目录，或者建立一个符号链接来绕过这个问题，但这些都需要你记得去设置，而这恰恰是我不太擅长的。

由于本项目使用 npm，我们可以利用一个名为 [Husky](https://typicode.github.io/husky/) 的包来自动为我们安装 hook。

> 更新！在 AstroPaper [v4.3.0](https://github.com/satnaing/astro-paper/releases/tag/v4.3.0) 中，pre-commit hook 已被移除，改用 GitHub Actions。不过，你可以自己轻松地[安装 Husky](https://typicode.github.io/husky/get-started.html)。

## 这个 hook

因为我们希望这个 hook 在提交代码时运行、更新日期，并让这次更新成为我们改动的一部分，所以我们将使用 `pre-commit` hook。安装 Husky 之后，运行 `npx husky init`。它会创建一个 `.husky/pre-commit` 文件，其中包含一条占位命令。

把 `.husky/pre-commit` 中的那个占位命令替换为下面片段中的一个或两个。

### 文件被编辑时更新修改日期

---

更新：

本节已更新为一个更智能的新版 hook。现在，在文章发布之前它不会更新 `modDatetime`。首次发布时，把草稿状态设置为 `first`，然后见证奇迹的发生。

---

```shell
# Modified files, update the modDatetime
git diff --cached --name-status |
grep -Ei '^M.*\.mdx?$' |
while read _ file; do
  filecontent=$(cat "$file")
  frontmatter=$(echo "$filecontent" | awk -v RS='---' 'NR==2{print}')
  draft=$(echo "$frontmatter" | awk '/^draft: /{print $2}')
  if [ "$draft" = "false" ]; then
    echo "$file modDateTime updated"
    cat $file | sed "/---.*/,/---.*/s/^modDatetime:.*$/modDatetime: $(date -u "+%Y-%m-%dT%H:%M:%SZ")/" > tmp
    mv tmp $file
    git add $file
  fi
  if [ "$draft" = "first" ]; then
    echo "First release of $file, draft set to false and modDateTime removed"
    cat $file | sed "/---.*/,/---.*/s/^modDatetime:.*$/modDatetime:/" | sed "/---.*/,/---.*/s/^draft:.*$/draft: false/" > tmp
    mv tmp $file
    git add $file
  fi
done
```

`git diff --cached --name-status` 会从 git 中获取已暂存、等待提交的文件。输出如下：

```shell
A       src/content/posts/setting-dates-via-git-hooks.md
```

开头的字母表示执行了什么操作，在上面的例子中该文件是新增的。被修改的文件则是 `M`

我们把该输出通过管道传给 grep 命令，在其中逐行查找已被修改的文件。这一行需要以 `M` 开头（`^M`），后面跟着任意数量的字符（`.*`），并以 `.md` 或 `.mdx` 文件扩展名结尾（`\.mdx?$`）。这样就能过滤掉那些不是已修改的 markdown 文件的行：`grep -Ei '^M.*\.mdx?$'`。

---

#### 改进 - 更明确

可以加上这一限制，只查找 `src/content/posts/` 目录下的 markdown 文件，因为只有这些文件才带有正确的 frontmatter。

---

该正则会捕获两部分：字母和文件路径。我们将把这个列表通过管道传入一个 while 循环，遍历所有匹配的行，并把字母赋值给 `a`、把路径赋值给 `b`。目前我们先忽略 `a`。

要知道文件的草稿状态，我们需要它的 frontmatter。在下面的代码中，我们先用 `cat` 获取文件内容，然后用 `awk` 以 frontmatter 分隔符（`---`）切分文件，并取第二块内容（也就是 frontmatter，即两个 `---` 之间的那部分）。接着我们再次使用 `awk` 找到 draft 这个键并打印它的值。

```shell
  filecontent=$(cat "$file")
  frontmatter=$(echo "$filecontent" | awk -v RS='---' 'NR==2{print}')
  draft=$(echo "$frontmatter" | awk '/^draft: /{print $2}')
```

现在我们拿到了 `draft` 的值，接下来要做三件事之一：把 modDatetime 设置为当前时间（当 draft 为 false 时，`if [ "$draft" = "false" ]; then`），清空 modDatetime 并把 draft 设为 false（当 draft 被设为 first 时，`if [ "$draft" = "first" ]; then`），或者什么都不做（其他任何情况）。

接下来使用 sed 命令的那部分对我来说有点神奇，因为我并不常用它，它是从[另一篇做类似事情的博客文章](https://mademistakes.com/notes/adding-last-modified-timestamps-with-git/)中抄来的。本质上，它会在文件的 frontmatter 标记（`---`）之间查找 `pubDatetime:` 这个键，取得整行内容，然后把它替换为同一个键加上格式正确的当前日期时间：`pubDatetime: $(date -u "+%Y-%m-%dT%H:%M:%SZ")/"`。

这次替换是在整个文件的上下文中进行的，所以我们把结果写入一个临时文件（`> tmp`），然后用 `mv` 把新文件移动到旧文件所在的位置，覆盖它。随后它会被添加到 git 中，准备提交，就好像这个改动是我们自己做的一样。

---

#### 注意

为了让 `sed` 生效，frontmatter 中需要已经存在 `modDatetime` 这个键。AstroPaper 在构建时已经带有空白日期，参见[下文](#空的-moddatetime-变更)。

---

### 为新文件添加日期

为新文件添加日期的过程与上面相同，只不过这次我们要查找的是新增的行（`A`），并且要替换 `pubDatetime` 的值。

```shell
# New files, add/update the pubDatetime
git diff --cached --name-status | grep -Ei "^A.*\.mdx?$" | while read a b; do
  cat $b | sed "/---.*/,/---.*/s/^pubDatetime:.*$/pubDatetime: $(date -u "+%Y-%m-%dT%H:%M:%SZ")/" > tmp
  mv tmp $b
  git add $b
done
```

---

#### 改进 - 只循环一次

我们可以利用 `a` 变量在循环内部进行判断，在一个循环中既可以更新 `modDatetime`，也可以添加 `pubDatetime`。

---

## 填充 frontmatter

如果你的 IDE 支持代码片段，那么你可以创建一个自定义片段来填充 frontmatter。AstroPaper 已经在 `.vscode/astro-paper.code-snippets` 中提供了[一个适用于 VS Code 的片段](https://github.com/satnaing/astro-paper/pull/206)。

<video autoplay muted="muted" controls plays-inline="true" class="border border-border">
  <source src="https://github.com/satnaing/astro-paper/assets/17761689/e13babbc-2d78-405d-8758-ca31915e41b0" type="video/mp4">
</video>

## 空的 `modDatetime` 变更

为了让 Astro 能够编译 markdown 并完成它的工作，它需要知道 frontmatter 中期望有哪些字段。它通过 `src/content.config.ts` 中的 schema 来实现这一点。

AstroPaper 已经允许这个键存在但没有值，因此你不需要做任何修改：

```ts file=src/content.config.ts
modDatetime: z.date().optional().nullable(),
```

布局和 `Datetime.astro` 组件同样可以处理 `null` 值。
