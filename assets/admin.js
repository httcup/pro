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
    loading: false
  };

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

  function putFile(name, content, sha, message) {
    var body = { message: message, content: b64(content), branch: BRANCH };
    if (sha) body.sha = sha;
    return gh(pathOf(name), { method: "PUT", body: body });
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

  function renderList() {
    var list = $("#post-list");
    if (!list) return;
    var q = ($("#list-search").value || "").trim().toLowerCase();
    var items = state.posts.filter(function (p) {
      if (!q) return true;
      return p.title.toLowerCase().indexOf(q) !== -1 || p.slug.toLowerCase().indexOf(q) !== -1;
    });
    $("#list-count").textContent = items.length === state.posts.length
      ? "共 " + state.posts.length + " 篇"
      : items.length + " / " + state.posts.length + " 篇";
    if (!items.length) {
      list.innerHTML = '<li class="list-empty">没有匹配的文章</li>';
      return;
    }
    var cur = state.current && state.current.mode === "edit" ? state.current.slug : "";
    list.innerHTML = items.map(function (p) {
      return '<li class="admin-item' + (p.slug === cur ? " is-active" : "") + '" data-slug="' + esc(p.slug) + '">' +
        '<div class="item-title"><span>' + esc(p.title) + "</span>" +
          '<button type="button" class="pin-btn' + (p.pinned ? " on" : "") + '" data-pin="' + esc(p.slug) + '" title="' +
            (p.pinned ? "取消置顶" : "置顶这篇文章") + '">' + (p.pinned ? "已置顶" : "置顶") + "</button></div>" +
        '<div class="item-meta">' +
          (p.draft ? '<span class="mini-badge draft">草稿</span>' : "") +
          (p.date ? "<span>" + esc(p.date) + "</span>" : "") +
          (p.category ? "<span>· " + esc(p.category) + "</span>" : "") +
        "</div></li>";
    }).join("");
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
          fillEditor(saved);
          showEditor("编辑文章");
          state.dirty = false;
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
    if (!window.confirm("确定删除" + bookName(title) + "吗？删除后无法恢复。")) return;
    var slug = state.current.slug;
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
        return loadPosts();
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
      clearStoredToken();
      state.token = "";
      state.posts = [];
      state.current = null;
      state.dirty = false;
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
      var pinBtn = e.target.closest && e.target.closest(".pin-btn");
      if (pinBtn) {
        e.stopPropagation();
        togglePin(pinBtn.getAttribute("data-pin"));
        return;
      }
      var item = e.target.closest && e.target.closest(".admin-item");
      if (item) openPost(item.getAttribute("data-slug"));
    });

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

    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        if (!$("#editor-form").hidden) {
          e.preventDefault();
          savePost();
        }
      }
    });

    window.addEventListener("beforeunload", function (e) {
      if (state.dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
  }

  function boot() {
    bindEvents();
    var token = getStoredToken();
    if (!token) { showLogin(); return; }
    state.token = token;
    verifyToken().then(function () {
      showApp();
      return loadPosts();
    }).catch(function (err) {
      clearStoredToken();
      state.token = "";
      showLogin(err && err.status === 401 ? "之前的令牌已失效，请重新登录。" : friendlyErr(err));
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
