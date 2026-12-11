// 인증 복원과 별개로 손님 순위만 받는다. 회원 순위는 화면이 인증을 마친 뒤 받는다.
(() => {
  const base = document.currentScript?.dataset.api;
  if (!base || window.__voilaRaceRead || document.documentElement.dataset.authHint === "member") return;
  const query = new URLSearchParams(location.search).get("period");
  let period = query;
  if (query !== "weekly" && query !== "monthly") {
    try { period = sessionStorage.getItem("voila.race.signupPeriod"); } catch {}
  }
  const lang = document.documentElement.lang || "ko";
  const url = base + "/race?period=" + (period === "monthly" ? "monthly" : "weekly") + "&lang=" + encodeURIComponent(lang);
  window.__voilaRaceGuest = {
    url,
    at: Date.now(),
    board: fetch(url, { credentials: "omit", cache: "no-store", priority: "high", signal: AbortSignal.timeout(15000) })
      .then(async response => response.ok ? { value: await response.json(), received: Date.now() } : null)
      .catch(() => null),
  };
})();
