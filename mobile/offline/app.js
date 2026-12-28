// Offline practice. Plain JavaScript on purpose: this ships inside the app and
// must run with no website, no sign-in and no internet.
(function () {
  const { site, questions } = window.SUNSHARP;
  const ROUND = 8;
  const GRADES = ["PK", "K", "1", "2", "3", "4", "5"];
  const SUBJECTS = { math: "Math", reading: "Reading", science: "Science" };
  const STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1L12 2Z"/></svg>';
  const CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  const screen = document.getElementById("screen");

  const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Private storage is full or off. */ } };
  let grade = read("offline:grade", "K");
  if (!questions[grade]) grade = "K";
  let stars = Number(read("offline:stars", "0")) || 0;
  let round = null;

  function native(plugin, method, options) {
    try { window.Capacitor?.nativePromise?.(plugin, method, options || {})?.catch(() => {}); } catch { /* In a browser. */ }
  }
  const sounds = {};
  /** Right answers in a row climb a scale. */
  const STREAK = [1, 1.122, 1.26, 1.335, 1.498];
  function play(name, rate = 1) {
    const sound = (sounds[name] ??= new Audio(name + ".wav"));
    sound.currentTime = 0;
    sound.volume = 0.4;
    sound.preservesPitch = false;
    sound.playbackRate = rate;
    sound.play().catch(() => {});
  }

  /** Build an element. Text always goes in as text, never as HTML. */
  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (key === "onclick") node.onclick = value;
      else if (key === "html") node.innerHTML = value;
      else if (value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value);
    }
    node.append(...children.filter((c) => c != null));
    return node;
  }

  /** Make everything a little smaller until nothing is cut off. */
  function fit() {
    screen.style.removeProperty("--u");
    const body = screen.querySelector(".body");
    let size = parseFloat(getComputedStyle(screen).getPropertyValue("--u")) || 1;
    while (body.scrollHeight > body.clientHeight + 1 && size > 0.5) {
      size -= 0.04;
      screen.style.setProperty("--u", size + "px");
    }
  }
  function show(subject, top, content) {
    if (subject) screen.dataset.subject = subject;
    else delete screen.dataset.subject;
    screen.replaceChildren(el("div", { class: "top" }, ...top), el("div", { class: "body" }, content));
    fit();
    content.querySelector("[tabindex='-1']")?.focus({ preventScroll: true });
  }
  const starCount = () => el("span", { class: "stars", "aria-label": stars + " offline stars" }, el("span", { html: STAR, style: "display:contents" }), String(stars));

  function home() {
    round = null;
    const grades = el("div", { class: "grades", role: "group", "aria-label": "Grade" });
    for (const id of GRADES)
      grades.append(el("button", { type: "button", "aria-pressed": String(id === grade), "aria-label": id === "PK" ? "Pre-K" : id === "K" ? "Kindergarten" : "Grade " + id, onclick: () => { grade = id; write("offline:grade", id); home(); } }, id === "PK" ? "Pre-K" : id));
    const subjects = el("div", { class: "subjects" });
    for (const [id, name] of Object.entries(SUBJECTS))
      subjects.append(el("button", { type: "button", style: "background:var(--" + id + ")", onclick: () => start(id) }, el("img", { src: id + ".webp", alt: "" }), name));
    show(null, [el("img", { src: "logo.webp", alt: "" }), el("strong", {}, "SunSharp"), starCount()],
      el("div", { class: "fit home" }, el("div", {},
        el("h1", { tabindex: "-1" }, "Practice anywhere"),
        el("p", { class: "lede" }, grade === "PK" || grade === "K" ? "No internet needed. Ask a grown-up to read along." : "No internet needed. Pick a subject and go."),
        el("p", { class: "label" }, "Grade"), grades), el("div", {},
        el("p", { class: "label" }, "Subject"), subjects,
        el("button", { type: "button", class: "wide soft", onclick: () => location.assign(site + "/welcome") }, "Go to my account"),
        el("p", { class: "note" }, "Offline stars stay on this device. Tokens and progress need the internet."))));
  }

  function start(subject) {
    const pool = [...questions[grade][subject]];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    round = { subject, list: pool.slice(0, ROUND), at: 0, right: 0, streak: 0 };
    ask();
  }

  function ask() {
    const { subject, list, at } = round;
    const [prompt, choices, answer, why] = list[at];
    // Same rule as src/lib/reading-prompt.ts: a marked passage is shown apart from its question.
    const passage = /^Read:\s*["“]([^"“”]+)["”]\s+(\S[^"“”]*)$/.exec(prompt.trim());
    const emoji = choices.every((c) => !/[\p{L}\p{N}]/u.test(c) && c.length <= 8);
    const long = !emoji && choices.some((c) => c.length > 22);
    const list_ = el("div", { class: "choices" + (emoji ? " emoji" : long ? " long" : "") });
    const wrap = el("div", { class: "choices-wrap" }, list_);
    choices.forEach((choice, i) => list_.append(el("button", { type: "button", onclick: () => pick(i) }, choice)));

    function pick(i) {
      const buttons = [...list_.children];
      buttons.forEach((b) => { b.disabled = true; });
      const right = i === answer;
      buttons[answer].classList.add("right");
      if (right) {
        round.right++;
        round.streak++;
        stars++;
        write("offline:stars", String(stars));
        play("correct", STREAK[Math.min(STREAK.length, round.streak) - 1]);
        native("Haptics", "notification", { type: "SUCCESS" });
      } else {
        buttons[i].classList.add("wrong");
        round.streak = 0;
        play("wrong");
        native("Haptics", "impact", { style: "LIGHT" });
      }
      list_.classList.add("answered");
      const last = at + 1 === list.length;
      const next = el("button", { type: "button", class: "wide", onclick: () => { round.at++; if (last) done(); else ask(); } }, last ? "Finish" : "Next");
      wrap.append(el("div", { class: "after" + (right ? " yes" : ""), role: "status" }, el("strong", {}, right ? "You got it!" : "Good try!"), why ? el("p", {}, why) : null, next));
      fit();
      next.focus({ preventScroll: true });
    }

    show(subject, [
      el("button", { type: "button", class: "tool", "aria-label": "Stop and go back", html: CLOSE, onclick: home }),
      el("div", { class: "bar", role: "progressbar", "aria-label": "Question " + (at + 1) + " of " + list.length, "aria-valuemin": 0, "aria-valuemax": list.length, "aria-valuenow": at }, el("div", { style: "width:" + (at / list.length) * 100 + "%" })),
    ], el("div", { class: "fit question" },
      el("div", { class: "card" }, passage ? el("p", { class: "passage" }, passage[1]) : null, el("h2", { class: "prompt", tabindex: "-1" }, passage ? passage[2] : prompt)),
      wrap));
  }

  function done() {
    const { subject, list, right } = round;
    play("win");
    show(subject, [starCount()], el("div", { class: "fit done" },
      el("img", { src: "sun.webp", alt: "" }),
      el("h1", { tabindex: "-1" }, right === list.length ? "Every single one!" : "Nice work!"),
      el("p", { class: "lede" }, "You got " + right + " of " + list.length + "."),
      el("button", { type: "button", class: "wide", onclick: () => start(subject) }, "Play again"),
      el("button", { type: "button", class: "wide soft", onclick: home }, "Pick something else")));
  }

  addEventListener("resize", fit);
  document.fonts?.ready.then(fit);
  native("SplashScreen", "hide");
  home();
})();
