import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://shlock7.github.io",
    title: "码到成功",
    description: "博客，记录学习和生活的点滴",
    author: "Hank Sun",
    profile: undefined,
    ogImage: "default-og.jpg",
    lang: "zh-CN",
    timezone: "Asia/Bangkok",
    dir: "ltr",
  },
  // 文章列表数量；整段可省略，省略时两个值都默认 4
    posts: {
      // 分页列表页每页文章数（/posts、/tags/xxx）
      perPage: 10,
      // 首页显示的文章数
      perIndex: 5,
    },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: true,
    editPost: {
      // 文章页的“编辑此页”链接；enabled 为 false 时不需要 url
      enabled: false,
      // url: "https://github.com/satnaing/astro-paper/edit/main/",
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    /* 页头/页脚显示的社交链接
     * name 必须对应 src/assets/icons/socials/ 下的 SVG 文件名（现有：github、x、linkedin、mail 等）
     */
    // { name: "github",   url: "https://github.com/shlock7" },
    // { name: "x",        url: "https://x.com/username" },
    // { name: "linkedin", url: "https://www.linkedin.com/in/username/" },
    { name: "mail",     url: "mailto:hankburger77@gmail.com" },
  ],
  shareLinks: [
    { name: "whatsapp", url: "https://wa.me/?text=" },
    { name: "facebook", url: "https://www.facebook.com/sharer.php?u=" },
    { name: "x",        url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "pinterest", url: "https://pinterest.com/pin/create/button/?url=" },
    { name: "mail",     url: "mailto:?subject=See%20this%20post&body=" },
  ],
});
