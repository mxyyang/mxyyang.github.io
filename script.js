/* =========================================================
   script.js: complete version
   Includes: mobile menu, footer year, scroll fade-in,
   active nav highlight, swipeable photo stack,
   scrolling tags inside project cards,
   case-study skill tags (copied from the home page cards),
   case-study "on this page" bar
   ========================================================= */

// ---------- Mobile menu toggle ----------
(function () {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", isOpen);
  });

  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );
})();

// ---------- Footer year ----------
(function () {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();

// ---------- Scroll fade-in ----------
(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  const targets = document.querySelectorAll(
    ".hero .container > *, .section-title, .subsection-title, " +
    ".project-card, .mini-card, .skills-grid > div, " +
    ".polaroid-wrap, .about > div:not(.polaroid-wrap) > *, " +
    "#contact .container > *, .experience-intro, .exp-item, " +
    ".case-study > *"
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        observer.unobserve(el);
        el.classList.add("visible");
        const delay = parseFloat(el.style.getPropertyValue("--delay")) || 0;
        setTimeout(() => el.classList.remove("reveal", "visible"), (delay + 0.9) * 1000);
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );

  targets.forEach((el) => {
    const index = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.setProperty("--delay", Math.min(index, 3) * 0.1 + "s");
    el.classList.add("reveal");
    observer.observe(el);
  });
})();

// ---------- Highlight nav link for the section on screen ----------
(function () {
  const links = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const pairs = links
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter((p) => p.section);

  if (!pairs.length) return;

  function setActive(activeSection) {
    pairs.forEach(({ link, section }) => {
      const on = section === activeSection;
      link.classList.toggle("active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  function update() {
    const ordered = pairs
      .slice()
      .sort((a, b) => a.section.offsetTop - b.section.offsetTop);

    const atBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 4;
    if (atBottom) return setActive(ordered[ordered.length - 1].section);

    const line = window.innerHeight * 0.35;
    let current = null;
    ordered.forEach(({ section }) => {
      if (section.getBoundingClientRect().top <= line) current = section;
    });
    setActive(current);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

// ---------- Swipeable photo stack ----------
(function () {
  const stack = document.querySelector(".polaroid-stack");
  if (!stack) return;

  const cards = Array.from(stack.querySelectorAll(".polaroid"));
  if (!cards.length) return;

  const tilts = [0, -6, 5, -3];
  let startX = 0, dx = 0, dragging = false, moved = false;

  function layout(skip) {
    cards.forEach((card, i) => {
      if (card === skip) return;
      card.style.transition = "";
      card.style.zIndex = cards.length - i;
      if (i < 4) {
        card.style.opacity = 1;
        card.style.transform = i === 0
          ? "none"
          : `translate(${i * 4}px, ${i * 4}px) rotate(${tilts[i]}deg)`;
      } else {
        card.style.opacity = 0;
        card.style.transform = "scale(0.9)";
      }
      card.setAttribute("aria-hidden", i === 0 ? "false" : "true");
    });
  }

  function next(dir) {
    if (cards.length < 2) return layout();
    const top = cards[0];
    top.style.transition = "transform 0.35s ease, opacity 0.35s ease";
    top.style.transform = `translateX(${dir > 0 ? 420 : -420}px) rotate(${dir > 0 ? 25 : -25}deg)`;
    top.style.opacity = 0;
    cards.push(cards.shift());
    layout(top);
    setTimeout(() => layout(), 350);
  }

  stack.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".polaroid") !== cards[0]) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    dx = 0;
    cards[0].style.transition = "none";
    stack.setPointerCapture(e.pointerId);
  });

  stack.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    dx = e.clientX - startX;
    if (Math.abs(dx) > 5) moved = true;
    cards[0].style.transform = `translateX(${dx}px) rotate(${dx / 15}deg)`;
  });

  stack.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    if (!moved) next(1);
    else if (Math.abs(dx) > 70) next(dx);
    else layout();
  });

  stack.addEventListener("pointercancel", () => {
    dragging = false;
    layout();
  });

  stack.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "Enter") next(1);
    if (e.key === "ArrowLeft") next(-1);
  });

  layout();
})();

// ---------- Scrolling tags inside project cards ----------
(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return; // tags stay as a normal wrapped row

  const lists = document.querySelectorAll(".project-card .tags, .mini-card .tags");
  if (!lists.length) return;

  const SPEED = 35; // pixels per second; raise for faster scrolling

  const rows = Array.from(lists).map((ul) => {
    const wrap = document.createElement("div");
    wrap.className = "tags-marquee";
    ul.parentNode.insertBefore(wrap, ul);
    wrap.appendChild(ul);
    return { wrap, ul, originals: Array.from(ul.children).map((li) => li.cloneNode(true)) };
  });

  function build() {
    rows.forEach(({ wrap, ul, originals }) => {
      const width = wrap.clientWidth;
      if (!width) return;

      ul.innerHTML = "";
      originals.forEach((li) => ul.appendChild(li.cloneNode(true)));

      let guard = 0;
      while (ul.scrollWidth < width && guard++ < 10) {
        originals.forEach((li) => ul.appendChild(li.cloneNode(true)));
      }

      const setWidth = ul.scrollWidth;
      Array.from(ul.children).forEach((li) => {
        const copy = li.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        ul.appendChild(copy);
      });

      ul.style.animationDuration = Math.max(setWidth / SPEED, 6) + "s";
    });
  }

  build();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 200);
  });
})();

// ---------- Case-study skill tags: copied from the matching card on the home page ----------
(async function () {
  const main = document.querySelector(".case-study");
  if (!main) return;

  // Find the tag list under the title, or create it if it's missing
  let target = main.querySelector(".skill-tags");
  if (!target) {
    const h1 = main.querySelector("h1");
    if (!h1) return;
    target = document.createElement("ul");
    target.className = "skill-tags";
    target.setAttribute("aria-label", "Skills used");
    h1.after(target);
  }

  const clean = (path) =>
    decodeURIComponent((path || "").split(/[?#]/)[0].split("/").pop())
      .replace(/\.html$/i, "")
      .toLowerCase();
  const page = clean(location.pathname);
  const h1Text = ((main.querySelector("h1") || {}).textContent || "").trim().toLowerCase();
  const cardTitle = (card) =>
    ((card.querySelector("h3, h4") || {}).textContent || "").trim().toLowerCase();

  try {
    if (location.protocol === "file:") {
      throw new Error("Browsers block this lookup on files opened from your computer. View the published site or use a local server (python -m http.server).");
    }

    const res = await fetch("../index.html");
    if (!res.ok) throw new Error("Could not load ../index.html (status " + res.status + ")");
    const doc = new DOMParser().parseFromString(await res.text(), "text/html");
    const cards = Array.from(doc.querySelectorAll(".project-card, .mini-card"));

    // Cards whose link points at this page; if several, prefer the one with the same title
    const byLink = cards.filter((c) =>
      Array.from(c.querySelectorAll("a[href]")).some((a) => clean(a.getAttribute("href")) === page)
    );
    const card =
      byLink.find((c) => cardTitle(c) === h1Text) ||
      byLink[0] ||
      cards.find((c) => cardTitle(c) === h1Text);

    if (!card) {
      throw new Error('No card on index.html links to "' + page + '" or is titled "' + h1Text + '".');
    }

    const tags = Array.from(card.querySelectorAll(".tags li"))
      .map((li) => li.textContent.trim())
      .filter(Boolean);
    if (!tags.length) throw new Error("The matching card has no tags.");

    target.innerHTML = "";
    tags.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      target.appendChild(li);
    });
  } catch (err) {
    console.warn("[skill tags]", err.message);
  }
})();
