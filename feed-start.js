// 문서에서 받은 첫 쪽을 화면 코드와 나눈다. 사진과 금액 글자가 함께 준비되면 첫 칸에 놓는다.
(() => {
  const script = document.currentScript;
  const url = script?.dataset.feedUrl;
  const media = script?.dataset.feedMedia;
  if (!url || (media && !matchMedia(media).matches)) return;
  const path = location.pathname;
  const scriptQuery = location.search;
  const query = new URLSearchParams(scriptQuery);
  const wins = /\/wins\/?$/.test(path);
  let held = window.__voilaFirstDrop;
  if (held?.url !== url || Date.now() - held.at >= 20000) {
    const response = fetch(url + (wins ? "&first=wins" : "&first=1"), { credentials: "include", priority: "high", signal: AbortSignal.timeout(8000) }).then(async res => {
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      const got = Date.now(), age = Number(res.headers.get("age")) || 0;
      return { ok: true, headers: { get: key => key.toLowerCase() === "age" ? String(age + (Date.now() - got) / 1000) : null }, json: async () => data };
    });
    held = window.__voilaFirstDrop = { url, at: Date.now(), response };
  }
  const home = !!media;
  const box = new URL(url, location.href).searchParams.get("box");
  const list = home ? (matchMedia("(max-width:767px)").matches ? ".v-home-drops .r-list" : "aside.r .r-list")
    : box ? "#drops .v-drops--box" : "ul.v-drops:not(.v-drops--box)";
  const live = home ? "a[data-drop]" : "[data-drop-id]";
  const slotKey = home ? "card" : "row";
  const root = document.documentElement;
  const filteredWins = !home && !box && (query.has("box") || query.get("view") === "mine");
  const child = (parent, tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    parent.appendChild(node);
    return node;
  };
  async function paint(page) {
    const row = page.drops?.[0], preview = page.preview;
    // 회원의 전체 목록은 서버가 이 세션으로 고른 줄만 먼저 그린다.
    const routeMatches = () => location.pathname === path && !filteredWins && (page.memberPreview === true
      ? wins && !home && !box && root.dataset.authHint === "member" && location.search === scriptQuery
      : root.dataset.authHint !== "member");
    if (!preview || preview.id !== row?.id || location.pathname !== path || filteredWins) return;
    if (home && root.dataset.dropsFolded === "true" && !matchMedia("(max-width:767px)").matches) return;
    const { title, image } = preview.display;
    if (!image.src || !["transparent", "studio"].includes(image.stageKind) || !preview.amounts || !title) return;
    const prefix = new URL(script.src).pathname.replace(/\/feed-start\.js$/, "");
    const photo = src => src.startsWith("/") ? prefix + src : src;
    const variant = preview.photos?.[Math.min(3, Math.max(1, Math.round(devicePixelRatio))) - 1];
    const picture = document.createElement("picture");
    const responsive = !home && preview.rowImage;
    const sources = set => set.split(", ").map(candidate => photo(candidate)).join(", ");
    if (responsive?.avifSrcSet || variant?.avif) {
      const source = document.createElement("source");
      source.type = "image/avif";
      source.srcset = responsive?.avifSrcSet ? sources(responsive.avifSrcSet) : photo(variant.avif);
      if (responsive) source.sizes = responsive.sizes;
      picture.appendChild(source);
    }
    const img = child(picture, "img", "v-product-stage-image");
    if (home) img.fetchPriority = "high";
    img.alt = title;
    if (responsive) { img.sizes = responsive.sizes; img.srcset = sources(responsive.srcSet); }
    img.src = photo(variant?.webp || image.src);
    const imageReady = img.decode();
    // 당첨 목록은 상품명과 금액에 맞는 높이를 첫 배치부터 잡는다.
    if (home || box) { try { await imageReady; } catch { return; } }
    let clicked = false;
    let painted;
    function render() {
      // 피드가 머리의 회원 힌트보다 먼저 오면 힌트가 붙은 뒤에 그린다.
      if (!root.dataset.authHint) return;
      if (!routeMatches()) { painted?.remove(); stop(); return; }
      const section = document.querySelector(list);
      const ready = section?.querySelector(live);
      if (ready) {
        if (clicked && (home ? ready.dataset.drop : ready.dataset.dropId) === row.id) {
          (home ? ready : ready.querySelector("button"))?.click();
        }
        stop();
        return;
      }
      const slot = section?.querySelector('[data-feed-slot="' + slotKey + '"]');
      const amount = preview.amounts[root.dataset.regionCurrency];
      if (!slot || !amount || slot.firstChild?.dataset.amount === amount) return;
      const content = document.createDocumentFragment();
      const card = child(content, home ? "a" : "button", home ? "r-card" : "v-itemrow");
      card.dataset.firstProduct = row.id;
      card.dataset.amount = amount;
      card.setAttribute("aria-label", title);
      if (home) {
        card.href = path.replace(/\/?$/, "/") + "box/" + encodeURIComponent(row.boxSlug) + "/?item=" + encodeURIComponent(row.itemId);
        if (slot.closest("aside")) {
          card.href += "&drop=" + encodeURIComponent(row.id);
          // 일반 누름은 실제 링크에 넘겨 당첨 상세를 이어 연다. 새 탭 누름은 링크 그대로다.
          card.onclick = event => {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            clicked = true;
          };
        }
      } else {
        card.type = "button";
        card.setAttribute("aria-haspopup", "dialog");
        card.onclick = () => { clicked = true; };
      }
      const frame = child(card, "span", home ? "r-photo" : "v-itemrow-photo");
      const stage = child(frame, "span", "v-product-stage");
      stage.dataset.stageSize = home ? "tile" : "row";
      stage.dataset.stageSurface = "card";
      stage.dataset.stageKind = image.stageKind || "name";
      child(stage, "span", "v-product-stage-plane").appendChild(picture.cloneNode(true));
      if (home) {
        const foot = child(card, "span", "r-foot");
        // 같은 화면의 상자 아이콘과 금액 부품처럼 기호, 숫자, 단위를 나누고 글자는 그대로 둔다.
        foot.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>';
        const cash = child(foot, "span", "cash");
        const money = child(cash, "span", "inline-flex items-baseline whitespace-nowrap gap-0");
        money.setAttribute("data-currency-value", "");
        money.setAttribute("data-currency-static", "");
        const parts = amount.match(/^(\D*?)(\d[\d.,'\s]*\d|\d)(.*)$/);
        const unit = "font-sans font-semibold leading-none text-neutral-400 text-[length:var(--v-fs-small)] empty:hidden";
        child(money, "span", unit, parts?.[1]);
        child(money, "span", "font-display font-bold leading-none tabular-nums tracking-tight text-[length:var(--v-fs-small)] md:text-[length:var(--v-fs-body)]", parts ? parts[2] : amount);
        child(money, "span", unit, parts?.[3]);
      } else {
        const body = child(card, "span", "v-itemrow-body");
        // 로딩 막대 사이의 6px 여백을 상품 글줄에는 주지 않는다.
        body.style.gap = "0";
        child(body, "span", "v-card-title", title);
        if (!box) child(body, "span", "v-small v-drop-box", preview.display.box);
        child(body, "span", "v-small v-drop-who", row.name);
        const meta = child(card, "span", "v-itemrow-meta");
        child(meta, "span", "v-num", amount).setAttribute("data-currency-static", "");
        child(meta, "span", "v-small v-num", preview.multiple).setAttribute("data-currency-static", "");
      }
      if (!home && !box) {
        // 응답이 첫 화면 뒤에 와도 다음 로딩 줄은 원래 자리를 지킨다.
        const height = slot.firstChild?.offsetHeight || slot.nextElementSibling?.offsetHeight;
        if (height) {
          const holder = child(content, "span", "");
          holder.dataset.amount = amount;
          holder.style.display = "block";
          holder.style.position = "relative";
          holder.style.height = height + "px";
          card.style.position = "absolute";
          card.style.inset = "0 0 auto";
          card.style.zIndex = "1";
          card.style.backgroundColor = "var(--v-card)";
          holder.appendChild(card);
        }
      }
      slot.replaceChildren(content);
      painted = slot.firstChild;
    }
    const observer = new MutationObserver(render);
    function stop() { observer.disconnect(); clearTimeout(timer); }
    const timer = setTimeout(() => {
      stop();
      painted?.remove();
    }, 20000);
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-auth-hint", "data-region-currency"] });
    render();
    if (!home && !box) imageReady.catch(() => { painted?.remove(); stop(); });
  }
  void held.response.then(res => res.json()).then(paint).catch(() => {});
})();
