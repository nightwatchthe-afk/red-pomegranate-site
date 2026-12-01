(() => {
  const content = document.getElementById("news-content");
  const status = document.getElementById("news-status");
  const isPress = content.dataset.channel === "press";
  function redirectOldPressLink() {
    if (!isPress && ["#media-reports", "#practice-2026", "#cross-season-report"].includes(location.hash)) {
      location.replace("press.html");
      return true;
    }
    return false;
  }
  if (redirectOldPressLink()) return;
  if (!isPress) window.addEventListener("hashchange", redirectOldPressLink);

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function readingLink(value, category) {
    if (!value) return null;
    try {
      const url = new URL(value);
      if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
      if (category === "wechat" && (url.hostname !== "mp.weixin.qq.com" ||
          !((url.pathname === "/s" && url.searchParams.has("mid")) || /^\/s\/[\w-]+\/?$/.test(url.pathname)))) return null;
      const link = document.createElement("a");
      link.href = url.href;
      return link;
    } catch {
      return null;
    }
  }

  function wechatCard(record, original) {
    const link = original || readingLink(wechatPreviewUrl);
    const card = link || node("div");
    card.className = "push-card";
    const actionLabel = original ? "阅读微信原文" : link ? "查看示例新闻" : "原文待补";
    if (link) link.setAttribute("aria-label", record.title + "，" + actionLabel);
    if (record.image) {
      const photo = node("img", "push-cover");
      photo.src = record.image;
      photo.alt = "";
      photo.loading = "lazy";
      card.append(photo);
    }
    const body = node("div", "push-body");
    body.append(node("h4", "push-title", record.title));
    if (record.reportTopic && !original) body.append(node("small", "push-note", "实践主题"));
    if (link) {
      const reveal = node("div", "push-reveal");
      const clip = node("div", "push-clip");
      const action = node("span", "push-action", actionLabel);
      const arrow = node("span", "", "↗");
      arrow.setAttribute("aria-hidden", "true");
      action.append(arrow);
      clip.append(action);
      reveal.append(clip);
      body.append(reveal);
    } else {
      body.append(node("small", "push-note", actionLabel));
    }
    card.append(node("span", "push-source", record.source), body);
    const item = node("li", "push-item");
    item.append(card);
    return item;
  }

  function articleMeta(record) {
    const meta = node("div", "entry-meta");
    const credit = record.publishedBy ? record.publishedBy + " · 转载自" + record.source : record.source;
    meta.append(node("span", "", credit));
    if (record.publishedAt) {
      const time = node("time", "", record.publishedAt.replaceAll("-", "."));
      time.dateTime = record.publishedAt;
      meta.append(time);
    }
    return meta;
  }

  function articleRow(record, link) {
    const row = node("li", "news-entry");
    const main = link || node("div");
    main.className = "entry-main";
    main.append(articleMeta(record));
    const body = node("div", "entry-body");
    body.append(node("span", "entry-title", record.title));
    if (record.image) {
      const photo = node("img", "entry-photo");
      photo.src = record.image;
      photo.alt = "";
      photo.loading = "lazy";
      body.append(photo);
    }
    main.append(body);
    if (!link) main.append(node("span", "entry-note", record.unavailableNote || "原文待补"));
    row.append(main);
    return row;
  }

  function renderPinned(records) {
    const section = document.getElementById("press-pinned");
    const list = section.querySelector("ol");
    const slots = new Map();
    for (const record of records) {
      const rank = record.pinnedOrder;
      if (!Number.isInteger(rank) || rank < 1 || rank > 5 || slots.has(rank)) continue;
      const link = readingLink(record.originalUrl);
      if (link) slots.set(rank, {record, link});
    }
    const lead = section.querySelector(".press-lead");
    const view = document.createDocumentFragment();
    let activeLink;

    function preview(record, link) {
      if (activeLink === link) return;
      activeLink?.classList.remove("is-previewed");
      link.classList.add("is-previewed");
      activeLink = link;

      const story = node("a", "lead-story");
      story.href = link.href;
      if (record.image) {
        const frame = node("div", "lead-frame");
        const photo = node("img", "lead-image");
        photo.alt = "";
        photo.src = record.image;
        frame.append(photo);
        if (record.publishedAt) {
          const date = node("time", "lead-date", record.publishedAt.replaceAll("-", "."));
          date.dateTime = record.publishedAt;
          frame.append(date);
        }
        story.append(frame);
      }
      const caption = node("div", "lead-caption");
      const credit = record.publishedBy ? record.publishedBy + " · 转载自" + record.source : record.source;
      caption.append(node("span", "lead-credit", credit), node("h2", "lead-title", record.title));
      const action = node("span", "lead-action", "阅读原文 ↗");
      caption.append(action);
      story.append(caption);
      lead.replaceChildren(story);
    }

    for (const rank of [...slots.keys()].sort((a,b) => a-b)) {
      const {record, link} = slots.get(rank);
      link.className = "feature-link";
      if (/^\d{4}-\d{2}-\d{2}$/.test(record.publishedAt || "")) {
        const [year, month, day] = record.publishedAt.split("-");
        const date = node("time", "index-date");
        date.dateTime = record.publishedAt;
        date.setAttribute("aria-label", year + "年" + month + "月" + day + "日");
        date.append(node("span", "index-day", day), node("span", "index-month", year + "." + month));
        link.append(date);
      }
      const copy = node("div", "index-copy");
      copy.append(node("span", "index-source", record.publishedBy || record.source), node("span", "index-title", record.title));
      link.append(copy);
      const item = node("li");
      item.append(link);
      view.append(item);
      link.addEventListener("pointerenter", event => {
        if (event.pointerType === "mouse") preview(record, link);
      });
      link.addEventListener("focus", () => preview(record, link));
      if (!activeLink) preview(record, link);
    }
    list.replaceChildren(view);
    if (!activeLink) lead.replaceChildren();
    section.hidden = slots.size === 0;
  }

  function renderPressArchive(records) {
    const filters = document.getElementById("press-filters");
    const ordered = [...records].sort((a,b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""));
    const groupOf = record => record.season || "其他团队报道";
    const labels = [...new Set(records.map(groupOf))];
    const buttons = [];
    function selectGroup(label) {
      const selected = label ? ordered.filter(record => groupOf(record) === label) : ordered;
      const list = node("ul", "entry-list");
      for (const record of selected) list.append(articleRow(record, readingLink(record.originalUrl, "press")));
      content.className = "press-list";
      content.replaceChildren(selected.length ? list : node("p", "news-empty", "本栏暂无文章。"));
      for (const [button, value] of buttons) button.setAttribute("aria-pressed", String(value === label));
      status.textContent = (label || "全部报道") + "，共 " + selected.length + " 条";
    }
    for (const label of ["", ...labels]) {
      const button = node("button", "press-filter", label || "全部");
      button.type = "button";
      button.addEventListener("click", () => selectGroup(label));
      buttons.push([button, label]);
    }
    filters.replaceChildren(...buttons.map(([button]) => button));
    filters.hidden = records.length === 0;
    selectGroup("");
  }

  function renderChannel(catalog) {
    const records = catalog.filter(record => record.category === (isPress ? "press" : "wechat"));
    if (isPress) {
      renderPinned(records);
      renderPressArchive(records);
      return;
    }
    const view = document.createDocumentFragment();
    const groups = new Map();
    for (const record of records) {
      const label = record.season || "其他推送";
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push({record, link: readingLink(record.originalUrl, "wechat")});
    }
    for (const [label, entries] of groups) {
      const group = node(label ? "section" : "div", "news-group");
      if (label) {
        const heading = node("div", "season-caption");
        heading.append(node("h3", "season-heading", label));
        if (wechatPreviewUrl && entries.some(entry => !entry.link)) {
          heading.append(node("small", "push-season-note", "原文待补的卡片暂链至北航新闻网"));
        }
        group.append(heading);
      }
      const list = node("ul", "push-grid");
      for (const {record, link} of entries) list.append(wechatCard(record, link));
      group.append(list);
      view.append(group);
    }
    if (!records.length) view.append(node("p", "news-empty", "本栏暂无文章。"));
    content.className = "season-list";
    content.replaceChildren(view);
    status.textContent = "公众号推送，共 " + records.length + " 条";
  }

  content.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;
    const card = event.target.closest(".push-card");
    if (!card) return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--pointer-x", (100 * (event.clientX - bounds.left) / bounds.width) + "%");
    card.style.setProperty("--pointer-y", (100 * (event.clientY - bounds.top) / bounds.height) + "%");
  });
  loadNewsEntries().then(renderChannel).catch(() => {
    content.textContent = "文章列表暂时无法加载，请刷新重试。";
  }).finally(() => content.setAttribute("aria-busy", "false"));
})();
