(() => {
  if (location.hash === "#footprints") {
    location.replace("fieldwork.html#footprints");
    return;
  }

  const container = document.getElementById("portal-headlines");
  function textNode(tag, label) {
    const element = document.createElement(tag);
    element.textContent = label;
    return element;
  }

  async function showReports() {
    const entries = await loadNewsEntries();
    const selected = entries.filter(item => item.category === "press" && Number.isInteger(item.pinnedOrder)
      && item.pinnedOrder >= 1 && item.pinnedOrder <= 5 && /^https?:\/\//i.test(item.originalUrl))
      .sort((a, b) => a.pinnedOrder - b.pinnedOrder);
    const [lead, ...others] = [...new Map(selected.map(item => [item.pinnedOrder, item])).values()];
    if (!lead) {
      container.textContent = "暂无精选报道。";
      return;
    }
    const link = document.createElement("a");
    link.href = lead.originalUrl;
    link.className = "portal-lead";
    if (lead.image) {
      const image = document.createElement("img");
      image.src = lead.image;
      image.alt = "";
      link.append(image);
    }
    link.append(textNode("small", lead.publishedBy || lead.source), textNode("h3", lead.title));
    const list = document.createElement("ul");
    list.className = "portal-briefs";
    for (const item of others) {
      const row = document.createElement("li");
      const story = document.createElement("a");
      story.href = item.originalUrl;
      const meta = textNode("span", item.publishedBy || item.source);
      if (item.publishedAt) {
        const date = textNode("time", item.publishedAt.replaceAll("-", "."));
        date.dateTime = item.publishedAt;
        meta.append(date);
      }
      story.append(meta, textNode("strong", item.title));
      row.append(story);
      list.append(row);
    }
    container.replaceChildren(link, list);
  }
  showReports().catch(() => { container.textContent = "报道暂时无法加载，请从「全部报道」进入。"; });

  if (window.IntersectionObserver && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("arrived");
        observer.unobserve(entry.target);
      }
    });
    for (const el of document.querySelectorAll("#about .about-heading, #about .about-motto, #about .about-copy, #about .about-photo")) {
      el.classList.add("will-appear");
      observer.observe(el);
    }
  }
})();
