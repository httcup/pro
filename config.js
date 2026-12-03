/* ===========================================================
 * 站点配置 —— 只改这个文件就能换名字、头像和链接
 * =========================================================== */

window.SITE = {
  // 浏览器标题
  title: "小胡小胡的日常记录",

  // 侧栏显示的名字
  name: "小胡小胡",

  // 头像：本地文件或任意图片 URL
  avatar: "assets/avatar.jpg",

  // 名字下面的一行签名
  bio: "小胡的读书笔记。",

  // 可选：更长的自我介绍，显示在签名下方
  description: "随便写点能留下来的东西。",

  // light | dark | auto
  theme: "light",

  /*
   * 社交链接
   * icon：x / mail / wechat / github / link
   * 普通链接写 url；公众号这类写 type: "qr" 并指向二维码图片，点击弹出二维码
   */
  social: [
    { name: "X (Twitter)@xhxhvip", icon: "x", url: "https://x.com/xhxhvip" },
    { name: "邮箱:htt@163.com", icon: "mail", url: "mailto:htt@163.com" },
    {
      name: "微信公众号 · 小胡小胡",
      icon: "wechat",
      type: "qr",
      qr: "assets/wx-qr.png",
      note: "微信扫一扫，或长按识别关注"
    }
  ],

  // 自己的站点
  sites: [
    { name: "小胡的书签收藏", icon: "bookmark", url: "https://xhxh.vip/" },
    { name: "小胡的工具箱", icon: "toolbox", url: "https://139t.cn" },
    { name: "随手记", icon: "pen", url: "https://5xh.cn" },
    { name: "我的阅读记录", icon: "weread", url: "https://book.139t.cn/" },
    { name: "临时剪贴板", icon: "clipboard", url: "https://note.139t.cn/" },
    { name: "万年历·倒数日·预约倒计时", icon: "calendar", url: "https://time.139t.cn/" },
    { name: "字帖工坊", icon: "brush", url: "https://zitie.139t.cn/" },
    { name: "无限白板", icon: "board", url: "https://board.139t.cn/" }
  ],

  // 页脚
  footer: "© 2026 小胡小胡"
};
