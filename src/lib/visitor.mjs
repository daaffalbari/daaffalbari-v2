// These functions also run verbatim in the static Pages bundle.
export function suggestions() {
  const visible = [...document.querySelectorAll(".cover, .chapter, [data-context]")]
    .filter((el) => {
      const box = el.getBoundingClientRect();
      return box.top <= innerHeight * 0.47 && box.bottom > innerHeight * 0.47;
    })
    .at(-1);
  const project = location.pathname.match(/\/work\/([^/]+)/)?.[1];
  const context = project || visible?.dataset.context || visible?.id;
  const work = [
    "What has Daffa built?",
    "Daffa helped build an agent workspace that turns a brief into an app, a social research tool and an assistant for farmers.",
    "#work",
  ];
  const career = [
    "What’s Daffa’s strongest engineering experience?",
    "At PT. Indonesia Indicator, Daffa works on the backend, agent runtime and live updates that take a build from a brief to a working preview.",
    "#indicator",
  ];
  const contact = [
    "Is Daffa available for collaboration?",
    "Daffa welcomes conversations about full-time roles, contracts and advisory work. Email him to check timing.",
    "#contact",
  ];
  const research = [
    "Explain the SociaLabs research in simple terms.",
    "SociaLabs helps people check what a group actually said. It finds relevant posts first, then uses those passages to support an answer.",
    "work/socialabs",
  ];
  const awards = [
    "Tell me about the Imagine Cup project.",
    "Agrimate reached the international Top 20 in 2024. Daffa worked on crop disease detection, planting recommendations and price prediction.",
    "work/agrimate",
  ];
  const choices = {
    "prompt-to-product-agent-platform": [
      "How does the app-building agent recover from failures?",
      "After a dropped connection, the workspace can check the saved run history and files to see what finished before retrying.",
      "work/prompt-to-product-agent-platform",
    ],
    socialabs: research,
    notes: research,
    playground: research,
    about: career,
    story: career,
    agrimate: awards,
    achievements: awards,
    contact,
  };
  const title = document.querySelector(".case-title")?.textContent.trim();
  const lede = document.querySelector(".case-lede")?.textContent.trim();
  const first =
    (Object.hasOwn(choices, context) && choices[context]) ||
    (title && lede ? ["What does " + title + " do?", lede, "#work"] : work);
  return [...new Set([first, work, career, contact, research])].slice(0, 3);
}

export function bindVisitors(endpoint) {
  const controller = new AbortController();
  const { signal } = controller;
  const teaser = document.querySelector(".challenge");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let timer;
  if (teaser) {
    const eyes = teaser.querySelector(".machine-eyes");
    window.addEventListener(
      "pointermove",
      (event) => {
        if (reduce.matches || event.pointerType !== "mouse") return;
        const box = teaser.querySelector("svg").getBoundingClientRect();
        if (box.bottom < 0) return;
        const x = (event.clientX - box.left - box.width / 2) / 120;
        const y = (event.clientY - box.top - box.height / 2) / 120;
        const scale = Math.max(1, Math.hypot(x, y));
        eyes.style.setProperty("--look-x", (12 * x) / scale + "px");
        eyes.style.setProperty("--look-y", (9 * y) / scale + "px");
      },
      { signal, passive: true },
    );
    teaser.addEventListener(
      "click",
      (e) => {
        if (
          reduce.matches ||
          !e.detail ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.altKey ||
          e.shiftKey ||
          e.defaultPrevented
        )
          return;
        e.preventDefault();
        teaser.classList.add("crashed");
        clearTimeout(timer);
        timer = setTimeout(() => location.assign(teaser.href), 260);
      },
      { signal },
    );
    window.addEventListener("pageshow", () => teaser.classList.remove("crashed"), { signal });
  }

  function revealTarget() {
    if (location.hash.startsWith("#topic-")) {
      const view = document.querySelector('input[aria-controls="project-view-panel-2"]');
      const topic = document.getElementById(location.hash.slice(1));
      if (view && !view.checked && topic) {
        view.click();
        topic.scrollIntoView();
      }
    }
    if (location.hash === "#bangkit" || location.hash === "#indicator") {
      const fold = document.getElementById(location.hash.slice(1))?.querySelector(".fold");
      if (fold) fold.open = true;
    }
  }
  revealTarget();
  window.addEventListener("hashchange", revealTarget, { signal });

  // No identifiers, query text, chat messages or full URLs.
  const privateMode = navigator.doNotTrack === "1" || navigator.globalPrivacyControl;
  function count(event) {
    if (privateMode) return;
    try {
      const key = "notebook.counts";
      const totals = JSON.parse(localStorage.getItem(key) || "{}");
      totals[event] = (totals[event] || 0) + 1;
      localStorage.setItem(key, JSON.stringify(totals));
    } catch {
      /* Storage can be blocked independently of networking. */
    }
    if (endpoint)
      fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        keepalive: true,
        body: event,
      }).catch(() => {});
  }
  document.addEventListener(
    "notebook-game",
    (e) => {
      if (["start", "finish"].includes(e.detail)) count("game." + e.detail);
    },
    { signal },
  );
  document.addEventListener(
    "change",
    (e) => {
      if (e.target.name === "project-view") {
        const view = ["featured", "map", "directory"][e.target.getAttribute("aria-controls").slice(-1)];
        if (view) count("view." + view);
      }
    },
    { signal },
  );
  document.addEventListener(
    "click",
    (e) => {
      const link = e.target.closest("a");
      if (!link) return;
      const source =
        link.closest(".cover, .chapter")?.id ||
        (link.closest(".case-page") ? "case" : link.closest("footer") ? "footer" : "nav");
      const slug = link.pathname.match(/\/work\/([a-z0-9-]+)\/?(?:index.html)?$/)?.[1];
      if (slug && link.origin === location.origin) count("project." + slug);
      else if (link.pathname.endsWith("/daffa-albari-resume.pdf")) count("resume." + source);
      else if (link.protocol === "mailto:") count("email." + source);
      else if (link.hash === "#contact") count("contact." + source);
      else if (link.matches(".challenge, .game-invite")) count("invite." + source);
    },
    { signal },
  );
  if (teaser && !privateMode) {
    count("home.open");
    let next = 25;
    window.addEventListener(
      "scroll",
      () => {
        const height = document.documentElement.scrollHeight - innerHeight;
        while (next <= 100 && scrollY + 1 >= (height * next) / 100) {
          count("depth." + next);
          next += 25;
        }
      },
      { signal, passive: true },
    );
  }
  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}
