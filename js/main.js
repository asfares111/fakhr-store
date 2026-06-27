const body = document.body;
const loader = document.querySelector("[data-loader]");
const menuButton = document.querySelector("[data-menu-button]");
const mobileMenu = document.querySelector("[data-mobile-menu]");
const revealItems = document.querySelectorAll(".reveal");
const lazyImages = document.querySelectorAll("[data-lazy]");
const backTop = document.querySelector("[data-back-top]");
const bottomLinks = document.querySelectorAll(".bottom-nav a[href^='#']");
const splashDuration = 2000;
const splashFadeDuration = 620;

body.classList.add("loading");

const hideLoader = () => {
  if (!loader) {
    body.classList.remove("loading");
    return;
  }

  loader.classList.add("is-hiding");
  loader.style.opacity = "0";
  loader.style.pointerEvents = "none";
  body.classList.remove("loading");

  window.setTimeout(() => {
    loader.classList.add("is-hidden");
    loader.style.visibility = "hidden";
  }, splashFadeDuration);
};

const closeMenu = () => {
  menuButton?.classList.remove("is-open");
  menuButton?.setAttribute("aria-expanded", "false");
  mobileMenu?.classList.remove("is-open");
  body.classList.remove("menu-open");
};

const toggleMenu = () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.classList.toggle("is-open", !isOpen);
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  mobileMenu.classList.toggle("is-open", !isOpen);
  body.classList.toggle("menu-open", !isOpen);
};

const setLoaded = (image) => {
  image.closest(".image-shell")?.classList.add("is-loaded");
};

const loadImage = (image) => {
  const src = image.dataset.src;

  if (src && image.src !== src) {
    image.src = src;
  }

  if (image.complete && image.naturalWidth > 0) {
    setLoaded(image);
    return;
  }

  image.addEventListener("load", () => setLoaded(image), { once: true });
};

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

const imageObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        loadImage(entry.target);
        imageObserver.unobserve(entry.target);
      }
    });
  },
  { rootMargin: "320px 0px" }
);

const updateScrollState = () => {
  backTop?.classList.toggle("is-visible", window.scrollY > 520);

  let activeId = "home";
  document.querySelectorAll("main section[id], main#home").forEach((section) => {
    const rect = section.getBoundingClientRect();
    if (rect.top <= 160) {
      activeId = section.id || "home";
    }
  });

  bottomLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
  });
};

menuButton?.addEventListener("click", toggleMenu);

mobileMenu?.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    closeMenu();
  }
});

backTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

revealItems.forEach((item) => revealObserver.observe(item));
lazyImages.forEach((image) => {
  image.addEventListener("load", () => setLoaded(image));

  if (image.complete && image.naturalWidth > 0) {
    setLoaded(image);
  }

  imageObserver.observe(image);
});

window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("load", () => {
  lazyImages.forEach((image) => {
    if (image.getBoundingClientRect().top < window.innerHeight + 320) {
      loadImage(image);
    }
  });

  updateScrollState();
});

window.setTimeout(hideLoader, splashDuration);
updateScrollState();
