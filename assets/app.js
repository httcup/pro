/* ===========================================================
 * 博客前端 —— 纯静态，无构建
 * 列表数据来自 posts/index.json（由 GitHub Action 自动生成）
 * =========================================================== */
(function () {
  "use strict";

  var SITE = Object.assign(
    {
      title: "我的博客",
      name: "",
      avatar: "",
      bio: "",
      description: "",
      theme: "light",
      social: [],
      footer: ""
    },
    window.SITE || {}
  );

  var THEME_KEY = "blog-theme";

  /* ---------------------------------------------------------
   * 图标
   * ------------------------------------------------------- */
  var ICONS = {
    github:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.1c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.18-1.49 3.14-1.18 3.14-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.2.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5z"/></svg>',
    x:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M18.24 2h3.31l-7.23 8.26L22.9 22h-6.6l-5.17-6.76L4.99 22H1.68l7.73-8.83L1.1 2h6.77l4.67 6.18L18.24 2zm-1.16 17.9h1.83L7.02 3.98H5.06L17.08 19.9z"/></svg>',
    mail:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.6 7l7.6 5.4a1.5 1.5 0 0 0 1.6 0L20.4 7"/></svg>',
    link:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>',
    rss:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M5 11a8 8 0 0 1 8 8"/><path d="M5 5a14 14 0 0 1 14 14"/><circle cx="5.5" cy="18.5" r="1.4" fill="currentColor" stroke="none"/></svg>',
    wechat:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M9.1 3.6c-3.7 0-6.6 2.4-6.6 5.4 0 1.7 1 3.2 2.4 4.2l-.6 2.1 2.4-1.1c.6.2 1.3.3 2 .3h.4a5.6 5.6 0 0 1-.2-1.5c0-3 2.9-5.4 6.4-5.4h.6c-.6-2.3-3.4-4-6.8-4zm-2.3 3a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zm4.7 0a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z"/><path d="M21.6 13c0-2.5-2.5-4.5-5.5-4.5s-5.5 2-5.5 4.5 2.5 4.5 5.5 4.5c.7 0 1.4-.1 2-.3l2 .9-.5-1.8c1.3-.8 2-2 2-3.3zm-7.1-1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6zm3.4 0a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z"/></svg>',
    bookmark:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 4.5h11a1 1 0 0 1 1 1v14l-6.5-4.4L5.5 19.5v-14a1 1 0 0 1 1-1z"/></svg>',
    toolbox:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.2" y="8" width="17.6" height="10.5" rx="2.4"/><path d="M8.8 8V6.6A1.8 1.8 0 0 1 10.6 5h2.8a1.8 1.8 0 0 1 1.8 1.6V8"/><path d="M3.2 12.6h17.6"/></svg>',
    pen:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.1-4.2L16.4 4.5a1.9 1.9 0 0 1 2.7 0l.4.4a1.9 1.9 0 0 1 0 2.7L8.2 18.9 4 20z"/><path d="M14.8 6.1l3.1 3.1"/></svg>',
    // 微信读书：翻开的书，线性风格与其余站点一致
    weread:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5c-2.2-1.5-4.6-1.9-7.3-1.1v12c2.7-.8 5.1-.4 7.3 1.1 2.2-1.5 4.6-1.9 7.3-1.1v-12c-2.7-.8-5.1-.4-7.3 1.1z"/><path d="M12 6.5v12"/></svg>',
    clipboard:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.8h6V4"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/></svg>',
    calendar:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M8 13h2M14 13h2M8 17h2"/></svg>',
    brush:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20c2.5.5 4.5-.3 5.3-2.4.5-1.4 1.4-2.4 2.8-3l6.6-6.6a2 2 0 0 0-2.8-2.8L9.3 11.8C8.7 13.2 7.7 14.1 6.3 14.6 4 15.4 3.5 17.5 4 20z"/><path d="M14.5 6.5l3 3"/></svg>',
    board:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="14" rx="2.5"/><path d="M8 18.5V20h8v-1.5"/><path d="M7 9h6M7 12.5h10"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.5 15.5L20 20"/></svg>',
    toc:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.6" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4.6" cy="18" r="1" fill="currentColor" stroke="none"/></svg>',
    message:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5a8.2 8.2 0 0 1-11.9 7.3L3.5 20l1.3-4.7A8.2 8.2 0 1 1 20.5 11.5z"/><path d="M8.5 10.5h7M8.5 14h4.2"/></svg>',
    send:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3.5 10.2 14.3"/><path d="M21 3.5l-6.4 17-4.4-6.2-6.2-4.4L21 3.5z"/></svg>',
    share:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.4"/><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="19" r="2.4"/><path d="M8.2 10.8l7.6-4.5M8.2 13.2l7.6 4.5"/></svg>',
    copy:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    image:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M4 17l5-5 3.5 3.5 3-3 4.5 4.5"/></svg>',
    grid:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
    folder:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7.5a2 2 0 0 1 2-2h3.2l2 2.4h7.8a2 2 0 0 1 2 2v8.6a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2z"/></svg>',
    archive:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="4" rx="1.5"/><path d="M5 8.5v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9"/><path d="M10 12.5h4"/></svg>',
    arrowRight:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
    arrowLeft:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6"/></svg>',
    up:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    moon:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
    sun:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/></svg>'
  };

  /* ---------------------------------------------------------
   * 小工具
   * ------------------------------------------------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fmtDate(iso) {
    if (!iso) return "";
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
    if (!m) return iso;
    return m[1] + "." + m[2] + "." + m[3];
  }

  function encodeSlug(slug) { return encodeURIComponent(slug); }

  /* ---------------------------------------------------------
   * 主题
   * ------------------------------------------------------- */
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t === "dark" ? "dark" : "light");
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    if (saved === "dark" || saved === "light") { applyTheme(saved); return; }
    if (SITE.theme === "dark") { applyTheme("dark"); return; }
    if (SITE.theme === "auto") {
      applyTheme(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      return;
    }
    applyTheme("light");
  }

  function currentTheme() { return document.documentElement.getAttribute("data-theme") || "light"; }

  /* ---------------------------------------------------------
   * 数据
   * ------------------------------------------------------- */
  var DATA = null;
  var searchOpen = false;

  function loadIndex() {
    return fetch("posts/index.json", { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("index.json " + res.status);
      return res.json();
    });
  }

  function readFilter() {
    var raw = (location.hash || "").replace(/^#/, "");
    var p = new URLSearchParams(raw);
    return { cat: p.get("cat") || "", tag: p.get("tag") || "", q: p.get("q") || "" };
  }

  /* ---------------------------------------------------------
   * 侧栏
   * ------------------------------------------------------- */
  // 可折叠卡片的展开状态：默认收起，各自记在本机
  var COLLAPSE_KEYS = { sites: "blog-sites-open-v2", tags: "blog-tags-open" };
  function collapseOpen(name) {
    // 「我的站点」默认展开；换 key 让旧的收起状态不再生效
    try {
      var v = localStorage.getItem(COLLAPSE_KEYS[name]);
      if (v === null) return name === "sites";
      return v === "1";
    } catch (e) { return name === "sites"; }
  }
  function collapseCard(name, title, bodyHtml, bodyId) {
    // 带着 #tag=... 链接进来时，标签卡片自动展开，让当前筛选可见
    var open = collapseOpen(name) || (name === "tags" && !!readFilter().tag);
    return '<section class="card side-card collapse-card' + (open ? " is-open" : "") + '" data-collapse="' + name + '">' +
      '<h2 class="side-title collapse-head" role="button" tabindex="0" aria-expanded="' + (open ? "true" : "false") +
        '" aria-controls="' + bodyId + '"><span>' + title + "</span>" +
        '<span class="collapse-chev">' + ICONS.arrowRight + "</span></h2>" +
      '<div class="collapse-body" id="' + bodyId + '"' + (open ? "" : " hidden") + ">" + bodyHtml + "</div>" +
    "</section>";
  }

  // 图标：配置了自定义图片地址（iconUrl）时优先显示图片，否则用内置 SVG
  function iconHTML(s, fallback) {
    var url = String((s && s.iconUrl) || "").trim();
    if (url) return '<img class="custom-icon" src="' + esc(url) + '" alt="" loading="lazy">';
    return ICONS[s && s.icon] || ICONS[fallback || "link"];
  }

  // 资料卡底部的一排图标，只留图标不带文字；微信仍用原来的二维码弹层
  function socialIcons() {
    var items = (SITE.social || []).map(function (s) {
      var icon = iconHTML(s, "link");
      if (s.type === "qr") {
        return '<button type="button" class="social-icon" title="' + esc(s.name) + '" aria-label="' + esc(s.name) +
          '" data-qr="' + esc(s.qr) + '" data-qr-name="' + esc(s.name) +
          '" data-qr-note="' + esc(s.note || "") + '">' + icon + "</button>";
      }
      var ext = /^https?:/.test(s.url) ? ' target="_blank" rel="noopener"' : "";
      return '<a class="social-icon" href="' + esc(s.url) + '"' + ext +
        ' title="' + esc(s.name) + '" aria-label="' + esc(s.name) + '">' + icon + "</a>";
    }).join("");
    // 「发送信息」入口：点开卡片弹窗，直接发到站主的消息 webhook
    var msgBtn = '<button type="button" class="social-icon" id="msg-open" data-msg-open title="发送信息" aria-label="发送信息">' +
      ICONS.message + "</button>";
    return '<div class="profile-social">' + items + msgBtn + "</div>";
  }

  function sitesCard() {
    if (!SITE.sites || !SITE.sites.length) return "";
    var items = SITE.sites.map(function (s) {
      var icon = iconHTML(s, "link");
      return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + icon +
        "<span>" + esc(s.name) + "</span></a></li>";
    }).join("");
    return collapseCard("sites", "我的站点",
      '<ul class="list-plain sites-grid">' + items + "</ul>", "sites-list");
  }

  function categoryCard(data) {
    var cur = readFilter();
    var page = document.body.getAttribute("data-page");
    var cats = (data && data.categories) || [];
    var total = data ? data.count : 0;
    var allActive = !cur.cat && !cur.tag && !cur.q && page !== "archive" ? "is-active" : "";
    var qsuffix = cur.q ? "&q=" + encodeURIComponent(cur.q) : "";
    var rows = '<li><a href="index.html" class="' + allActive + '">' +
      ICONS.grid + "<span>全部</span><span class=\"num\">" + total + "</span></a></li>";
    rows += cats.map(function (c) {
      var active = cur.cat === c.name ? " is-active" : "";
      return '<li><a href="index.html#cat=' + encodeURIComponent(c.name) + qsuffix + '" class="' + active.trim() + '">' +
        ICONS.folder + "<span>" + esc(c.name) + '</span><span class="num">' + c.count + "</span></a></li>";
    }).join("");

    var archiveActive = page === "archive" ? "is-active" : "";
    rows += '<li class="row-sep"></li>' +
      '<li><a href="archive.html" class="' + archiveActive + '">' + ICONS.archive +
      "<span>个人归档</span><span class=\"chev\">" + ICONS.arrowRight + "</span></a></li>";

    // 搜索只在文章列表页出现；点标题右侧的放大镜展开输入框
    var search = "";
    if (page === "index" || page === "archive") {
      search =
        '<div class="side-head">' +
          '<h2 class="side-title">文章分类</h2>' +
          '<button type="button" class="search-toggle' + (cur.q ? " is-on" : "") + '" id="search-toggle" ' +
            'title="搜索文章" aria-label="搜索文章">' + ICONS.search + "</button>" +
        "</div>" +
        '<div class="search-box' + (cur.q ? " is-open" : "") + '" id="search-box"' + (cur.q ? "" : " hidden") + ">" +
          '<input id="search-input" type="search" placeholder="搜标题、正文、标签…" value="' + esc(cur.q) + '" ' +
            'autocomplete="off" aria-label="搜索文章">' +
          '<button type="button" class="search-clear" id="search-clear" title="清空搜索">' + ICONS.close + "</button>" +
        "</div>";
    } else {
      search = '<h2 class="side-title">文章分类</h2>';
    }

    return '<section class="card side-card">' + search + '<ul class="list-plain">' + rows + "</ul></section>";
  }

  function tagCard(data) {
    var f = readFilter();
    var cur = f.tag;
    var qsuffix = f.q ? "&q=" + encodeURIComponent(f.q) : "";
    var tags = (data && data.tags) || [];
    if (!tags.length) return "";
    var chips = tags.map(function (t) {
      var active = cur === t.name ? " is-active" : "";
      return '<a class="tag-chip' + active + '" href="index.html#tag=' + encodeURIComponent(t.name) + qsuffix + '">#' +
        esc(t.name) + "<b>" + t.count + "</b></a>";
    }).join("");
    return collapseCard("tags", "标签", '<div class="tag-cloud">' + chips + "</div>", "tags-list");
  }

  function renderSidebar(data) {
    var side = $("#side");
    var left = $("#side-left");
    if (!side && !left) return;
    var initial = (SITE.name || SITE.title || "?").slice(0, 1);
    var avatar = SITE.avatar
      ? '<img class="avatar" src="' + esc(SITE.avatar) + '" alt="' + esc(SITE.name) + '">'
      : '<div class="avatar-fallback">' + esc(initial) + "</div>";

    // 左栏：分类 + 标签；右栏：资料 + 社交 + 站点（文章页没有右栏）
    if (left) left.innerHTML = categoryCard(data) + tagCard(data);

    if (!side) return;

    side.innerHTML =
      '<section class="card profile">' + avatar +
        '<div class="profile-text">' +
          '<h1 class="site-name">' + esc(SITE.name || SITE.title) + "</h1>" +
          (SITE.bio ? '<p class="bio">' + esc(SITE.bio) + "</p>" : "") +
          (SITE.description ? '<p class="bio-extra">' + esc(SITE.description) + "</p>" : "") +
        "</div>" +
        socialIcons() +
      "</section>" +
      sitesCard();

    var img = $(".avatar", side);
    if (img) {
      img.addEventListener("error", function () {
        var div = document.createElement("div");
        div.className = "avatar-fallback";
        div.textContent = initial;
        img.parentNode.replaceChild(div, img);
      });
    }
  }

  function syncSidebar() {
    var cur = readFilter();
    $$(".rail .list-plain a").forEach(function (a) {
      var href = a.getAttribute("href") || "";
      if (/index\.html$/.test(href)) {
        a.classList.toggle("is-active", !cur.cat && !cur.tag && !cur.q);
        return;
      }
      var m = /[#?&]cat=([^&]+)/.exec(href);
      if (m) {
        var name = decodeURIComponent(m[1]);
        a.classList.toggle("is-active", name === cur.cat);
        // 搜索词是后来输入的，链接要跟着带上，切分类才不会把它弄丢
        a.setAttribute("href", "index.html#cat=" + encodeURIComponent(name) +
          (cur.q ? "&q=" + encodeURIComponent(cur.q) : ""));
      }
    });
    $$(".rail .tag-chip").forEach(function (a) {
      var href = a.getAttribute("href") || "";
      var m = /[#?&]tag=([^&]+)/.exec(href);
      if (m) {
        var name = decodeURIComponent(m[1]);
        a.classList.toggle("is-active", name === cur.tag);
        a.setAttribute("href", "index.html#tag=" + encodeURIComponent(name) +
          (cur.q ? "&q=" + encodeURIComponent(cur.q) : ""));
      } else {
        a.classList.remove("is-active");
      }
    });

    var input = $("#search-input");
    if (input && document.activeElement !== input && input.value !== cur.q) input.value = cur.q;
    var box = $("#search-box");
    if (box) box.hidden = !(searchOpen || !!cur.q);
    var tg = $("#search-toggle");
    if (tg) tg.classList.toggle("is-on", !!cur.q);
  }

  // 搜索词写进 hash（#q=...），和分类/标签共用一套链接状态；replaceState 不污染前进后退
  function setQuery(q) {
    var cur = readFilter();
    var p = new URLSearchParams();
    if (cur.cat) p.set("cat", cur.cat);
    if (cur.tag) p.set("tag", cur.tag);
    q = String(q || "").trim();
    if (q) p.set("q", q);
    var s = p.toString();
    history.replaceState(null, "", location.pathname + location.search + (s ? "#" + s : ""));
    if (document.body.getAttribute("data-page") === "archive") renderArchive();
    else renderList();
    syncSidebar();
  }

  /* ---------------------------------------------------------
   * 首页列表
   * ------------------------------------------------------- */
  function postItemHTML(p, i) {
    var tags = (p.tags || []).map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("");
    return '<li class="post-item" style="animation-delay:' + Math.min(i * 32, 320) + 'ms">' +
      '<a class="post-link" href="post.html?p=' + encodeSlug(p.slug) + '">' +
        '<div class="post-body">' +
          '<h3 class="post-title">' + (p.pinned ? '<span class="pin-pill">置顶</span>' : "") + esc(p.title) + "</h3>" +
          (p.summary ? '<p class="post-summary">' + esc(p.summary) + "</p>" : "") +
          '<div class="post-meta">' +
            '<time datetime="' + esc(p.date) + '">' + fmtDate(p.date) + "</time>" +
            (p.category ? '<span class="cat-pill">' + esc(p.category) + "</span>" : "") +
            tags +
          "</div>" +
        "</div>" +
        '<span class="post-arrow">' + ICONS.arrowRight + "</span>" +
      "</a></li>";
  }

  function renderList() {
    if (!DATA) return;
    var list = $("#post-list");
    var cur = readFilter();
    var posts = DATA.posts.filter(function (p) {
      if (cur.cat && p.category !== cur.cat) return false;
      if (cur.tag && (p.tags || []).indexOf(cur.tag) === -1) return false;
      if (cur.q) {
        // 标题 / 摘要 / 分类 / 标签 + 正文纯文本，一起参与全文搜索
        var hay = [p.title, p.summary, p.category, (p.tags || []).join(" "), p.search].join(" ").toLowerCase();
        // 空格分隔多个关键词，全部命中才算（顺序不限）
        var words = cur.q.toLowerCase().split(/\s+/).filter(Boolean);
        for (var i = 0; i < words.length; i++) {
          if (hay.indexOf(words[i]) === -1) return false;
        }
      }
      return true;
    });

    var total = DATA.count;
    var countEl = $("#post-count");
    if (countEl) countEl.textContent = posts.length === total ? total + " 篇" : posts.length + " / " + total + " 篇";

    var bar = $("#filter-bar");
    if (bar) {
      if (cur.cat || cur.tag || cur.q) {
        bar.hidden = false;
        bar.innerHTML = '<span class="lbl">筛选</span>' +
          (cur.cat ? "<b>分类 · " + esc(cur.cat) + "</b>" : "") +
          (cur.tag ? "<b>#" + esc(cur.tag) + "</b>" : "") +
          (cur.q ? "<b>搜索 · " + esc(cur.q) + "</b>" : "") +
          '<button type="button" id="clear-filter">清除</button>';
        var btn = $("#clear-filter");
        if (btn) btn.addEventListener("click", function () {
          searchOpen = false;
          setQuery("");
        });
      } else {
        bar.hidden = true;
        bar.innerHTML = "";
      }
    }

    if (!posts.length) {
      list.innerHTML = '<li class="state">没有找到匹配的文章。<br>换个关键词，或清除分类/标签筛选看看。</li>';
      return;
    }

    // 首页「全部文章」：置顶单独一组；其余按分类分组，每组只显示最新 3 篇（置顶不计入）
    if (!cur.cat && !cur.tag && !cur.q) {
      var groups = [];
      var pinned = posts.filter(function (p) { return p.pinned; });
      if (pinned.length) {
        groups.push(
          '<li class="post-group is-pinned">' +
            '<div class="post-group-head"><span class="post-group-title">置顶</span>' +
              '<span class="post-group-count">' + pinned.length + ' 篇</span></div>' +
            '<ul class="post-items">' + pinned.map(postItemHTML).join("") + "</ul>" +
          "</li>"
        );
      }
      var cats = (DATA.categories && DATA.categories.length) ? DATA.categories : [];
      cats.forEach(function (c) {
        var all = posts.filter(function (p) { return (p.category || "未分类") === c.name; });
        var rest = all.filter(function (p) { return !p.pinned; });
        if (!rest.length) return; // 只有置顶文章的组不再重复显示
        var shown = rest.slice(0, 3);
        var href = "index.html#cat=" + encodeURIComponent(c.name);
        groups.push(
          '<li class="post-group">' +
            '<div class="post-group-head">' +
              '<a class="post-group-title" href="' + href + '">' + esc(c.name) + "</a>" +
              '<span class="post-group-count">共 ' + all.length + " 篇</span>" +
              (all.length > shown.length ? '<a class="post-group-more" href="' + href + '">查看全部 →</a>' : "") +
            "</div>" +
            '<ul class="post-items">' + shown.map(postItemHTML).join("") + "</ul>" +
          "</li>"
        );
      });
      list.innerHTML = groups.join("");
      return;
    }

    list.innerHTML = posts.map(postItemHTML).join("");
  }

  function initSearch() {
    // 事件委托：侧栏重绘后不用重新绑定
    document.addEventListener("click", function (e) {
      if (!e.target || !e.target.closest) return;
      var toggle = e.target.closest("#search-toggle");
      if (toggle) {
        searchOpen = !searchOpen;
        syncSidebar();
        if (searchOpen) {
          var input = $("#search-input");
          if (input) input.focus();
        }
        return;
      }
      var clear = e.target.closest("#search-clear");
      if (clear) {
        searchOpen = false;
        setQuery("");
        var box = $("#search-input");
        if (box) box.focus();
      }
    });
    document.addEventListener("input", function (e) {
      if (e.target && e.target.id === "search-input") setQuery(e.target.value);
    });
    document.addEventListener("keydown", function (e) {
      if (e.target && e.target.id === "search-input" && e.key === "Escape") {
        searchOpen = false;
        setQuery("");
        e.target.blur();
      }
    });
  }

  function initIndex() {
    var list = $("#post-list");
    if (list) list.innerHTML = '<li class="state">正在加载文章…</li>';
    if (SITE.title) document.title = SITE.title;

    loadIndex()
      .then(function (data) {
        DATA = data;
        renderSidebar(data);
        syncSidebar();
        renderList();
        window.addEventListener("hashchange", function () { renderList(); syncSidebar(); });
      })
      .catch(function () {
        renderSidebar(null);
        if (list) {
          list.innerHTML =
            '<li class="state">还没有文章索引。<br>在 <code>posts/</code> 里放一个 <code>.md</code> 文件，' +
            "或运行 <code>python3 scripts/build_index.py</code> 生成索引。</li>";
        }
      });
  }

  /* ---------------------------------------------------------
   * 文章页
   * ------------------------------------------------------- */
  function parseFrontMatter(text) {
    text = String(text).replace(/^\uFEFF/, "");
    var m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(\r?\n|$)/.exec(text);
    if (!m) return { data: {}, body: text };
    var data = {};
    var lastKey = null;
    m[1].split(/\r?\n/).forEach(function (line) {
      if (!line.trim() || /^\s*#/.test(line)) return;
      var li = /^\s*-\s+(.*)$/.exec(line);
      if (li && lastKey) {
        if (!Array.isArray(data[lastKey])) data[lastKey] = [];
        data[lastKey].push(unquote(li[1]));
        return;
      }
      var kv = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
      if (!kv) return;
      var key = kv[1];
      var val = kv[2].trim();
      lastKey = key;
      if (!val) { data[key] = []; return; }
      if (/^\[.*\]$/.test(val)) {
        data[key] = val.slice(1, -1).split(",").map(function (s) { return unquote(s.trim()); }).filter(Boolean);
      } else {
        data[key] = unquote(val);
      }
    });
    return { data: data, body: text.slice(m[0].length) };
  }

  function unquote(s) {
    s = String(s).trim();
    if (/^["'].*["']$/.test(s)) s = s.slice(1, -1);
    return s;
  }

  function asText(v) {
    if (Array.isArray(v)) return v.length ? String(v[0]) : "";
    return v == null ? "" : String(v);
  }

  function asList(v) {
    if (Array.isArray(v)) return v.filter(Boolean);
    if (!v) return [];
    return String(v).split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function readingTime(text) {
    var cjk = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    var words = (text.replace(/[\u4e00-\u9fa5]/g, " ").match(/[A-Za-z0-9'-]+/g) || []).length;
    return Math.max(1, Math.round(cjk / 400 + words / 220));
  }

  // 正文字数：去掉 Markdown 标记和空白后统计字符数
  function wordCount(text) {
    var plain = String(text || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, " ")
      .replace(/[`*_>~#|]/g, " ")
      .replace(/\s+/g, "");
    return plain.length;
  }

  function fixContent(root) {
    $$("table", root).forEach(function (table) {
      var parent = table.parentNode;
      if (parent && parent.classList && parent.classList.contains("table-wrap")) return;
      var wrap = document.createElement("div");
      wrap.className = "table-wrap";
      parent.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
    $$("img", root).forEach(function (img) {
      var src = img.getAttribute("src") || "";
      if (/^(https?:|data:|\/)/i.test(src)) return;
      img.setAttribute("src", "posts/" + src.replace(/^\.\//, ""));
      img.setAttribute("loading", "lazy");
    });
    $$("a[href]", root).forEach(function (a) {
      var href = a.getAttribute("href") || "";
      if (/^https?:/i.test(href)) { a.target = "_blank"; a.rel = "noopener"; return; }
      if (/^(mailto:|#|\/)/i.test(href)) return;
      if (/\.md(#.*)?$/i.test(href)) {
        var parts = href.split("#");
        var slug = parts[0].replace(/^\.\//, "").replace(/^posts\//, "").replace(/\.md$/i, "");
        a.setAttribute("href", "post.html?p=" + encodeSlug(slug) + (parts[1] ? "#" + parts[1] : ""));
      }
    });
  }

  function initPost() {
    var params = new URLSearchParams(location.search);
    var slug = params.get("p");
    var content = $("#content");
    var titleEl = $("#article-title");
    var metaEl = $("#article-meta");

    if (!slug) {
      if (content) content.innerHTML = '<p>缺少文章参数。返回<a href="index.html">文章列表</a>。</p>';
      return;
    }

    var mdPromise = fetch("posts/" + encodeSlug(slug) + ".md", { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("md " + r.status);
      return r.text();
    });

    Promise.all([mdPromise, loadIndex().catch(function () { return null; })])
      .then(function (res) {
        var md = res[0];
        DATA = res[1];
        renderSidebar(DATA);

        var parsed = parseFrontMatter(md);
        var fm = parsed.data;
        var body = parsed.body;
        var entry = DATA ? DATA.posts.filter(function (p) { return p.slug === slug; })[0] : null;

        var title = asText(fm.title) || (entry && entry.title) || slug;
        var date = asText(fm.date) || (entry && entry.date) || "";
        var category = asText(fm.category) || (entry && entry.category) || "";
        var tags = asList(fm.tags).length ? asList(fm.tags) : (entry && entry.tags) || [];

        document.title = title + " · " + SITE.title;

        if (titleEl) titleEl.textContent = title;
        if (metaEl) {
          metaEl.innerHTML =
            (date ? '<time datetime="' + esc(date) + '">' + fmtDate(date) + "</time>" : "") +
            (category ? '<span class="cat-pill">' + esc(category) + "</span>" : "") +
            tags.map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("") +
            "<span>约 " + readingTime(body) + " 分钟</span>" +
            "<span>全文 " + wordCount(body) + " 字</span>" +
            '<button type="button" class="share-btn" id="share-btn" title="分享这篇文章">' +
              ICONS.share + "<span>分享</span></button>";
        }

        if (content) {
          var html = window.marked ? window.marked.parse(body, { gfm: true, breaks: false }) : "<pre>" + esc(body) + "</pre>";
          content.innerHTML = html;
          fixContent(content);
          renderTOC(content);
        }

        renderPostNav(slug);
        if (DATA) syncSidebar();
      })
      .catch(function () {
        renderSidebar(DATA);
        if (titleEl) titleEl.textContent = "文章不存在";
        if (content) {
          content.innerHTML = '<p>没有找到这篇文章，可能已经被移动或删除。</p><p><a href="index.html">回到文章列表</a></p>';
        }
        renderTOC(null);
      });
  }

  /* ---------------------------------------------------------
   * 文章大纲：扫正文里的 h2 / h3，生成右侧目录，滚动时高亮
   * ------------------------------------------------------- */
  var tocBound = false;
  var tocHeads = [];

  // 手机端：右侧悬浮按钮 + 抽屉大纲，复用桌面大纲的标题和序号
  function renderMobileTOC(items) {
    var oldFab = $("#toc-fab");
    if (oldFab) oldFab.parentNode.removeChild(oldFab);
    var oldMask = $("#toc-drawer-mask");
    if (oldMask) oldMask.parentNode.removeChild(oldMask);
    document.body.classList.remove("toc-open");
    if (!items) return;

    var fab = document.createElement("button");
    fab.type = "button";
    fab.id = "toc-fab";
    fab.className = "toc-fab";
    fab.title = "文章大纲";
    fab.setAttribute("aria-label", "文章大纲");
    fab.innerHTML = ICONS.toc;
    document.body.appendChild(fab);

    var mask = document.createElement("div");
    mask.id = "toc-drawer-mask";
    mask.className = "toc-drawer-mask";
    mask.hidden = true;
    mask.innerHTML =
      '<aside class="toc-drawer" role="dialog" aria-label="文章大纲">' +
        '<div class="toc-drawer-head"><span>文章大纲</span>' +
          '<button type="button" class="toc-drawer-close" aria-label="关闭">' + ICONS.close + "</button></div>" +
        '<ul class="toc-list toc-drawer-list" id="toc-drawer-list">' + items + "</ul>" +
      "</aside>";
    document.body.appendChild(mask);

    function openDrawer() {
      mask.hidden = false;
      document.body.classList.add("toc-open");
      var active = $(".toc-drawer-list a.is-active", mask);
      if (active && active.scrollIntoView) active.scrollIntoView({ block: "center" });
    }
    function closeDrawer() {
      mask.hidden = true;
      document.body.classList.remove("toc-open");
    }

    fab.addEventListener("click", openDrawer);
    mask.addEventListener("click", function (e) {
      if (e.target === mask || (e.target.closest && e.target.closest(".toc-drawer-close"))) closeDrawer();
    });
    $$(".toc-drawer-list a", mask).forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var t = document.getElementById(a.getAttribute("href").slice(1));
        closeDrawer();
        if (!t) return;
        setTimeout(function () {
          window.scrollTo({
            top: t.getBoundingClientRect().top + window.pageYOffset - 18,
            behavior: "smooth"
          });
        }, 60);
        history.replaceState(null, "", "#" + t.id);
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mask.hidden) closeDrawer();
    });
  }

  function renderTOC(container) {
    var box = $("#side-toc");
    if (!box) return;

    var heads = container ? $$("h1, h2, h3", container) : [];
    tocHeads = heads;
    box.innerHTML = "";
    // 只有一两个标题就不占一栏
    if (heads.length < 2) { box.hidden = true; renderMobileTOC(""); return; }
    box.hidden = false;

    var items = heads.map(function (h, i) {
      h.id = "sec-" + i;
      var lvl = parseInt(h.tagName.slice(1), 10) || 2;
      return '<li class="toc-l' + lvl + '">' +
        '<a href="#sec-' + i + '">' + esc((h.textContent || "").trim()) + "</a></li>";
    }).join("");

    // 抽屉里的每一行用 span 包住文字，右侧留出「—」指示位
    var drawerItems = heads.map(function (h, i) {
      var lvl = parseInt(h.tagName.slice(1), 10) || 2;
      return '<li class="toc-l' + lvl + '">' +
        '<a href="#sec-' + i + '"><span class="toc-text">' +
        esc((h.textContent || "").trim()) + "</span></a></li>";
    }).join("");

    box.innerHTML =
      '<section class="card side-card toc-card">' +
        '<h2 class="side-title">文章大纲</h2>' +
        '<ul class="toc-list">' + items + "</ul>" +
      "</section>";

    renderMobileTOC(drawerItems);

    $$(".toc-list a", box).forEach(function (a) {
      a.addEventListener("click", function (e) {
        var t = document.getElementById(a.getAttribute("href").slice(1));
        if (!t) return;
        e.preventDefault();
        window.scrollTo({
          top: t.getBoundingClientRect().top + window.pageYOffset - 18,
          behavior: "smooth"
        });
        history.replaceState(null, "", "#" + t.id);
      });
    });

    if (!tocBound) {
      tocBound = true;
      // 这个页面的滚动不一定发生在 window 上（scroll 事件收不到），
      // 用低频轮询校正高亮：每 120ms 一次，57 个标题的开销可以忽略。
      setInterval(function () { if (!document.hidden) syncTOC(); }, 120);
    }

    syncTOC();
  }

  function syncTOC() {
    if (!tocHeads.length) return;
    var box = $("#side-toc");
    var drawer = $("#toc-drawer-list");
    if ((!box || box.hidden) && !drawer) return;

    var idx = 0;
    for (var i = 0; i < tocHeads.length; i++) {
      if (tocHeads[i].getBoundingClientRect().top <= 96) idx = i;
    }
    function mark(links) {
      links.forEach(function (a, i) { a.classList.toggle("is-active", i === idx); });
    }
    if (box && !box.hidden) mark($$(".toc-list a", box));
    if (drawer) mark($$("a", drawer));
  }

  function renderPostNav(slug) {
    var nav = $("#post-nav");
    if (!nav || !DATA) return;
    // 上一篇/下一篇按日期走，不受置顶排序影响
    var posts = DATA.posts.slice().sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
    var i = -1;
    posts.forEach(function (p, idx) { if (p.slug === slug) i = idx; });
    if (i < 0) { nav.hidden = true; return; }

    var newer = posts[i - 1];
    var older = posts[i + 1];

    nav.innerHTML =
      (newer
        ? '<a href="post.html?p=' + encodeSlug(newer.slug) + '"><span class="lbl">上一篇</span><span class="ttl">' + esc(newer.title) + "</span></a>"
        : '<a class="empty"><span class="lbl">上一篇</span><span class="ttl">—</span></a>') +
      (older
        ? '<a class="next" href="post.html?p=' + encodeSlug(older.slug) + '"><span class="lbl">下一篇</span><span class="ttl">' + esc(older.title) + "</span></a>"
        : '<a class="next empty"><span class="lbl">下一篇</span><span class="ttl">—</span></a>');
  }

  /* ---------------------------------------------------------
   * 归档页
   * ------------------------------------------------------- */
  function renderArchive() {
    var box = $("#archive");
    if (!box || !DATA) return;
    var cur = readFilter();
    var words = cur.q ? cur.q.toLowerCase().split(/\s+/).filter(Boolean) : [];
    var posts = DATA.posts.filter(function (p) {
      if (!words.length) return true;
      var hay = [p.title, p.summary, p.category, (p.tags || []).join(" "), p.search].join(" ").toLowerCase();
      for (var i = 0; i < words.length; i++) {
        if (hay.indexOf(words[i]) === -1) return false;
      }
      return true;
    });

    var groups = {};
    posts.forEach(function (p) {
      var y = (p.date || "").slice(0, 4) || "未知年份";
      (groups[y] = groups[y] || []).push(p);
    });

    var years = Object.keys(groups).sort(function (a, b) { return b.localeCompare(a); });
    box.innerHTML = years.length
      ? years.map(function (y) {
          var rows = groups[y].map(function (p) {
            return '<a class="archive-row" href="post.html?p=' + encodeSlug(p.slug) + '">' +
              "<time>" + esc((p.date || "").slice(5)) + "</time>" +
              '<span class="t">' + (p.pinned ? '<span class="pin-pill">置顶</span>' : "") + esc(p.title) + "</span>" +
              (p.category ? '<span class="c">' + esc(p.category) + "</span>" : "") +
              "</a>";
          }).join("");
          return '<div class="year-group"><h3 class="year">' + esc(y) + "</h3>" + rows + "</div>";
        }).join("")
      : '<div class="state">没有找到匹配的文章。<br>换个关键词试试。</div>';

    var c = $("#post-count");
    if (c) c.textContent = posts.length === DATA.count ? DATA.count + " 篇" : posts.length + " / " + DATA.count + " 篇";

    var bar = $("#filter-bar");
    if (bar) {
      if (cur.q) {
        bar.hidden = false;
        bar.innerHTML = '<span class="lbl">筛选</span><b>搜索 · ' + esc(cur.q) + "</b>" +
          '<button type="button" id="clear-filter">清除</button>';
        var btn = $("#clear-filter");
        if (btn) btn.addEventListener("click", function () { searchOpen = false; setQuery(""); });
      } else {
        bar.hidden = true;
        bar.innerHTML = "";
      }
    }
  }

  function initArchive() {
    var box = $("#archive");
    if (box) box.innerHTML = '<div class="state">正在加载…</div>';
    if (SITE.title) document.title = "个人归档 · " + SITE.title;

    loadIndex()
      .then(function (data) {
        DATA = data;
        renderSidebar(data);
        syncSidebar();
        renderArchive();
        window.addEventListener("hashchange", function () { renderArchive(); syncSidebar(); });
      })
      .catch(function () {
        renderSidebar(null);
        if (box) box.innerHTML = '<div class="state">还没有文章。</div>';
      });
  }

  /* ---------------------------------------------------------
   * 二维码弹层
   * ------------------------------------------------------- */
  function initQrModal() {
    var modal = document.getElementById("qr-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "modal";
      modal.id = "qr-modal";
      modal.hidden = true;
      modal.innerHTML =
        '<div class="modal-mask" data-close></div>' +
        '<div class="modal-card" role="dialog" aria-modal="true" aria-label="二维码">' +
          '<img class="modal-qr" alt="二维码">' +
          '<p class="modal-title"></p>' +
          '<p class="modal-note"></p>' +
          '<button type="button" class="modal-close" data-close aria-label="关闭">' + ICONS.close + "</button>" +
        "</div>";
      document.body.appendChild(modal);
    }

    function openQr(qr, name, note) {
      $(".modal-qr", modal).setAttribute("src", qr || "");
      $(".modal-title", modal).textContent = name || "";
      var noteEl = $(".modal-note", modal);
      noteEl.textContent = note || "";
      noteEl.hidden = !note;
      modal.hidden = false;
      document.body.classList.add("modal-open");
    }

    function closeQr() {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
    }

    document.addEventListener("click", function (e) {
      var target = e.target;
      if (!(target instanceof Element)) return;
      var trigger = target.closest("[data-qr]");
      if (trigger) {
        e.preventDefault();
        openQr(trigger.getAttribute("data-qr"), trigger.getAttribute("data-qr-name"), trigger.getAttribute("data-qr-note"));
        return;
      }
      if (target.closest("[data-close]")) closeQr();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeQr();
    });
  }

  /* ---------------------------------------------------------
   * 发送信息弹窗
   * 与 support 仓库同一条企业微信群机器人 Webhook、同一套格式与限流
   * ------------------------------------------------------- */
  function initMsgModal() {
    var WEBHOOK = "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=42a1a9e9-798c-437d-ae1a-ff2f3dc8e39b";
    var MAX_BYTES = 2048;
    var RATE_LIMIT = 10;
    var RATE_WINDOW = 60 * 1000;
    var SEND_LOG_KEY = "wecom-note:sendlog";

    var modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "msg-modal";
    modal.hidden = true;
    modal.innerHTML =
      '<div class="modal-mask" data-msg-close></div>' +
      '<div class="modal-card msg-card" role="dialog" aria-modal="true" aria-labelledby="msg-title">' +
        '<div class="msg-head">' +
          '<span class="msg-ico" aria-hidden="true">' + ICONS.message + "</span>" +
          '<div><p class="msg-title" id="msg-title">发送信息</p>' +
            '<p class="msg-sub">投稿 / 留言，我只能收到你的信息，需要回复请留下联系方式</p></div>' +
        "</div>" +
        '<div class="msg-field" id="msg-field">' +
          '<textarea class="msg-text" id="msg-text" maxlength="4000" placeholder="在这里输入想说的话…" autocomplete="off" spellcheck="false"></textarea>' +
          '<div class="msg-meta"><span id="msg-hint">按 Ctrl + Enter 发送</span><span class="msg-count" id="msg-count">0 / 0</span></div>' +
        "</div>" +
        '<input class="msg-contact" id="msg-contact" type="text" maxlength="100" placeholder="联系方式（手机号 / 微信号 / 邮箱，选填）" autocomplete="off" spellcheck="false">' +
        '<button type="button" class="msg-send" id="msg-send" disabled>' + ICONS.send + "<span>发送</span></button>" +
        '<p class="msg-status" id="msg-status" role="status" aria-live="polite"></p>' +
        '<button type="button" class="modal-close" data-msg-close aria-label="关闭">' + ICONS.close + "</button>" +
      "</div>";
    document.body.appendChild(modal);

    var field = $("#msg-field", modal);
    var text = $("#msg-text", modal);
    var contact = $("#msg-contact", modal);
    var count = $("#msg-count", modal);
    var sendBtn = $("#msg-send", modal);
    var status = $("#msg-status", modal);
    var hint = $("#msg-hint", modal);
    var sending = false;

    if (/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) hint.textContent = "按 ⌘ + Enter 发送";

    function byteLength(str) {
      if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(str).length;
      return unescape(encodeURIComponent(str)).length;
    }
    function pad(n) { return n < 10 ? "0" + n : "" + n; }
    function formatTime(d) {
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " +
        pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
    }
    function buildMessage(body, contactVal, date) {
      var siteUrl = location.origin + location.pathname.replace(/[^/]*$/, "");
      return "📮 新投稿\n" +
        "内容：" + body + "\n" +
        "联系方式：" + (contactVal || "未填写") + "\n" +
        "发送时间：" + formatTime(date) + "\n" +
        "网站：" + siteUrl;
    }
    var BASE_BYTES = byteLength(buildMessage("", "", new Date(2020, 0, 1, 0, 0, 0)));
    var LIMIT_BYTES = MAX_BYTES - BASE_BYTES;

    function loadLog() {
      var arr = [];
      try { arr = JSON.parse(localStorage.getItem(SEND_LOG_KEY) || "[]"); } catch (e) {}
      if (!Array.isArray(arr)) arr = [];
      var cutoff = Date.now() - RATE_WINDOW;
      return arr.filter(function (t) { return typeof t === "number" && t > cutoff; });
    }
    function saveLog(arr) {
      try { localStorage.setItem(SEND_LOG_KEY, JSON.stringify(arr)); } catch (e) {}
    }
    function rateInfo(now) {
      var arr = loadLog();
      if (arr.length < RATE_LIMIT) return { count: arr.length, waitSec: 0 };
      var releaseAt = arr[arr.length - RATE_LIMIT] + RATE_WINDOW;
      var ms = releaseAt - now;
      return { count: arr.length, waitSec: ms > 0 ? Math.ceil(ms / 1000) : 0 };
    }

    function autoSize() {
      text.style.height = "auto";
      text.style.height = Math.min(Math.max(text.scrollHeight, 118), 220) + "px";
    }

    function refresh() {
      var body = text.value.trim();
      var total = byteLength(buildMessage(body, contact.value.trim(), new Date()));
      var used = Math.max(0, total - BASE_BYTES);
      var over = total > MAX_BYTES;
      count.textContent = used + " / " + LIMIT_BYTES;
      count.classList.toggle("over", over);
      field.classList.toggle("over", over);
      var rate = rateInfo(Date.now());
      var blocked = rate.waitSec > 0;
      sendBtn.disabled = sending || !body || over || blocked;
      if (!sending) {
        $("span", sendBtn).textContent = blocked ? "发送过于频繁，" + rate.waitSec + "s 后可再发" : "发送";
      }
      autoSize();
    }

    function setStatus(msg, cls) {
      status.textContent = msg || "";
      status.className = "msg-status" + (cls ? " " + cls : "");
    }

    function openMsg() {
      setStatus("", "");
      modal.hidden = false;
      document.body.classList.add("modal-open");
      refresh();
      setTimeout(function () { text.focus(); }, 30);
    }
    function closeMsg() {
      if (sending) return;
      modal.hidden = true;
      document.body.classList.remove("modal-open");
    }

    function send() {
      if (sending) return;
      var body = text.value.trim();
      if (!body) return;
      var now = new Date();
      var contactVal = contact.value.trim();
      var finalText = buildMessage(body, contactVal, now);
      if (byteLength(finalText) > MAX_BYTES) {
        setStatus("内容超过 " + MAX_BYTES + " 字节上限，请缩短一些。", "err");
        refresh();
        return;
      }
      var rate = rateInfo(Date.now());
      if (rate.waitSec > 0) {
        setStatus("发送过于频繁，请 " + rate.waitSec + " 秒后再试。", "err");
        refresh();
        return;
      }
      sending = true;
      sendBtn.disabled = true;
      sendBtn.classList.add("is-sending");
      $("span", sendBtn).textContent = "发送中…";
      setStatus("", "");

      var payload = JSON.stringify({ msgtype: "text", text: { content: finalText } });
      fetch(WEBHOOK, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: payload
      }).then(function () {
        setTimeout(function () {
          sending = false;
          sendBtn.classList.remove("is-sending");
          var arr = loadLog();
          arr.push(now.getTime());
          saveLog(arr);
          text.value = "";
          contact.value = "";
          setStatus("已发送，感谢你的留言！", "ok");
          refresh();
          text.focus();
        }, 450);
      }).catch(function () {
        sending = false;
        sendBtn.classList.remove("is-sending");
        setStatus("发送失败，请检查网络后重试。", "err");
        refresh();
      });
    }

    text.addEventListener("input", function () { setStatus("", ""); refresh(); });
    contact.addEventListener("input", refresh);
    contact.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); send(); }
    });
    text.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); send(); }
    });
    sendBtn.addEventListener("click", send);

    document.addEventListener("click", function (e) {
      var target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-msg-open]")) {
        e.preventDefault();
        openMsg();
        return;
      }
      if (target.closest("[data-msg-close]")) closeMsg();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeMsg();
    });
    setInterval(function () {
      if (!modal.hidden && rateInfo(Date.now()).waitSec > 0) refresh();
    }, 500);
  }

  // 文章分享：二维码 / 复制链接 / 保存长图
  function initShare() {
    var mask = null;
    var busy = false;

    function ensurePanel() {
      if (mask) return;
      mask = document.createElement("div");
      mask.className = "share-mask";
      mask.id = "share-mask";
      mask.hidden = true;
      mask.innerHTML =
        '<div class="share-card" role="dialog" aria-label="分享文章">' +
          '<div class="share-head"><h3>分享文章</h3>' +
            '<button type="button" class="share-x" data-share-close aria-label="关闭">' + ICONS.close + "</button></div>" +
          '<div class="share-qr"><img id="share-qr-img" alt="文章二维码"></div>' +
          '<p class="share-url" id="share-url"></p>' +
          '<div class="share-actions">' +
            '<button type="button" id="share-copy">' + ICONS.copy + "<span>复制链接</span></button>" +
            '<button type="button" id="share-save">' + ICONS.image + "<span>保存长图</span></button>" +
          "</div>" +
          '<div class="share-msg" id="share-msg"></div>' +
        "</div>";
      document.body.appendChild(mask);
      mask.addEventListener("click", function (e) {
        if (e.target === mask || (e.target.closest && e.target.closest("[data-share-close]"))) close();
      });
      $("#share-copy").addEventListener("click", copyLink);
      $("#share-save").addEventListener("click", saveLongImage);
    }

    function close() { if (mask) mask.hidden = true; }
    function say(text) { var m = $("#share-msg"); if (m) m.textContent = text; }

    function open() {
      ensurePanel();
      var url = location.href.split("#")[0];
      $("#share-url").textContent = url;
      var img = $("#share-qr-img");
      try {
        if (window.qrcode) {
          var qr = window.qrcode(0, "M");
          qr.addData(url);
          qr.make();
          img.src = qr.createDataURL(4, 3);
        } else {
          img.removeAttribute("src");
          say("二维码组件没加载成功，但复制链接和长图可以正常用。");
        }
      } catch (e) {
        img.removeAttribute("src");
      }
      mask.hidden = false;
    }

    function copyLink() {
      var text = $("#share-url").textContent;
      var done = function () { say("链接已复制"); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else fallback();
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;left:-9999px";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) { say("复制失败，请手动选中上面的链接"); }
        ta.remove();
      }
    }

    function saveLongImage() {
      if (busy) return;
      if (!window.html2canvas) { say("长图组件没加载成功"); return; }
      busy = true;
      var btn = $("#share-save");
      btn.disabled = true;
      btn.lastChild.textContent = "生成中…";
      say("正在生成长图，文章较长时请稍等…");
      var target = $(".article") || $("#content") || document.body;
      window.html2canvas(target, {
        backgroundColor: getComputedStyle(document.body).backgroundColor || "#ffffff",
        scale: 2,
        useCORS: true,
        logging: false,
        // 长图里不要带上分享按钮这类界面元素
        ignoreElements: function (el) {
          return el.id === "share-btn" || (el.classList && el.classList.contains("fab"));
        },
        scrollX: 0,
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.clientWidth
      }).then(function (canvas) {
        var name = (document.title || "文章").replace(/[\\/:*?"<>|]/g, "_") + ".png";
        if (canvas.toBlob) {
          canvas.toBlob(function (blob) {
            if (!blob) { say("生成失败，请重试"); return; }
            var a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = name;
            a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
            say("长图已保存为 " + name);
          }, "image/png");
        } else {
          var a = document.createElement("a");
          a.href = canvas.toDataURL("image/png");
          a.download = name;
          a.click();
          say("长图已保存");
        }
      }).catch(function (e) {
        say("生成失败：" + ((e && e.message) || e));
      }).then(function () {
        busy = false;
        btn.disabled = false;
        btn.lastChild.textContent = "保存长图";
      });
    }

    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("#share-btn")) open();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mask && !mask.hidden) close();
    });
  }

  // 「我的站点」默认收起，点标题展开；状态记在本机，下次打开保持一致
  function initCollapse() {
    document.addEventListener("click", function (e) {
      if (!e.target || !e.target.closest) return;
      var head = e.target.closest(".collapse-head");
      if (!head) return;
      var card = head.closest("[data-collapse]");
      if (!card) return;
      var name = card.getAttribute("data-collapse");
      var open = !card.classList.contains("is-open");
      card.classList.toggle("is-open", open);
      var body = $(".collapse-body", card);
      if (body) body.hidden = !open;
      head.setAttribute("aria-expanded", open ? "true" : "false");
      try {
        if (COLLAPSE_KEYS[name]) localStorage.setItem(COLLAPSE_KEYS[name], open ? "1" : "0");
      } catch (err) {}
    });
    document.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target &&
          e.target.classList && e.target.classList.contains("collapse-head")) {
        e.preventDefault();
        e.target.click();
      }
    });
  }

  /* ---------------------------------------------------------
   * 页脚 / 浮动按钮
   * ------------------------------------------------------- */
  function initChrome() {
    initQrModal();
    initMsgModal();
    var page = $(".page");
    if (page && SITE.footer) {
      var foot = document.createElement("div");
      foot.className = "foot";
      foot.textContent = SITE.footer;
      page.appendChild(foot);
    }

    var fab = document.createElement("div");
    fab.className = "fab";
    fab.innerHTML =
      '<button class="to-top" type="button" aria-label="回到顶部" title="回到顶部">' + ICONS.up + "</button>" +
      '<button class="theme-toggle" type="button" aria-label="切换主题" title="切换主题">' +
      (currentTheme() === "dark" ? ICONS.sun : ICONS.moon) + "</button>";
    document.body.appendChild(fab);

    var topBtn = $(".to-top", fab);
    var themeBtn = $(".theme-toggle", fab);

    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      themeBtn.innerHTML = next === "dark" ? ICONS.sun : ICONS.moon;
    });

    window.addEventListener(
      "scroll",
      function () {
        if (window.scrollY > 400) topBtn.classList.add("show");
        else topBtn.classList.remove("show");
      },
      { passive: true }
    );
  }

  /* ---------------------------------------------------------
   * 启动
   * ------------------------------------------------------- */
  function boot() {
    initTheme();
    initChrome();
    initCollapse();
    initShare();
    initSearch();

    var page = document.body.getAttribute("data-page");
    if (page === "index") initIndex();
    else if (page === "post") initPost();
    else if (page === "archive") initArchive();
    else renderSidebar(null);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
