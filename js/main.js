/* =========================================================
   마음그림연구소 공통 스크립트
   - 머리말/바닥글 자동 삽입
   - 과정/프로그램/공지 목록 그리기
   - 회원가입·신청 폼 → 구글 시트 전송
   ========================================================= */
(function () {
  const S = window.SITE || {};
  const esc = (v) => String(v == null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const NAV = [
    { href: "about.html", label: "연구소 소개" },
    { href: "courses.html", label: "자격연수과정" },
    { href: "therapy.html", label: "상담·치료" },
    { href: "notice.html", label: "공지사항" },
    { href: "join.html", label: "회원가입" }
  ];

  // 로고 이미지 (배경 투명): images/logo-256.png  ·  원본 큰 파일: images/logo.png
  const LOGO_SVG = `<img class="logo-mark" src="images/logo-256.png" alt="" width="44" height="44">`;

  // 디자인 장식 (guide/03_디자인가이드.md)
  const FLOWER = (fill = "#F2B83D") => `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${fill}" stroke="#111" stroke-width="3">${
    [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse cx="50" cy="24" rx="13" ry="20" transform="rotate(${a} 50 50)"/>`).join("")
  }</g><circle cx="50" cy="50" r="13" fill="#111"/></svg>`;
  // 글자를 넣는 꽃 스티커 (가운데가 넓은 노란 꽃)
  const STICKER = (text) => `<span class="sticker"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#F2B83D" stroke="#111" stroke-width="2.5">${
    Array.from({ length: 10 }, (_, i) => `<circle cx="50" cy="15" r="14" transform="rotate(${i * 36} 50 50)"/>`).join("")
  }</g><circle cx="50" cy="50" r="33" fill="#F2B83D"/></svg><b>${esc(text)}</b></span>`;
  const TICKER_WORDS = ["Art Therapy", "Counseling", "Education", "Supervision", "Group Therapy", "Emotional Care", "마음그림연구소"];

  /* ---------- 머리말 ---------- */
  function renderHeader() {
    const el = $("#site-header");
    if (!el) return;
    const here = location.pathname.split("/").pop() || "index.html";
    el.insertAdjacentHTML("beforebegin", `<div class="top-strip" aria-hidden="true"></div>`);
    el.className = "site-header";
    el.innerHTML = `
      <div class="container header-inner">
        <a class="logo" href="index.html">${LOGO_SVG}<span class="logo-text"><span class="ko">${esc(S.name)}</span><span class="en">${esc(S.nameEn)}</span></span></a>
        <nav class="nav-links" aria-label="주 메뉴">
          ${NAV.map(n => `<a href="${n.href}" class="${here === n.href ? "active" : ""}">${n.label}</a>`).join("")}
          <a href="apply.html" class="mobile-cta">교육·상담 신청</a>
        </nav>
        <a href="apply.html" class="btn btn-primary btn-sm nav-cta">교육·상담 신청</a>
        <button class="nav-toggle" aria-label="메뉴 열기" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>`;
    const btn = $(".nav-toggle", el), nav = $(".nav-links", el);
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
  }

  /* ---------- 장식: 티커 띠 + 떠 있는 꽃 ---------- */
  function renderDecor() {
    const top = $(".hero, .page-head");
    if (top && !$(".ticker")) {
      const words = TICKER_WORDS.map(w => `<span>${esc(w)}</span>${FLOWER("#E8584F")}`).join("");
      top.insertAdjacentHTML("afterend",
        `<div class="ticker" aria-hidden="true"><div class="ticker-track">${words}${words}</div></div>`);
    }
    $$(".page-head, .cta").forEach(el => {
      if (!$(".float-flower", el)) el.insertAdjacentHTML("afterbegin", `<span class="float-flower">${FLOWER()}</span>`);
    });
    $$("[data-flower]").forEach(el => el.insertAdjacentHTML("beforeend", `<span class="float-flower">${FLOWER()}</span>`));
    $$("[data-sticker]").forEach(el => el.insertAdjacentHTML("beforeend", STICKER(el.dataset.sticker)));
  }

  /* ---------- 바닥글 ---------- */
  function renderFooter() {
    const el = $("#site-footer");
    if (!el) return;
    const links = [
      S.kakao && `<li><a href="${esc(S.kakao)}" target="_blank" rel="noopener">카카오톡 채널</a></li>`,
      S.blog && `<li><a href="${esc(S.blog)}" target="_blank" rel="noopener">블로그</a></li>`,
      S.instagram && `<li><a href="${esc(S.instagram)}" target="_blank" rel="noopener">인스타그램</a></li>`
    ].filter(Boolean).join("");
    el.className = "site-footer";
    el.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <img class="footer-logo" src="images/logo-256.png" alt="">
            <h4 class="footer-name">${esc(S.name)}</h4>
            <p>${esc(S.slogan)}<br>${esc(S.description)}</p>
          </div>
          <div>
            <h4>연락처</h4>
            <ul>
              <li>전화 <a href="tel:${esc(S.phone)}">${esc(S.phone)}</a></li>
              ${S.email ? `<li>이메일 <a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>` : ""}
              <li>${esc(S.address)}</li>
              <li>${esc(S.hours)}</li>
            </ul>
          </div>
          <div>
            <h4>바로가기</h4>
            <ul>
              <li><a href="courses.html">자격연수과정</a></li>
              <li><a href="therapy.html">상담·치료 프로그램</a></li>
              <li><a href="apply.html">교육·상담 신청</a></li>
              <li><a href="privacy.html"><b>개인정보처리방침</b></a></li>
              ${links}
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>상호 ${esc(S.name)} · 대표 ${esc(S.ceo)} · 사업자등록번호 ${esc(S.bizNo)}</span>
          <span>© ${new Date().getFullYear()} ${esc(S.name)}. All rights reserved.</span>
        </div>
      </div>`;
  }

  /* ---------- 공통 텍스트 채우기 (data-site="phone" 등) ---------- */
  function fillSiteText() {
    $$("[data-site]").forEach(el => {
      const v = S[el.dataset.site];
      if (v) el.textContent = v;
    });
    $$("[data-site-href]").forEach(el => {
      const key = el.dataset.siteHref;
      if (key === "phone") el.href = "tel:" + S.phone;
      else if (S[key]) el.href = S[key];
      else el.style.display = "none";
    });
  }

  /* ---------- 목록 그리기 ---------- */
  const statusTag = (s) => `<span class="tag ${s === "모집중" ? "on" : s === "마감" ? "off" : ""}">${esc(s)}</span>`;

  function renderCourses() {
    $$("[data-render=courses]").forEach(el => {
      const limit = Number(el.dataset.limit) || Infinity;
      const full = el.dataset.mode === "full";
      el.innerHTML = (window.COURSES || []).slice(0, limit).map(c => `
        <article class="card fade-in" id="${esc(c.id)}">
          ${c.status === "모집중" ? STICKER("모집중") : ""}
          <h3>${esc(c.title)}</h3>
          <div class="tags">${statusTag(c.status)}<span class="tag">${esc(c.level)}</span></div>
          <p>${esc(c.summary)}</p>
          ${full ? `
          <ul class="meta-list">
            <li><b>대상</b><span>${esc(c.target)}</span></li>
            <li><b>기간</b><span>${esc(c.period)}</span></li>
            <li><b>일정</b><span>${esc(c.schedule)}</span></li>
            <li><b>수강료</b><span>${esc(c.fee)}</span></li>
          </ul>
          <div>${(c.topics || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
          <div class="card-foot">
            ${c.status === "마감"
              ? `<span class="tag off">신청 마감</span>`
              : `<a class="btn btn-primary btn-sm" href="apply.html?type=course&item=${encodeURIComponent(c.id)}">수강 신청</a>`}
            ${full ? "" : `<a class="btn btn-ghost btn-sm" href="courses.html#${encodeURIComponent(c.id)}">자세히</a>`}
          </div>
        </article>`).join("");
    });
  }

  function renderTherapies() {
    $$("[data-render=therapies]").forEach(el => {
      const full = el.dataset.mode === "full";
      el.innerHTML = (window.THERAPIES || []).map(t => `
        <article class="card fade-in" id="${esc(t.id)}">
          <h3>${esc(t.title)}</h3>
          <div class="icon-dot" style="background:${esc(t.color)}">${t.icon}</div>
          <p>${esc(t.summary)}</p>
          ${full ? `
          <ul class="meta-list">
            <li><b>대상</b><span>${esc(t.target)}</span></li>
            <li><b>시간</b><span>${esc(t.time)}</span></li>
          </ul>` : ""}
          <div class="card-foot">
            <a class="btn ${full ? "btn-primary" : "btn-ghost"} btn-sm" href="apply.html?type=therapy&item=${encodeURIComponent(t.id)}">상담 예약 신청</a>
          </div>
        </article>`).join("");
    });
  }

  function renderNotices() {
    $$("[data-render=notices]").forEach(el => {
      const limit = Number(el.dataset.limit) || Infinity;
      const list = (window.NOTICES || []).slice(0, limit);
      if (!list.length) { el.innerHTML = `<li><p class="n-body">등록된 공지가 없습니다.</p></li>`; return; }
      el.innerHTML = list.map((n, i) => el.dataset.mode === "link"
        ? `<li><a class="n-link" href="notice.html#n${i}"><span class="n-title">${esc(n.title)}</span><span class="n-date">${esc(n.date)}</span></a></li>`
        : `<li id="n${i}"><details ${location.hash === "#n" + i ? "open" : ""}><summary><span class="n-title">${esc(n.title)}</span><span class="n-date">${esc(n.date)}</span></summary><div class="n-body">${esc(n.body)}</div></details></li>`
      ).join("");
    });
  }

  /* ---------- 신청 폼: 구분에 따라 항목 바꾸기 ---------- */
  function setupApplyForm() {
    const form = $("#apply-form");
    if (!form) return;
    const select = $("select[name='신청항목']", form);
    const params = new URLSearchParams(location.search);

    function fill(type, selectedId) {
      const list = type === "therapy" ? window.THERAPIES : window.COURSES;
      const open = type === "therapy" ? list : list.filter(c => c.status !== "마감");
      select.innerHTML = `<option value="">선택해 주세요</option>` + open.map(x =>
        `<option value="${esc(x.title)}" ${x.id === selectedId ? "selected" : ""}>${esc(x.title)}${x.status ? " (" + esc(x.status) + ")" : ""}</option>`
      ).join("");
      $$("[data-for-type]", form).forEach(el => { el.hidden = el.dataset.forType !== type; });
    }

    const radios = $$("input[name='구분']", form);
    const initType = params.get("type") === "therapy" ? "therapy" : "course";
    radios.forEach(r => {
      r.checked = r.defaultChecked = r.dataset.type === initType;
      r.addEventListener("change", () => fill(r.dataset.type));
    });
    fill(initType, params.get("item"));
    form.addEventListener("form-reset", () => fill(initType));
  }

  /* ---------- 폼 전송 (구글 시트) ---------- */
  function setupForms() {
    $$("form[data-sheet]").forEach(form => {
      const msg = $(".form-msg", form);
      const btn = $("button[type=submit]", form);
      const show = (type, text) => { msg.className = "form-msg " + type; msg.textContent = text; msg.scrollIntoView({ behavior: "smooth", block: "center" }); };

      if (!S.formEndpoint) {
        const warn = document.createElement("div");
        warn.className = "notice-inline";
        warn.textContent = `온라인 접수 준비 중입니다. 지금은 전화(${S.phone})로 문의해 주세요.`;
        form.prepend(warn);
      }

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;

        // 체크박스 그룹 중 '필수' 표시된 것 검사
        for (const g of $$("[data-required-group]", form)) {
          if (!$$("input:checked", g).length) { show("err", g.dataset.requiredGroup + " 항목을 하나 이상 선택해 주세요."); return; }
        }
        if (!S.formEndpoint) { show("err", `온라인 접수가 아직 연결되지 않았습니다. 전화(${S.phone})로 문의해 주세요.`); return; }

        const fd = new FormData(form);
        if (fd.get("website")) return; // 스팸 봇 차단용 숨은 칸
        fd.append("sheet", form.dataset.sheet);

        btn.disabled = true;
        const label = btn.textContent; btn.textContent = "보내는 중…";
        try {
          await fetch(S.formEndpoint, { method: "POST", mode: "no-cors", body: new URLSearchParams(fd) });
          form.reset();
          form.dispatchEvent(new Event("form-reset"));
          show("ok", form.dataset.success || "접수되었습니다. 확인 후 연락드리겠습니다. 감사합니다.");
        } catch (err) {
          show("err", `전송 중 문제가 생겼습니다. 잠시 후 다시 시도하시거나 전화(${S.phone})로 문의해 주세요.`);
        } finally {
          btn.disabled = false; btn.textContent = label;
        }
      });
    });
  }

  /* ---------- 스크롤 등장 효과 ---------- */
  function setupFade() {
    const items = $$(".fade-in");
    if (!("IntersectionObserver" in window)) { items.forEach(i => i.classList.add("show")); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("show"); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    items.forEach(i => io.observe(i));
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
    renderDecor();
    fillSiteText();
    renderCourses();
    renderTherapies();
    renderNotices();
    setupApplyForm();
    setupForms();
    setupFade();
    // 해시(#id)로 들어온 경우 그려진 뒤 위치 맞추기
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 50); }
  });
})();
