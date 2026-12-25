/* ===========================================================
 * 博客后台：直接通过 GitHub API 读写 httcup/pro 仓库的 posts/*.md
 * 令牌只保存在本机浏览器（localStorage / sessionStorage）
 * =========================================================== */
(function () {
  "use strict";

  var OWNER = "httcup";
  var REPO = "pro";
  var BRANCH = "main";
  var POSTS_DIR = "posts";
  var API = "https://api.github.com";
  var TOKEN_KEY = "blog-admin-token";

  var state = {
    token: "",
    posts: [],
    current: null, // { mode: "edit"|"new", slug, sha }
    dirty: false,
    saving: false,
    loading: false,
    selected: {},
    visibleSlugs: [],
    batchBusy: false,
    tab: "posts",
    cfg: null,
    cfgSha: "",
    cfgLoaded: false,
    cfgLoading: null,
    siteDirty: false,
    savingSite: false,
    social: [],
    sites: [],
    openCats: {}
  };

  var OPEN_CATS_KEY = "blog-admin-open-cats";
  function loadOpenCats() {
    try { return JSON.parse(localStorage.getItem(OPEN_CATS_KEY) || "{}") || {}; }
    catch (e) { return {}; }
  }
  function saveOpenCats() {
    try { localStorage.setItem(OPEN_CATS_KEY, JSON.stringify(state.openCats)); } catch (e) {}
  }

  var SOCIAL_ICONS = [
    ["x", "X"], ["mail", "邮箱"], ["wechat", "微信"], ["github", "GitHub"], ["link", "链接"], ["rss", "RSS"]
  ];
  var SITE_ICONS = [
    ["bookmark", "书签"], ["weread", "书本 / 阅读"], ["toolbox", "工具箱"], ["pen", "笔 / 笔记"],
    ["brush", "毛笔"], ["board", "白板"], ["clipboard", "剪贴板"], ["calendar", "日历"], ["link", "链接"]
  ];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------------------------------------------------
   * 令牌存取
   * ------------------------------------------------------- */
  function getStoredToken() {
    try { return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || ""; }
    catch (e) { return ""; }
  }
  function storeToken(token, remember) {
    try {
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      if (remember) localStorage.setItem(TOKEN_KEY, token);
      else sessionStorage.setItem(TOKEN_KEY, token);
    } catch (e) {}
  }
  function clearStoredToken() {
    try { localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY); } catch (e) {}
  }

  /* ---------------------------------------------------------
   * GitHub API
   * ------------------------------------------------------- */
  function gh(path, opts) {
    opts = opts || {};
    var headers = {
      "Authorization": "Bearer " + state.token,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    };
    if (opts.headers) {
      Object.keys(opts.headers).forEach(function (k) { headers[k] = opts.headers[k]; });
    }
    return fetch(API + path, {
      method: opts.method || "GET",
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      if (!res.ok) {
        return res.json().catch(function () { return {}; }).then(function (j) {
          var err = new Error(j.message || ("GitHub API " + res.status));
          err.status = res.status;
          throw err;
        });
      }
      if (res.status === 204) return null;
      return res.json();
    });
  }

  function verifyToken() {
    return gh("/repos/" + OWNER + "/" + REPO).then(function (repo) {
      // 有的令牌类型不返回 permissions，交给保存时的 403 兜底
      if (repo.permissions && !repo.permissions.push) {
        throw new Error("这个令牌没有 " + OWNER + "/" + REPO + " 的写入权限");
      }
      return repo;
    });
  }

  function friendlyErr(err) {
    var msg = (err && err.message) || String(err);
    if (err && err.status === 401) return "令牌无效或已过期";
    if (err && err.status === 403) return "没有权限或触发了频率限制：" + msg;
    if (err && err.status === 404) return "找不到仓库或文件（确认令牌能访问 " + OWNER + "/" + REPO + "）";
    if (err && err.status === 409) return "文件在别处刚被修改，请刷新后重试";
    return msg;
  }

  function b64(text) {
    var bytes = new TextEncoder().encode(text);
    var bin = "";
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function pathOf(name) {
    return "/repos/" + OWNER + "/" + REPO + "/contents/" + POSTS_DIR + "/" + encodeURIComponent(name);
  }

  function putPath(path, b64Content, sha, message) {
    var body = { message: message, content: b64Content, branch: BRANCH };
    if (sha) body.sha = sha;
    return gh("/repos/" + OWNER + "/" + REPO + "/contents/" + path, { method: "PUT", body: body });
  }

  function putFile(name, content, sha, message) {
    return putPath(POSTS_DIR + "/" + encodeURIComponent(name), b64(content), sha, message);
  }

  function unb64(str) {
    var bin = atob(String(str || "").replace(/\s/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function fileToB64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var s = String(reader.result || "");
        resolve(s.slice(s.indexOf(",") + 1));
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function deleteFile(name, sha, message) {
    return gh(pathOf(name), { method: "DELETE", body: { message: message, sha: sha, branch: BRANCH } });
  }

  function mapLimit(items, limit, fn) {
    var results = new Array(items.length);
    var next = 0;
    function worker() {
      var i = next++;
      if (i >= items.length) return Promise.resolve();
      return Promise.resolve(fn(items[i], i)).then(function (r) {
        results[i] = r;
        return worker();
      });
    }
    var workers = [];
    for (var k = 0; k < Math.min(limit, items.length); k++) workers.push(worker());
    return Promise.all(workers).then(function () { return results; });
  }

  function fetchRaw(name) {
    var rawUrl = "https://raw.githubusercontent.com/" + OWNER + "/" + REPO + "/" + BRANCH + "/" +
      POSTS_DIR + "/" + encodeURIComponent(name) + "?t=" + Date.now();
    return fetch(rawUrl, { cache: "no-store" }).then(function (res) {
      if (res.ok) return res.text();
      // 兜底：走 Contents API
      return fetch(API + pathOf(name) + "?ref=" + BRANCH, {
        headers: { "Authorization": "Bearer " + state.token, "Accept": "application/vnd.github.raw" }
      }).then(function (r2) {
        if (!r2.ok) throw new Error("读取 " + name + " 失败");
        return r2.text();
      });
    });
  }

  /* ---------------------------------------------------------
   * Front matter 解析 / 写入
   * ------------------------------------------------------- */
  function unquote(v) {
    v = String(v == null ? "" : v).trim();
    if (v.length >= 2 && v[0] === v[v.length - 1] && (v[0] === '"' || v[0] === "'")) {
      v = v.slice(1, -1);
    }
    return v.trim();
  }

  function splitFrontMatter(text) {
    text = String(text || "").replace(/^\ufeff/, "");
    var m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
    if (!m) return { data: {}, body: text };
    var raw = m[1];
    var body = text.slice(m[0].length);
    var data = {};
    var lastKey = null;
    raw.split(/\r?\n/).forEach(function (line) {
      if (!line.trim() || line.trim().charAt(0) === "#") return;
      var item = /^\s*-\s+(.*)$/.exec(line);
      if (item && lastKey) {
        if (!Array.isArray(data[lastKey])) data[lastKey] = data[lastKey] ? [data[lastKey]] : [];
        data[lastKey].push(unquote(item[1]));
        return;
      }
      var kv = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
      if (!kv) return;
      var key = kv[1];
      var val = kv[2].trim();
      lastKey = key;
      if (!val) data[key] = [];
      else if (val.charAt(0) === "[" && val.charAt(val.length - 1) === "]") {
        data[key] = val.slice(1, -1).split(",").map(function (x) { return unquote(x); }).filter(Boolean);
      } else data[key] = unquote(val);
    });
    return { data: data, body: body };
  }

  function asText(v) {
    if (Array.isArray(v)) return v.length ? String(v[0]) : "";
    return v == null ? "" : String(v);
  }
  function asList(v) {
    if (Array.isArray(v)) return v.filter(Boolean);
    if (!v) return [];
    return String(v).split(/[,，、]/).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function isTrue(v) {
    return ["true", "yes", "1", "on", "y", "是"].indexOf(String(v == null ? "" : v).trim().toLowerCase()) !== -1;
  }
  function normalizeDate(value) {
    var m = /(\d{4})[-./年]?(\d{1,2})[-./月]?(\d{1,2})/.exec(String(value || ""));
    if (!m) return "";
    var y = m[1], mo = ("0" + m[2]).slice(-2), d = ("0" + m[3]).slice(-2);
    return y + "-" + mo + "-" + d;
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  function parsePost(file, raw) {
    var parsed = splitFrontMatter(raw);
    var data = parsed.data;
    var slug = file.name.replace(/\.md$/i, "");
    var heading = /^#\s+(.+)$/m.exec(parsed.body);
    return {
      slug: slug,
      name: file.name,
      sha: file.sha,
      raw: raw,
      title: asText(data.title) || (heading ? heading[1].trim() : "") || slug,
      date: normalizeDate(asText(data.date)) || (/^\d{4}-\d{2}-\d{2}/.exec(slug) || [""])[0],
      category: asText(data.category),
      tags: asList(data.tags),
      summary: asText(data.summary) || asText(data.description),
      pinned: isTrue(data.pinned),
      draft: isTrue(data.draft),
      body: parsed.body
    };
  }

  // 只改一个 front matter 字段，保留其余内容和格式
  function setFrontMatterField(raw, key, value) {
    var m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(raw);
    var re = new RegExp("^" + key + "\\s*:");
    if (!m) {
      return value === "" ? raw : "---\n" + key + ": " + value + "\n---\n\n" + raw;
    }
    var lines = m[1].split(/\r?\n/);
    var found = false;
    var out = [];
    lines.forEach(function (line) {
      if (re.test(line)) {
        found = true;
        if (value !== "") out.push(key + ": " + value);
      } else out.push(line);
    });
    if (!found && value !== "") out.push(key + ": " + value);
    var rest = raw.slice(m[0].length);
    return "---\n" + out.join("\n") + "\n---\n" + rest;
  }

  // 标题本身带《》时不再套一层
  function bookName(t) {
    t = String(t || "");
    return /^[《「“]/.test(t) ? t : "《" + t + "》";
  }

  function oneLine(v) {
    return String(v == null ? "" : v).replace(/\s+/g, " ").trim();
  }

  function composeMarkdown(f) {
    var lines = ["---"];
    lines.push("title: " + oneLine(f.title));
    lines.push("date: " + f.date);
    if (oneLine(f.category)) lines.push("category: " + oneLine(f.category));
    if (f.tags.length) lines.push("tags: [" + f.tags.map(function (t) { return t.replace(/[,\[\]\n]/g, "").trim(); }).filter(Boolean).join(", ") + "]");
    if (oneLine(f.summary)) lines.push("summary: " + oneLine(f.summary));
    if (f.pinned) lines.push("pinned: true");
    if (f.draft) lines.push("draft: true");
    lines.push("---", "");
    var body = String(f.body || "").replace(/\r\n/g, "\n").replace(/^\n+/, "").replace(/\s+$/, "");
    lines.push(body, "");
    return lines.join("\n");
  }

  function slugifyTitle(title) {
    return String(title || "")
      .replace(/[\\/:*?"<>|]/g, "")
      .replace(/[\s，。！？、；：“”‘’（）()《》【】\[\],.!?;:'"~`@#$%^&+=]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
  }

  function defaultSlug(date, title) {
    var t = slugifyTitle(title);
    return t ? (date || today()) + "-" + t : (date || today()) + "-" + Math.random().toString(36).slice(2, 7);
  }

  /* ---------------------------------------------------------
   * 列表
   * ------------------------------------------------------- */
  function sortPosts(posts) {
    posts.sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return (b.date || "").localeCompare(a.date || "");
    });
    return posts;
  }

  function loadPosts() {
    state.loading = true;
    setListState("正在读取文章…");
    return gh("/repos/" + OWNER + "/" + REPO + "/contents/" + POSTS_DIR + "?ref=" + BRANCH)
      .then(function (items) {
        var files = (Array.isArray(items) ? items : []).filter(function (f) {
          return f.type === "file" && /\.md$/i.test(f.name);
        });
        return mapLimit(files, 6, function (f) {
          return fetchRaw(f.name).then(function (raw) { return parsePost(f, raw); });
        });
      })
      .then(function (posts) {
        state.posts = sortPosts(posts);
        // 已经不在仓库里的文章从勾选集合里清掉
        var exist = {};
        state.posts.forEach(function (p) { exist[p.slug] = true; });
        Object.keys(state.selected).forEach(function (k) { if (!exist[k]) delete state.selected[k]; });
        state.loading = false;
        renderCategoryOptions();
        renderList();
        return state.posts;
      })
      .catch(function (err) {
        state.loading = false;
        setListState("读取失败：" + esc(friendlyErr(err)));
        throw err;
      });
  }

  function setListState(text) {
    var list = $("#post-list");
    if (list) list.innerHTML = '<li class="list-empty">' + esc(text) + "</li>";
  }

  function postItemHTML(p, cur) {
    var checked = !!state.selected[p.slug];
    return '<li class="admin-item' + (p.slug === cur ? " is-active" : "") + (checked ? " is-selected" : "") + '" data-slug="' + esc(p.slug) + '">' +
      '<input type="checkbox" class="item-check" data-check="' + esc(p.slug) + '"' + (checked ? " checked" : "") + ' title="选择这篇文章" aria-label="选择文章">' +
      '<div class="item-title"><span>' + esc(p.title) + "</span>" +
        '<button type="button" class="pin-btn' + (p.pinned ? " on" : "") + '" data-pin="' + esc(p.slug) + '" title="' +
          (p.pinned ? "取消置顶" : "置顶这篇文章") + '">' + (p.pinned ? "已置顶" : "置顶") + "</button></div>" +
      '<div class="item-meta">' +
        (p.draft ? '<span class="mini-badge draft">草稿</span>' : "") +
        (p.date ? "<span>" + esc(p.date) + "</span>" : "") +
      "</div></li>";
  }

  function renderList() {
    var list = $("#post-list");
    if (!list) return;
    var q = ($("#list-search").value || "").trim().toLowerCase();
    var searching = !!q;
    var items = state.posts.filter(function (p) {
      if (!q) return true;
      return p.title.toLowerCase().indexOf(q) !== -1 || p.slug.toLowerCase().indexOf(q) !== -1;
    });
    state.visibleSlugs = items.map(function (p) { return p.slug; });
    $("#list-count").textContent = items.length === state.posts.length
      ? "共 " + state.posts.length + " 篇"
      : items.length + " / " + state.posts.length + " 篇";
    if (!items.length) {
      list.innerHTML = '<li class="list-empty">没有匹配的文章</li>';
      updateBatchBar();
      return;
    }

    // 按分类分组，点分类名展开 / 收起
    var groups = {};
    items.forEach(function (p) {
      var c = p.category || "未分类";
      (groups[c] = groups[c] || []).push(p);
    });
    var cats = Object.keys(groups).sort(function (a, b) {
      if (groups[a].length !== groups[b].length) return groups[b].length - groups[a].length;
      return a.localeCompare(b);
    });
    var cur = state.current && state.current.mode === "edit" ? state.current.slug : "";
    var curCat = "";
    if (cur) {
      var cp = state.posts.filter(function (x) { return x.slug === cur; })[0];
      if (cp) curCat = cp.category || "未分类";
    }

    list.innerHTML = cats.map(function (c) {
      var saved = state.openCats[c];
      var open = searching || saved === true || (saved === undefined && c === curCat);
      return '<li class="cat-group' + (open ? " is-open" : "") + '" data-cat="' + esc(c) + '">' +
        '<button type="button" class="cat-toggle" data-cat="' + esc(c) + '" aria-expanded="' + (open ? "true" : "false") + '">' +
          '<span class="cat-arrow" aria-hidden="true"></span>' +
          '<span class="cat-name">' + esc(c) + "</span>" +
          '<span class="cat-num">' + groups[c].length + "</span>" +
        "</button>" +
        '<ul class="cat-items"' + (open ? "" : " hidden") + ">" +
          groups[c].map(function (p) { return postItemHTML(p, cur); }).join("") +
        "</ul></li>";
    }).join("");
    updateBatchBar();
  }

  /* ---------------------------------------------------------
   * 批量操作（置顶 / 存为草稿 / 删除）
   * ------------------------------------------------------- */
  function updateBatchBar() {
    var visible = state.visibleSlugs || [];
    var total = 0;
    var visSel = 0;
    state.posts.forEach(function (p) { if (state.selected[p.slug]) total++; });
    visible.forEach(function (slug) { if (state.selected[slug]) visSel++; });
    var countEl = $("#batch-count");
    if (countEl) countEl.textContent = "已选 " + total + " 篇";
    var all = $("#batch-all");
    if (all) {
      all.disabled = !visible.length || state.batchBusy;
      all.checked = visible.length > 0 && visSel === visible.length;
      all.indeterminate = visSel > 0 && visSel < visible.length;
    }
    var clear = $("#batch-clear");
    if (clear) clear.hidden = !total;
    ["batch-pin", "batch-draft", "batch-delete"].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) btn.disabled = !total || state.batchBusy;
    });
  }

  function selectedPosts() {
    return state.posts.filter(function (p) { return !!state.selected[p.slug]; });
  }

  function blockedByDirtyEditor(list) {
    if (!state.dirty || !state.current || state.current.mode !== "edit") return false;
    return list.some(function (p) { return p.slug === state.current.slug; });
  }

  function batchSetFlag(kind) {
    if (state.batchBusy) return;
    var list = selectedPosts();
    if (!list.length) return;
    if (blockedByDirtyEditor(list)) {
      window.alert("选中的文章里包含当前正在编辑且有未保存修改的文章，请先保存或取消勾选后再试。");
      return;
    }
    var key = kind === "pin" ? "pinned" : "draft";
    var targets = list.filter(function (p) { return !p[key]; });
    if (!targets.length) {
      window.alert(kind === "pin" ? "选中的文章都已经置顶了。" : "选中的文章都已经存为草稿了。");
      return;
    }
    var verb = kind === "pin" ? "置顶" : "存为草稿";
    var failed = [];
    state.batchBusy = true;
    updateBatchBar();
    mapLimit(targets, 3, function (p) {
      var newRaw = setFrontMatterField(p.raw, key, "true");
      return putFile(p.name, newRaw, p.sha, verb + "文章" + bookName(p.title)).then(function (res) {
        p.raw = newRaw;
        p[key] = true;
        p.sha = res.content.sha;
      }).catch(function (err) {
        failed.push({ title: p.title, err: friendlyErr(err) });
      });
    }).then(function () {
      state.selected = {};
      state.batchBusy = false;
      return loadPosts().then(function () {
        if (state.current && state.current.mode === "edit") {
          var saved = state.posts.filter(function (x) { return x.slug === state.current.slug; })[0];
          if (saved) {
            state.current.sha = saved.sha;
            if (!state.dirty) fillEditor(saved);
          }
        }
      }).catch(function () {});
    }).then(function () {
      updateBatchBar();
      if (failed.length) {
        var ok = targets.length - failed.length;
        window.alert("批量" + verb + "完成：成功 " + ok + " 篇，失败 " + failed.length + " 篇。\n" +
          failed.slice(0, 5).map(function (f) { return "《" + f.title + "》：" + f.err; }).join("\n"));
      }
    });
  }

  // 删除前连续三次确认，任何一次取消都不会删
  function confirmDeleteThree(count, titles) {
    var what = count === 1 ? "《" + titles[0] + "》" : "选中的 " + count + " 篇文章";
    if (!window.confirm("删除提醒（1/3）：确定要删除" + what + "吗？")) return false;
    if (!window.confirm("删除提醒（2/3）：删除后会从 GitHub 仓库永久移除，确定继续吗？")) return false;
    if (!window.confirm("删除提醒（3/3）：最后确认一次，删除后无法恢复，真的要删除" + what + "吗？")) return false;
    return true;
  }

  function batchDelete() {
    if (state.batchBusy) return;
    var list = selectedPosts();
    if (!list.length) return;
    if (blockedByDirtyEditor(list)) {
      window.alert("选中的文章里包含当前正在编辑且有未保存修改的文章，请先保存或取消勾选后再试。");
      return;
    }
    var titles = list.map(function (p) { return p.title || p.slug; });
    if (!confirmDeleteThree(list.length, titles)) return;
    var failed = [];
    state.batchBusy = true;
    updateBatchBar();
    mapLimit(list, 3, function (p) {
      return deleteFile(p.name, p.sha, "删除文章" + bookName(p.title)).catch(function (err) {
        failed.push({ slug: p.slug, title: p.title, err: friendlyErr(err) });
      });
    }).then(function () {
      var deleted = list.filter(function (p) { return !failed.some(function (f) { return f.slug === p.slug; }); });
      state.batchBusy = false;
      state.selected = {};
      if (state.current && state.current.mode === "edit") {
        var gone = deleted.some(function (p) { return p.slug === state.current.slug; });
        if (gone && !state.dirty) {
          state.current = null;
          closeEditor();
        }
      }
      return loadPosts().catch(function () {});
    }).then(function () {
      updateBatchBar();
      if (failed.length) {
        var ok = list.length - failed.length;
        window.alert("批量删除完成：成功 " + ok + " 篇，失败 " + failed.length + " 篇。\n" +
          failed.slice(0, 5).map(function (f) { return "《" + f.title + "》：" + f.err; }).join("\n"));
      } else if (list.length) {
        setMsg("save-msg", "已删除 " + list.length + " 篇文章", "ok");
      }
    });
  }

  function updateActiveItem() {
    var cur = state.current && state.current.mode === "edit" ? state.current.slug : "";
    $$(".admin-item").forEach(function (li) {
      li.classList.toggle("is-active", li.getAttribute("data-slug") === cur);
    });
  }

  function renderCategoryOptions() {
    var set = {};
    state.posts.forEach(function (p) { if (p.category) set[p.category] = true; });
    var dl = $("#cat-list");
    if (!dl) return;
    dl.innerHTML = Object.keys(set).map(function (c) { return '<option value="' + esc(c) + '">'; }).join("");
  }

  /* ---------------------------------------------------------
   * 编辑器
   * ------------------------------------------------------- */
  function showEditor(heading) {
    $("#empty-state").hidden = true;
    $("#editor-form").hidden = false;
    $("#editor-heading").textContent = heading || "编辑文章";
  }

  function closeEditor() {
    $("#editor-form").hidden = true;
    $("#empty-state").hidden = false;
    $("#editor-heading").textContent = "新建文章";
    setMsg("save-msg", "", "");
  }

  function fillEditor(p) {
    $("#f-title").value = p.title || "";
    $("#f-date").value = p.date || today();
    $("#f-category").value = p.category || "";
    $("#f-slug").value = p.slug || "";
    $("#f-tags").value = (p.tags || []).join(", ");
    $("#f-summary").value = p.summary || "";
    $("#f-pinned").checked = !!p.pinned;
    $("#f-draft").checked = !!p.draft;
    $("#f-content").value = String(p.body || "").replace(/^\r?\n+/, "").replace(/\s+$/, "");
    $("#delete-btn").hidden = !(state.current && state.current.mode === "edit");
    updateWordCount();
  }

  function confirmDiscard() {
    if (!state.dirty) return true;
    return window.confirm("当前修改还没保存，确定放弃吗？");
  }

  function openPost(slug) {
    var p = state.posts.filter(function (x) { return x.slug === slug; })[0];
    if (!p) return;
    if (!confirmDiscard()) return;
    state.current = { mode: "edit", slug: slug, sha: p.sha };
    state.openCats[p.category || "未分类"] = true;
    saveOpenCats();
    fillEditor(p);
    showEditor("编辑文章");
    state.dirty = false;
    setMsg("save-msg", "", "");
    updateActiveItem();
  }

  function newPost() {
    if (!confirmDiscard()) return;
    state.current = { mode: "new", slug: "", sha: null };
    fillEditor({ title: "", date: today(), category: "", slug: "", tags: [], summary: "", pinned: false, draft: false, body: "" });
    $("#f-slug").placeholder = "留空自动生成";
    showEditor("新建文章");
    state.dirty = false;
    setMsg("save-msg", "", "");
    updateActiveItem();
    $("#f-title").focus();
  }

  function setMsg(id, text, cls) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text || "";
    el.className = "msg" + (cls ? " " + cls : "");
  }

  function setBusy(busy) {
    var btn = $("#save-btn");
    var del = $("#delete-btn");
    if (btn) { btn.disabled = busy; btn.textContent = busy ? "保存中…" : "保存"; }
    if (del) del.disabled = busy;
  }

  function updateWordCount() {
    var el = $("#word-count");
    if (!el) return;
    var text = ($("#f-content") && $("#f-content").value) || "";
    var chars = text.replace(/\s/g, "").length;
    el.textContent = "约 " + chars + " 字";
  }

  function collectForm() {
    return {
      title: $("#f-title").value.trim(),
      date: $("#f-date").value,
      category: $("#f-category").value.trim(),
      slugInput: $("#f-slug").value.trim(),
      tags: asList($("#f-tags").value),
      summary: $("#f-summary").value.trim(),
      pinned: $("#f-pinned").checked,
      draft: $("#f-draft").checked,
      body: $("#f-content").value
    };
  }

  function cleanSlug(slug) {
    return String(slug || "").replace(/[\\/:*?"<>|\s]+/g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "");
  }

  function savePost(e) {
    if (e) e.preventDefault();
    if (!state.current || state.saving) return;

    var f = collectForm();
    if (!f.title) { setMsg("save-msg", "请填写标题", "err"); $("#f-title").focus(); return; }
    if (!f.date) { setMsg("save-msg", "请选择日期", "err"); $("#f-date").focus(); return; }

    var slug = cleanSlug(f.slugInput);
    if (!slug) slug = state.current.mode === "edit" ? state.current.slug : defaultSlug(f.date, f.title);
    if (!slug) slug = defaultSlug(f.date, f.title);

    var name = slug + ".md";
    var md = composeMarkdown(f);
    var wasNew = state.current.mode === "new";
    var oldSlug = state.current.mode === "edit" ? state.current.slug : "";
    var oldSha = state.current.sha;
    var renamed = !wasNew && oldSlug !== slug;

    state.saving = true;
    setBusy(true);
    setMsg("save-msg", "正在保存到 GitHub…", "");

    var p;
    if (wasNew) {
      p = putFile(name, md, null, "发布文章" + bookName(f.title));
    } else if (!renamed) {
      p = putFile(name, md, oldSha, "更新文章" + bookName(f.title));
    } else {
      p = putFile(name, md, null, "重命名文章" + bookName(f.title)).then(function (res) {
        return deleteFile(oldSlug + ".md", oldSha, "重命名文章" + bookName(f.title)).then(function () { return res; });
      });
    }

    p.then(function (res) {
      state.current = { mode: "edit", slug: slug, sha: res.content.sha };
      state.dirty = false;
      setMsg("save-msg", f.draft ? "已保存为草稿（前台不显示）" : "已保存，约 30 秒后前台生效", "ok");
      return loadPosts().then(function () {
        var saved = state.posts.filter(function (x) { return x.slug === slug; })[0];
        if (saved) {
          state.current = { mode: "edit", slug: slug, sha: saved.sha };
          state.openCats[saved.category || "未分类"] = true;
          saveOpenCats();
          fillEditor(saved);
          showEditor("编辑文章");
          state.dirty = false;
          renderList();
        }
        updateActiveItem();
      }).catch(function () {});
    }).catch(function (err) {
      setMsg("save-msg", "保存失败：" + friendlyErr(err), "err");
    }).then(function () {
      state.saving = false;
      setBusy(false);
    });
  }

  function deletePost() {
    if (!state.current || state.current.mode !== "edit") return;
    var title = $("#f-title").value.trim() || state.current.slug;
    if (!confirmDeleteThree(1, [title])) return;
    var slug = state.current.slug;
    delete state.selected[slug];
    var sha = state.current.sha;
    state.saving = true;
    setBusy(true);
    setMsg("save-msg", "正在删除…", "");
    deleteFile(slug + ".md", sha, "删除文章" + bookName(title)).then(function () {
      state.current = null;
      state.dirty = false;
      closeEditor();
      return loadPosts().catch(function () {});
    }).catch(function (err) {
      setMsg("save-msg", "删除失败：" + friendlyErr(err), "err");
    }).then(function () {
      state.saving = false;
      setBusy(false);
    });
  }

  function togglePin(slug) {
    var p = state.posts.filter(function (x) { return x.slug === slug; })[0];
    if (!p) return;
    var isCurrent = state.current && state.current.mode === "edit" && state.current.slug === slug;
    if (isCurrent && state.dirty) {
      // 当前文章有未保存修改：只改勾选，保存时一起生效
      $("#f-pinned").checked = !p.pinned;
      state.dirty = true;
      return;
    }
    var next = !p.pinned;
    var newRaw = setFrontMatterField(p.raw, "pinned", next ? "true" : "");
    putFile(p.name, newRaw, p.sha, (next ? "置顶" : "取消置顶") + "文章" + bookName(p.title)).then(function (res) {
      p.raw = newRaw;
      p.pinned = next;
      p.sha = res.content.sha;
      sortPosts(state.posts);
      renderList();
      if (isCurrent) {
        $("#f-pinned").checked = next;
        state.current.sha = p.sha;
      }
    }).catch(function (err) {
      window.alert((next ? "置顶" : "取消置顶") + "失败：" + friendlyErr(err));
    });
  }

  function handleUpload(file) {
    if (!file) return;
    if (!/\.(md|markdown|txt)$/i.test(file.name)) {
      setMsg("save-msg", "请选择 .md 文件", "err");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || "").replace(/^\ufeff/, "");
      var parsed = splitFrontMatter(text);
      var data = parsed.data;
      var body = parsed.body.replace(/^\r?\n+/, "");
      var heading = /^#\s+(.+)$/m.exec(body);
      var title = asText(data.title) || (heading ? heading[1].trim() : "") || file.name.replace(/\.(md|markdown|txt)$/i, "");

      if (!state.current) {
        state.current = { mode: "new", slug: "", sha: null };
        showEditor("新建文章");
      }
      if (!confirmDiscard() && state.dirty) return; // 不覆盖未保存内容
      $("#f-title").value = title;
      var d = normalizeDate(asText(data.date));
      $("#f-date").value = d || $("#f-date").value || today();
      $("#f-category").value = asText(data.category);
      $("#f-tags").value = asList(data.tags).join(", ");
      $("#f-summary").value = asText(data.summary) || asText(data.description);
      $("#f-pinned").checked = isTrue(data.pinned);
      $("#f-draft").checked = isTrue(data.draft);
      $("#f-content").value = body.trim();
      if (state.current.mode === "new") {
        $("#f-slug").value = defaultSlug($("#f-date").value, title);
      }
      state.dirty = true;
      setMsg("save-msg", "已载入 " + file.name + "，检查无误后点保存", "ok");
      updateWordCount();
    };
    reader.readAsText(file, "utf-8");
  }

  /* ---------------------------------------------------------
   * 分类与标签管理
   * ------------------------------------------------------- */
  function setTaxMsg(text, cls) {
    var el = $("#tax-msg");
    if (!el) return;
    el.textContent = text || "";
    el.className = "msg" + (cls ? " " + cls : "");
  }

  function renderTaxonomy() {
    var cats = {}, tags = {};
    state.posts.forEach(function (p) {
      var c = p.category || "未分类";
      cats[c] = (cats[c] || 0) + 1;
      (p.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; });
    });
    function rows(obj, kind) {
      var keys = Object.keys(obj).sort(function (a, b) { return obj[b] - obj[a] || a.localeCompare(b); });
      if (!keys.length) return '<li class="list-empty">暂无</li>';
      return keys.map(function (k) {
        return '<li class="tax-row">' +
          '<span class="tax-name">' + (kind === "tag" ? "#" : "") + esc(k) + "</span>" +
          '<span class="tax-count">' + obj[k] + "</span>" +
          '<button type="button" class="tax-btn" data-kind="' + kind + '" data-act="rename" data-name="' + esc(k) + '">重命名</button>' +
          '<button type="button" class="tax-btn danger" data-kind="' + kind + '" data-act="del" data-name="' + esc(k) + '">删除</button>' +
        "</li>";
      }).join("");
    }
    var catEl = $("#cat-manage-list");
    var tagEl = $("#tag-manage-list");
    if (catEl) catEl.innerHTML = rows(cats, "cat");
    if (tagEl) tagEl.innerHTML = rows(tags, "tag");
  }

  function updatePostsSequentially(posts, makeRaw, label) {
    var i = 0;
    function step() {
      if (i >= posts.length) return Promise.resolve();
      var p = posts[i];
      i++;
      var newRaw = makeRaw(p);
      if (newRaw === p.raw) return step();
      setTaxMsg(label + " " + i + " / " + posts.length + "…", "");
      return putFile(p.name, newRaw, p.sha, label + "：" + p.title).then(function (res) {
        p.sha = res.content.sha;
        p.raw = newRaw;
        return step();
      });
    }
    return step();
  }

  function handleTaxAction(kind, act, name) {
    if (state.saving) return;
    var isCat = kind === "cat";
    var label = isCat ? "分类" : "标签";
    var affected = state.posts.filter(function (p) {
      return isCat ? (p.category || "未分类") === name : (p.tags || []).indexOf(name) !== -1;
    });
    if (!affected.length) return;

    function apply(makeRaw) {
      state.saving = true;
      setTaxMsg("正在处理…", "");
      updatePostsSequentially(affected, makeRaw, act === "rename" ? "更新" + label : "移除" + label)
        .then(function () { return loadPosts().catch(function () {}); })
        .then(function () {
          renderTaxonomy();
          setTaxMsg("已更新 " + affected.length + " 篇文章", "ok");
        })
        .catch(function (err) {
          setTaxMsg("操作失败：" + friendlyErr(err), "err");
        })
        .then(function () { state.saving = false; });
    }

    if (act === "rename") {
      var next = window.prompt("把" + label + "「" + name + "」改成：", name);
      if (next === null) return;
      next = next.trim();
      if (!next || next === name) return;
      if (isCat) {
        apply(function (p) { return setFrontMatterField(p.raw, "category", next); });
      } else {
        apply(function (p) {
          var out = [];
          (p.tags || []).forEach(function (t) {
            var v = t === name ? next : t;
            if (out.indexOf(v) === -1) out.push(v);
          });
          return setFrontMatterField(p.raw, "tags", "[" + out.join(", ") + "]");
        });
      }
    } else {
      if (!window.confirm(isCat
        ? "确定删除分类「" + name + "」吗？这些文章会变成「未分类」。"
        : "确定从所有文章里删除标签 #" + name + " 吗？")) return;
      if (isCat) {
        apply(function (p) { return setFrontMatterField(p.raw, "category", ""); });
      } else {
        apply(function (p) {
          var out = (p.tags || []).filter(function (t) { return t !== name; });
          return setFrontMatterField(p.raw, "tags", out.length ? "[" + out.join(", ") + "]" : "");
        });
      }
    }
  }

  /* ---------------------------------------------------------
   * 资料与站点（config.js）
   * ------------------------------------------------------- */
  function setSiteMsg(text, cls) {
    var el = $("#site-msg");
    if (!el) return;
    el.textContent = text || "";
    el.className = "msg" + (cls ? " " + cls : "");
  }

  function parseConfigText(text) {
    var m = /window\.SITE\s*=\s*(\{[\s\S]*\})\s*;?\s*$/.exec(text);
    if (!m) throw new Error("config.js 格式无法识别");
    return new Function("return (" + m[1] + ")")();
  }

  function clone(v) { return JSON.parse(JSON.stringify(v || {})); }

  function loadSiteConfig() {
    if (state.cfgLoaded) { renderSiteForm(); return Promise.resolve(); }
    if (state.cfgLoading) return state.cfgLoading;
    $("#site-loading").hidden = false;
    $("#site-loading").textContent = "正在读取站点配置…";
    $("#site-form").hidden = true;
    state.cfgLoading = gh("/repos/" + OWNER + "/" + REPO + "/contents/config.js?ref=" + BRANCH).then(function (res) {
      var text = unb64(res.content);
      var cfg = parseConfigText(text);
      state.cfg = cfg;
      state.cfgSha = res.sha;
      state.cfgLoaded = true;
      state.social = clone(cfg.social || []);
      state.sites = clone(cfg.sites || []);
      state.siteDirty = false;
      renderSiteForm();
    }).catch(function (err) {
      $("#site-loading").hidden = false;
      $("#site-loading").textContent = "读取配置失败：" + friendlyErr(err);
    }).then(function () { state.cfgLoading = null; });
    return state.cfgLoading;
  }

  function renderSiteForm() {
    var cfg = state.cfg;
    if (!cfg) return;
    $("#site-loading").hidden = true;
    $("#site-form").hidden = false;
    $("#s-title").value = cfg.title || "";
    $("#s-name").value = cfg.name || "";
    $("#s-bio").value = cfg.bio || "";
    $("#s-description").value = cfg.description || "";
    $("#s-footer").value = cfg.footer || "";
    $("#s-avatar").value = cfg.avatar || "";
    $("#s-avatar-preview").src = cfg.avatar || "assets/avatar.jpg";
    renderSocialRows();
    renderSiteRows();
  }

  function iconOptions(list, current) {
    var opts = list.slice();
    if (current && !opts.some(function (o) { return o[0] === current; })) opts.push([current, current]);
    return opts.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (o[0] === current ? " selected" : "") + ">" + esc(o[1]) + "</option>";
    }).join("");
  }

  function customIconRow(s) {
    var url = String(s.iconUrl || "").trim();
    return '<div class="row-fields icon-row">' +
      '<input class="row-icon-url" value="' + esc(url) + '" placeholder="自定义图标图片地址（可选，留空用上面的内置图标）">' +
      '<img class="icon-preview" src="' + esc(url) + '" alt=""' + (url ? "" : " hidden") + ">" +
      '<label class="upload-btn icon-upload"><input type="file" class="row-icon-file" accept="image/*" hidden><span>上传图标</span></label>' +
    "</div>";
  }

  function renderSocialRows() {
    var box = $("#social-rows");
    if (!box) return;
    if (!state.social.length) {
      box.innerHTML = '<div class="rows-empty">还没有社交链接，点右上角「+ 添加」</div>';
      return;
    }
    box.innerHTML = state.social.map(function (s, i) {
      var isQr = s.type === "qr";
      return '<div class="row-item" data-idx="' + i + '">' +
        '<div class="row-top">' +
          '<input class="row-name" value="' + esc(s.name || "") + '" placeholder="名称（悬停提示 / 弹窗标题）">' +
          '<select class="row-icon" aria-label="图标">' + iconOptions(SOCIAL_ICONS, s.icon || "link") + "</select>" +
          '<button type="button" class="icon-btn" data-act="up" title="上移">↑</button>' +
          '<button type="button" class="icon-btn" data-act="down" title="下移">↓</button>' +
          '<button type="button" class="icon-btn danger" data-act="del" title="删除">×</button>' +
        "</div>" +
        '<div class="row-fields">' +
          '<select class="row-type" aria-label="类型"><option value="link"' + (!isQr ? " selected" : "") + '>普通链接</option><option value="qr"' + (isQr ? " selected" : "") + ">二维码</option></select>" +
          (isQr
            ? '<input class="row-url" value="' + esc(s.qr || "") + '" placeholder="二维码图片路径，如 assets/wx-qr.png">' +
              '<input class="row-note" value="' + esc(s.note || "") + '" placeholder="二维码说明（可选）">' +
              '<label class="upload-btn qr-upload"><input type="file" class="row-qr-file" accept="image/*" hidden><span>上传图片</span></label>'
            : '<input class="row-url" value="' + esc(s.url || "") + '" placeholder="https://... 或 mailto:...">') +
        "</div>" +
        customIconRow(s) +
      "</div>";
    }).join("");
  }

  function renderSiteRows() {
    var box = $("#site-rows");
    if (!box) return;
    if (!state.sites.length) {
      box.innerHTML = '<div class="rows-empty">还没有站点，点右上角「+ 添加」</div>';
      return;
    }
    box.innerHTML = state.sites.map(function (s, i) {
      return '<div class="row-item" data-idx="' + i + '">' +
        '<div class="row-top">' +
          '<input class="row-name" value="' + esc(s.name || "") + '" placeholder="站点名称">' +
          '<select class="row-icon" aria-label="图标">' + iconOptions(SITE_ICONS, s.icon || "link") + "</select>" +
          '<button type="button" class="icon-btn" data-act="up" title="上移">↑</button>' +
          '<button type="button" class="icon-btn" data-act="down" title="下移">↓</button>' +
          '<button type="button" class="icon-btn danger" data-act="del" title="删除">×</button>' +
        "</div>" +
        '<div class="row-fields">' +
          '<input class="row-url" value="' + esc(s.url || "") + '" placeholder="https://...">' +
        "</div>" +
        customIconRow(s) +
      "</div>";
    }).join("");
  }

  function syncIconUrl(item, s) {
    var input = $(".row-icon-url", item);
    if (!input) return;
    s.iconUrl = input.value.trim();
    var prev = $(".icon-preview", item);
    if (prev) {
      if (s.iconUrl) { prev.src = s.iconUrl; prev.hidden = false; }
      else { prev.removeAttribute("src"); prev.hidden = true; }
    }
  }

  function syncSocialRow(item) {
    var idx = parseInt(item.getAttribute("data-idx"), 10);
    var s = state.social[idx];
    if (!s) return;
    s.name = $(".row-name", item).value;
    s.icon = $(".row-icon", item).value;
    syncIconUrl(item, s);
    var url = $(".row-url", item).value;
    if (s.type === "qr") {
      s.qr = url;
      var noteEl = $(".row-note", item);
      if (noteEl) s.note = noteEl.value;
    } else {
      s.url = url;
    }
    state.siteDirty = true;
  }

  function syncSiteRow(item) {
    var idx = parseInt(item.getAttribute("data-idx"), 10);
    var s = state.sites[idx];
    if (!s) return;
    s.name = $(".row-name", item).value;
    s.icon = $(".row-icon", item).value;
    syncIconUrl(item, s);
    s.url = $(".row-url", item).value;
    state.siteDirty = true;
  }

  function moveRow(arr, idx, act) {
    var to = act === "up" ? idx - 1 : idx + 1;
    if (to < 0 || to >= arr.length) return false;
    var t = arr[idx];
    arr[idx] = arr[to];
    arr[to] = t;
    return true;
  }

  function uploadImageFile(file, prefix) {
    if (!file) return Promise.reject(new Error("没有选择图片"));
    if (!/^image\//.test(file.type)) return Promise.reject(new Error("请选择图片文件"));
    var ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
    return fileToB64(file).then(function (data) {
      var path = "assets/" + prefix + "-" + Date.now() + "." + ext;
      return putPath(path, data, null, "chore: 上传图片 " + path).then(function () { return path; });
    });
  }

  function saveConfig() {
    if (!state.cfg || state.savingSite) return;
    var badSocial = -1;
    state.social.forEach(function (s, i) {
      if (badSocial === -1) {
        var ok = (s.name || "").trim() && ((s.type === "qr" ? s.qr : s.url) || "").trim();
        if (!ok) badSocial = i;
      }
    });
    if (badSocial !== -1) { setSiteMsg("社交链接第 " + (badSocial + 1) + " 行还没填完整", "err"); return; }
    var badSite = -1;
    state.sites.forEach(function (s, i) {
      if (badSite === -1 && (!(s.name || "").trim() || !(s.url || "").trim())) badSite = i;
    });
    if (badSite !== -1) { setSiteMsg("「我的站点」第 " + (badSite + 1) + " 行还没填完整", "err"); return; }

    var cfg = clone(state.cfg);
    cfg.title = $("#s-title").value.trim();
    cfg.name = $("#s-name").value.trim();
    cfg.avatar = $("#s-avatar").value.trim();
    cfg.bio = $("#s-bio").value.trim();
    cfg.description = $("#s-description").value.trim();
    cfg.footer = $("#s-footer").value.trim();
    cfg.social = state.social.map(function (s) {
      var iconUrl = (s.iconUrl || "").trim();
      if (s.type === "qr") {
        var qrOut = { name: s.name.trim(), icon: s.icon || "wechat", type: "qr", qr: (s.qr || "").trim(), note: (s.note || "").trim() };
        if (iconUrl) qrOut.iconUrl = iconUrl;
        return qrOut;
      }
      var out = { name: s.name.trim(), icon: s.icon || "link", url: (s.url || "").trim() };
      if (iconUrl) out.iconUrl = iconUrl;
      return out;
    });
    cfg.sites = state.sites.map(function (s) {
      var out = { name: s.name.trim(), icon: s.icon || "link", url: (s.url || "").trim() };
      var iconUrl = (s.iconUrl || "").trim();
      if (iconUrl) out.iconUrl = iconUrl;
      return out;
    });

    var text = "/* ===========================================================\n" +
      " * 站点配置 —— 由博客后台生成\n" +
      " * =========================================================== */\n\n" +
      "window.SITE = " + JSON.stringify(cfg, null, 2) + ";\n";

    state.savingSite = true;
    setSiteSaveBusy(true);
    setSiteMsg("正在保存到 GitHub…", "");
    putPath("config.js", b64(text), state.cfgSha, "chore: 后台更新站点配置").then(function (res) {
      state.cfgSha = res.content.sha;
      state.cfg = cfg;
      state.siteDirty = false;
      setSiteMsg("已保存，约 30 秒后站点生效", "ok");
    }).catch(function (err) {
      setSiteMsg("保存失败：" + friendlyErr(err), "err");
    }).then(function () {
      state.savingSite = false;
      setSiteSaveBusy(false);
    });
  }

  function setSiteSaveBusy(busy) {
    var btn = $("#site-save-btn");
    if (!btn) return;
    btn.disabled = busy;
    btn.textContent = busy ? "保存中…" : "保存修改";
  }

  function switchTab(name) {
    if (state.tab === "site" && name !== "site" && state.siteDirty) {
      if (!window.confirm("站点修改还没保存，确定离开吗？")) return;
      // 确认放弃：回到上次保存的配置
      if (state.cfg) {
        state.social = clone(state.cfg.social || []);
        state.sites = clone(state.cfg.sites || []);
      }
      state.siteDirty = false;
    }
    state.tab = name;
    $$(".tab-btn").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-tab") === name);
    });
    $$(".tab-pane").forEach(function (p) {
      p.hidden = p.id !== "pane-" + name;
    });
    if (name === "taxonomy") renderTaxonomy();
    if (name === "site") loadSiteConfig();
  }

  /* ---------------------------------------------------------
   * 视图切换 / 事件
   * ------------------------------------------------------- */
  function showLogin(msg) {
    $("#app-view").hidden = true;
    $("#login-view").hidden = false;
    $("#logout-btn").hidden = true;
    if (msg) setMsg("login-msg", msg, "err");
    var input = $("#token-input");
    if (input) input.focus();
  }

  function showApp() {
    $("#login-view").hidden = true;
    $("#app-view").hidden = false;
    $("#logout-btn").hidden = false;
  }

  function bindEvents() {
    $("#login-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var token = $("#token-input").value.trim();
      if (!token) { setMsg("login-msg", "请先粘贴 GitHub 令牌", "err"); return; }
      state.token = token;
      var btn = $("#login-btn");
      btn.disabled = true;
      btn.textContent = "验证中…";
      setMsg("login-msg", "", "");
      verifyToken().then(function () {
        storeToken(token, $("#remember-token").checked);
        showApp();
        setMsg("login-msg", "", "");
        return loadPosts().then(function () {
          if (state.tab === "site") loadSiteConfig();
          else if (state.tab === "taxonomy") renderTaxonomy();
        });
      }).catch(function (err) {
        state.token = "";
        setMsg("login-msg", "登录失败：" + friendlyErr(err), "err");
      }).then(function () {
        btn.disabled = false;
        btn.textContent = "登录后台";
      });
    });

    $("#logout-btn").addEventListener("click", function () {
      if (!confirmDiscard()) return;
      if (state.siteDirty && !window.confirm("站点修改还没保存，确定退出吗？")) return;
      clearStoredToken();
      state.token = "";
      state.posts = [];
      state.current = null;
      state.dirty = false;
      state.cfg = null;
      state.cfgSha = "";
      state.cfgLoaded = false;
      state.siteDirty = false;
      state.social = [];
      state.sites = [];
      closeEditor();
      showLogin();
      setMsg("login-msg", "", "");
    });

    $("#new-btn").addEventListener("click", newPost);
    $("#refresh-btn").addEventListener("click", function () {
      if (!confirmDiscard()) return;
      loadPosts().catch(function (err) { setListState("读取失败：" + esc(friendlyErr(err))); });
    });
    $("#list-search").addEventListener("input", renderList);

    $("#post-list").addEventListener("click", function (e) {
      var check = e.target.closest && e.target.closest(".item-check");
      if (check) {
        e.stopPropagation();
        var slug = check.getAttribute("data-check");
        if (check.checked) state.selected[slug] = true; else delete state.selected[slug];
        var li = check.closest(".admin-item");
        if (li) li.classList.toggle("is-selected", check.checked);
        updateBatchBar();
        return;
      }
      var toggle = e.target.closest && e.target.closest(".cat-toggle");
      if (toggle) {
        // 搜索时强制展开，不记录折叠状态
        if (($("#list-search").value || "").trim()) return;
        var c = toggle.getAttribute("data-cat");
        var saved = state.openCats[c];
        var curEl = toggle.closest(".cat-group");
        var currentlyOpen = curEl && curEl.classList.contains("is-open");
        state.openCats[c] = !currentlyOpen;
        saveOpenCats();
        renderList();
        return;
      }
      var pinBtn = e.target.closest && e.target.closest(".pin-btn");
      if (pinBtn) {
        e.stopPropagation();
        togglePin(pinBtn.getAttribute("data-pin"));
        return;
      }
      var item = e.target.closest && e.target.closest(".admin-item");
      if (item) openPost(item.getAttribute("data-slug"));
    });

    $("#batch-all").addEventListener("change", function () {
      var on = this.checked;
      (state.visibleSlugs || []).forEach(function (slug) {
        if (on) state.selected[slug] = true; else delete state.selected[slug];
      });
      renderList();
    });
    $("#batch-clear").addEventListener("click", function () {
      state.selected = {};
      renderList();
    });
    $("#batch-pin").addEventListener("click", function () { batchSetFlag("pin"); });
    $("#batch-draft").addEventListener("click", function () { batchSetFlag("draft"); });
    $("#batch-delete").addEventListener("click", batchDelete);

    $("#editor-form").addEventListener("submit", savePost);
    $("#delete-btn").addEventListener("click", deletePost);
    $("#file-input").addEventListener("change", function () {
      handleUpload(this.files && this.files[0]);
      this.value = "";
    });

    // 任意输入标记为未保存
    $("#editor-form").addEventListener("input", function (e) {
      state.dirty = true;
      if (e.target && e.target.id === "f-content") updateWordCount();
      if (e.target && e.target.id === "f-title" && state.current && state.current.mode === "new") {
        // 新建时标题变化不强制改 slug，只在为空时给个建议
        var slugEl = $("#f-slug");
        if (!slugEl.dataset.touched && !slugEl.value) {
          slugEl.placeholder = defaultSlug($("#f-date").value, e.target.value.trim());
        }
      }
      if (e.target && e.target.id === "f-slug") e.target.dataset.touched = "1";
    });

    // 标签页切换
    $("#admin-tabs").addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".tab-btn");
      if (b) switchTab(b.getAttribute("data-tab"));
    });

    // 分类 / 标签操作
    $("#pane-taxonomy").addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".tax-btn");
      if (!b) return;
      handleTaxAction(b.getAttribute("data-kind"), b.getAttribute("data-act"), b.getAttribute("data-name"));
    });

    // 资料与站点
    ["s-title", "s-name", "s-bio", "s-description", "s-footer", "s-avatar"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function () {
        state.siteDirty = true;
        if (id === "s-avatar") $("#s-avatar-preview").src = el.value;
      });
    });
    $("#s-avatar-file").addEventListener("change", function () {
      var file = this.files && this.files[0];
      this.value = "";
      if (!file) return;
      setSiteMsg("正在上传头像…", "");
      uploadImageFile(file, "avatar").then(function (path) {
        $("#s-avatar").value = path;
        $("#s-avatar-preview").src = path + "?t=" + Date.now();
        state.siteDirty = true;
        setSiteMsg("头像已上传，别忘了点保存修改", "ok");
      }).catch(function (err) {
        setSiteMsg("上传失败：" + friendlyErr(err), "err");
      });
    });
    $("#add-social").addEventListener("click", function () {
      state.social.push({ name: "", icon: "link", url: "" });
      state.siteDirty = true;
      renderSocialRows();
      var rows = $$(".row-item", $("#social-rows"));
      if (rows.length) { var inp = $(".row-name", rows[rows.length - 1]); if (inp) inp.focus(); }
    });
    $("#add-site").addEventListener("click", function () {
      state.sites.push({ name: "", icon: "link", url: "" });
      state.siteDirty = true;
      renderSiteRows();
      var rows = $$(".row-item", $("#site-rows"));
      if (rows.length) { var inp = $(".row-name", rows[rows.length - 1]); if (inp) inp.focus(); }
    });
    $("#site-save-btn").addEventListener("click", saveConfig);

    $("#social-rows").addEventListener("input", function (e) {
      var item = e.target.closest && e.target.closest(".row-item");
      if (item) syncSocialRow(item);
    });
    $("#social-rows").addEventListener("change", function (e) {
      var item = e.target.closest && e.target.closest(".row-item");
      if (!item) return;
      if (e.target.classList.contains("row-type")) {
        var idx = parseInt(item.getAttribute("data-idx"), 10);
        var s = state.social[idx];
        if (!s) return;
        syncSocialRow(item);
        if (e.target.value === "qr") {
          s.type = "qr";
          s.qr = s.qr || "assets/wx-qr.png";
          s.note = s.note || "";
          delete s.url;
        } else {
          delete s.type; delete s.qr; delete s.note;
          s.url = s.url || "";
          if (s.icon === "wechat") s.icon = "link";
        }
        state.siteDirty = true;
        renderSocialRows();
        return;
      }
      if (e.target.classList.contains("row-icon-file")) {
        var iconFile = e.target.files && e.target.files[0];
        e.target.value = "";
        if (!iconFile) return;
        syncSocialRow(item);
        var iconIdx = parseInt(item.getAttribute("data-idx"), 10);
        setSiteMsg("正在上传图标…", "");
        uploadImageFile(iconFile, "icon").then(function (path) {
          var s3 = state.social[iconIdx];
          if (s3) { s3.iconUrl = path; state.siteDirty = true; renderSocialRows(); }
          setSiteMsg("图标已上传，别忘了点保存修改", "ok");
        }).catch(function (err) {
          setSiteMsg("上传失败：" + friendlyErr(err), "err");
        });
        return;
      }
      if (e.target.classList.contains("row-qr-file")) {
        var file = e.target.files && e.target.files[0];
        e.target.value = "";
        if (!file) return;
        var idx2 = parseInt(item.getAttribute("data-idx"), 10);
        setSiteMsg("正在上传二维码图片…", "");
        uploadImageFile(file, "wx-qr").then(function (path) {
          var s2 = state.social[idx2];
          if (s2) { s2.qr = path; state.siteDirty = true; renderSocialRows(); }
          setSiteMsg("二维码图片已上传，别忘了点保存修改", "ok");
        }).catch(function (err) {
          setSiteMsg("上传失败：" + friendlyErr(err), "err");
        });
        return;
      }
      syncSocialRow(item);
    });
    $("#social-rows").addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest(".icon-btn");
      if (!btn) return;
      var item = btn.closest(".row-item");
      var idx = parseInt(item.getAttribute("data-idx"), 10);
      var act = btn.getAttribute("data-act");
      if (act === "del") state.social.splice(idx, 1);
      else if (!moveRow(state.social, idx, act)) return;
      state.siteDirty = true;
      renderSocialRows();
    });

    $("#site-rows").addEventListener("input", function (e) {
      var item = e.target.closest && e.target.closest(".row-item");
      if (item) syncSiteRow(item);
    });
    $("#site-rows").addEventListener("change", function (e) {
      var item = e.target.closest && e.target.closest(".row-item");
      if (!item) return;
      if (e.target.classList.contains("row-icon-file")) {
        var iconFile = e.target.files && e.target.files[0];
        e.target.value = "";
        if (!iconFile) return;
        syncSiteRow(item);
        var iconIdx = parseInt(item.getAttribute("data-idx"), 10);
        setSiteMsg("正在上传图标…", "");
        uploadImageFile(iconFile, "icon").then(function (path) {
          var s = state.sites[iconIdx];
          if (s) { s.iconUrl = path; state.siteDirty = true; renderSiteRows(); }
          setSiteMsg("图标已上传，别忘了点保存修改", "ok");
        }).catch(function (err) {
          setSiteMsg("上传失败：" + friendlyErr(err), "err");
        });
        return;
      }
      syncSiteRow(item);
    });
    $("#site-rows").addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest(".icon-btn");
      if (!btn) return;
      var item = btn.closest(".row-item");
      var idx = parseInt(item.getAttribute("data-idx"), 10);
      var act = btn.getAttribute("data-act");
      if (act === "del") state.sites.splice(idx, 1);
      else if (!moveRow(state.sites, idx, act)) return;
      state.siteDirty = true;
      renderSiteRows();
    });

    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        if (!$("#editor-form").hidden) {
          e.preventDefault();
          savePost();
        } else if (!$("#pane-site").hidden && state.cfgLoaded) {
          e.preventDefault();
          saveConfig();
        }
      }
    });

    window.addEventListener("beforeunload", function (e) {
      if (state.dirty || state.siteDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
  }

  function boot() {
    state.openCats = loadOpenCats();
    bindEvents();
    var token = getStoredToken();
    if (!token) { showLogin(); return; }
    state.token = token;
    verifyToken().then(function () {
      showApp();
      return loadPosts().then(function () {
        if (state.tab === "site") loadSiteConfig();
        else if (state.tab === "taxonomy") renderTaxonomy();
      });
    }).catch(function (err) {
      clearStoredToken();
      state.token = "";
      showLogin(err && err.status === 401 ? "之前的令牌已失效，请重新登录。" : friendlyErr(err));
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
