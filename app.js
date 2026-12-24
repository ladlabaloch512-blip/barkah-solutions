/* Barkah Solutions preview. Editable settings: change these values in one place.
   In the final WordPress build these become admin settings, never hardcoded. */
const SITE_SETTINGS = {
  whatsappNumber: "", /* client WhatsApp order number goes here, digits with country code */
  email: "info@barkahsolutions.com",
  company: "Barkah Solutions"
};
document.documentElement.classList.add("js");

/* Header state */
const header = document.querySelector("header.site");
addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 40), { passive: true });

/* Mobile drawer */
const burger = document.querySelector(".burger");
if (burger) burger.addEventListener("click", () => {
  const open = document.body.classList.toggle("menu-open");
  burger.setAttribute("aria-expanded", open);
});
document.querySelectorAll(".drawer a").forEach(a =>
  a.addEventListener("click", () => document.body.classList.remove("menu-open")));

/* Scroll reveal */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* Counters */
const cio = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const end = +e.target.dataset.count, t0 = performance.now();
    const tick = t => {
      const p = Math.min((t - t0) / 1400, 1);
      e.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + (e.target.dataset.suffix || "");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}, { threshold: 0.4 });
document.querySelectorAll("[data-count]").forEach(el => cio.observe(el));

/* Orbit services */
const orbitData = [
  { title: "Packaging Solutions", text: "Boxes, bags and labels that protect your product and carry your brand on every shelf.", feats: ["Custom boxes", "Shopping bags", "Labels and stickers"], img: "assets/hero-packaging.webp" },
  { title: "Corporate Gifts", text: "Gift sets and branded items with your company logo, ready for clients, staff and events.", feats: ["Logo branding", "Gift boxes", "Event giveaways"], img: "assets/corporate-gifts.webp" },
  { title: "Printing Services", text: "Brochures, flyers, cards and company stationery printed clean and delivered on time.", feats: ["Brochures and flyers", "Business cards", "Company profiles"], img: "assets/printing-press.webp" },
  { title: "Complete Brand Supply", text: "One partner for packaging, gifts and printing, so your brand looks the same everywhere.", feats: ["One inquiry", "Matched colours", "Repeat orders"], img: "assets/print-materials.webp" }
];
const orbitNums = document.querySelectorAll(".orbit .num");
if (orbitNums.length) {
  const title = document.getElementById("orbitTitle"), text = document.getElementById("orbitText"),
        feats = document.getElementById("orbitFeats"), img = document.getElementById("orbitImg");
  let current = -1, timer, animating = false;
  const centre = document.querySelector(".orbit .centre");
  const apply = i => {
    title.textContent = orbitData[i].title;
    text.textContent = orbitData[i].text;
    feats.innerHTML = orbitData[i].feats.map(f => `<span>${f}</span>`).join("");
    img.src = orbitData[i].img;
    img.alt = orbitData[i].title;
  };
  const show = i => {
    if (i === current) return;
    if (window.gsap) gsap.killTweensOf([title, text, img, ...feats.children]);
    const first = current === -1;
    current = i;
    orbitNums.forEach((n, j) => n.classList.toggle("on", j === i));
    if (!window.gsap || first) { apply(i); return; }
    animating = true;
    const tl = gsap.timeline({ onComplete: () => { animating = false; } });
    tl.to([title, text], { y: -26, opacity: 0, duration: 0.32, stagger: 0.05, ease: "power2.in" })
      .to(feats.children, { y: -16, opacity: 0, scale: 0.85, duration: 0.25, stagger: 0.04, ease: "power2.in" }, 0)
      .to(img, { opacity: 0.15, scale: 1.14, duration: 0.35, ease: "power2.in" }, 0)
      .add(() => apply(i))
      .fromTo(title, { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: "back.out(1.6)" })
      .fromTo(text, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" }, "-=0.45")
      .fromTo(feats.children, { y: 24, opacity: 0, scale: 0.8 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.09, ease: "back.out(2.2)" }, "-=0.35")
      .fromTo(img, { opacity: 0.15, scale: 1.14 }, { opacity: 1, scale: 1.02, duration: 0.9, ease: "power3.out" }, "-=0.7")
      .to(img, { scale: 1.09, duration: 3.4, ease: "sine.inOut" }, "-=0.2");
  };
  show(0);

  /* Pinned stage: screen stills, scrolling drives the circle.
     Each quarter of scroll brings the next point to the top and highlights it. */
  const orbit = document.querySelector(".orbit");
  let angle = -90;
  const place = () => {
    if (innerWidth < 768) { orbitNums.forEach(n => { n.style.transform = ""; }); return; }
    const r = orbit.offsetWidth / 2;
    orbitNums.forEach((n, i) => {
      const a = (angle + i * 90) * Math.PI / 180;
      const active = i === current;
      n.style.transform = `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) scale(${active ? 1.1 : 1})`;
    });
    const ring = orbit.querySelector(".ring");
    if (ring) ring.style.transform = `rotate(${-angle - 90}deg)`;
  };
  place();
  addEventListener("resize", place);

  let orbitTrigger = null;
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    orbitTrigger = ScrollTrigger.create({
      trigger: "#services",
      start: "top top",
      end: "+=2600",
      pin: true,
      scrub: 0.5,
      anticipatePin: 1,
      onUpdate: self => {
        const p = self.progress;
        angle = -90 - p * 270;
        const active = Math.min(3, Math.round(p * 3));
        if (active !== current) show(active);
        place();
      }
    });
  }
  orbitNums.forEach((n, i) => n.addEventListener("click", () => {
    if (orbitTrigger) {
      const y = orbitTrigger.start + (orbitTrigger.end - orbitTrigger.start) * (i / 3);
      scrollTo({ top: y, behavior: "smooth" });
    } else {
      show(i); angle = -90 - i * 90; place();
    }
  }));
}

/* Testimonial slider */
const ttrack = document.querySelector(".ttrack");
if (ttrack) {
  let idx = 0;
  const perView = () => innerWidth <= 640 ? 1 : innerWidth <= 1024 ? 2 : 3;
  const move = dir => {
    const max = ttrack.children.length - perView();
    idx = Math.max(0, Math.min(idx + dir, max));
    const w = ttrack.children[0].offsetWidth + 24;
    ttrack.style.transform = `translateX(${-idx * w}px)`;
  };
  document.getElementById("tPrev").addEventListener("click", () => move(-1));
  document.getElementById("tNext").addEventListener("click", () => move(1));
  addEventListener("resize", () => move(0));
}

/* FAQ accordion */
document.querySelectorAll(".faq").forEach(f => {
  const btn = f.querySelector("button"), ans = f.querySelector(".ans");
  btn.addEventListener("click", () => {
    const open = f.classList.toggle("open");
    ans.style.maxHeight = open ? ans.scrollHeight + "px" : "0";
    btn.setAttribute("aria-expanded", open);
  });
});

/* Category filters */
const filterBtns = document.querySelectorAll(".filters button");
if (filterBtns.length) {
  filterBtns.forEach(b => b.addEventListener("click", () => {
    filterBtns.forEach(x => x.classList.remove("on"));
    b.classList.add("on");
    const f = b.dataset.filter;
    document.querySelectorAll(".prod").forEach(p =>
      p.classList.toggle("hide", f !== "all" && p.dataset.cat !== f));
  }));
}

/* Inquiry form: sends the inquiry to WhatsApp when the number is set,
   otherwise prepares an email. Nothing is stored by this preview. */
document.querySelectorAll("form.inquiry").forEach(form => {
  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(form);
    const lines = [
      `New inquiry for ${SITE_SETTINGS.company}`,
      `Name: ${d.get("name") || ""}`,
      `Company: ${d.get("company") || ""}`,
      `Phone: ${d.get("phone") || ""}`,
      `Email: ${d.get("email") || ""}`,
      `Interested in: ${d.get("interest") || ""}`,
      `Quantity: ${d.get("quantity") || ""}`,
      `Message: ${d.get("message") || ""}`
    ].join("\n");
    const msg = form.querySelector(".formmsg");
    if (SITE_SETTINGS.whatsappNumber) {
      open(`https://wa.me/${SITE_SETTINGS.whatsappNumber}?text=${encodeURIComponent(lines)}`, "_blank");
      msg.textContent = "Your inquiry is ready in WhatsApp. Please press send there to complete it.";
    } else {
      location.href = `mailto:${SITE_SETTINGS.email}?subject=${encodeURIComponent("Website inquiry - " + (d.get("interest") || ""))}&body=${encodeURIComponent(lines)}`;
      msg.textContent = "Your email app is opening with the inquiry ready. WhatsApp ordering will be connected once the client number is added.";
    }
    msg.classList.add("show");
  });
});

/* WhatsApp float button */
const waFloat = document.querySelector(".wa-float");
if (waFloat) {
  if (SITE_SETTINGS.whatsappNumber) {
    waFloat.href = `https://wa.me/${SITE_SETTINGS.whatsappNumber}?text=${encodeURIComponent("Hello Barkah Solutions, I want to ask about an order.")}`;
    waFloat.target = "_blank"; waFloat.rel = "noopener";
  } else {
    waFloat.href = "contact.html";
  }
}

/* Footer year */
document.querySelectorAll(".year").forEach(el => el.textContent = new Date().getFullYear());

/* Extra animation round: scroll progress, parallax, tilt, back to top */
const progress = document.createElement("div");
progress.className = "progressbar";
document.body.appendChild(progress);
const backTop = document.createElement("button");
backTop.className = "backtop";
backTop.textContent = "↑";
backTop.setAttribute("aria-label", "Back to top");
backTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
document.body.appendChild(backTop);
const heroImg = document.querySelector(".heroimg img");
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
  backTop.classList.toggle("show", scrollY > 700);
  if (heroImg && scrollY < innerHeight) heroImg.style.transform = `scale(1.08) translateY(${scrollY * 0.045}px)`;
}, { passive: true });

if (matchMedia("(hover:hover)").matches) {
  document.querySelectorAll(".card,.catcard,.prod,.step").forEach(el => {
    el.addEventListener("mousemove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `translateY(-7px) perspective(800px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });
}

/* GSAP scroll motion across the site */
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray(".photo img, .catcard img, .prod img").forEach(im => {
    gsap.fromTo(im, { scale: 1.12 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: im, start: "top bottom", end: "bottom top", scrub: 0.6 }
    });
  });
  gsap.utils.toArray(".stat").forEach((el, i) => {
    gsap.from(el, {
      y: 46, opacity: 0, duration: 0.8, delay: i * 0.12, ease: "back.out(1.7)",
      scrollTrigger: { trigger: el, start: "top 88%" }
    });
  });
  gsap.utils.toArray(".cta").forEach(el => {
    gsap.from(el, {
      y: 60, scale: 0.97, opacity: 0.5, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" }
    });
  });
  const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
  heroTl.from(".heroimg", { x: 70, opacity: 0, duration: 1.1 }, 0.25)
        .from(".heroimg .tag", { y: 34, opacity: 0, duration: 0.7, ease: "back.out(2)" }, 0.85);
}
