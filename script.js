const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav-links");

menuButton?.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  menuButton.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  navigation?.classList.toggle("is-open", !isExpanded);
});

navigation?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open navigation menu");
    navigation.classList.remove("is-open");
  });
});

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());

const header = document.querySelector(".site-header");
const scrollProgress = document.querySelector(".scroll-progress");
const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')]
  .map((link) => ({ link, section: link.hash ? document.querySelector(link.hash) : null }))
  .filter((item) => item.section);
if (header || scrollProgress) {
  let scrollTicking = false;
  const updateScrollUI = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    if (scrollProgress) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
      scrollProgress.style.transform = `scaleX(${progress.toFixed(4)})`;
      scrollProgress.classList.toggle("is-active", progress > 0.004);
    }
    if (navLinks.length) {
      const probe = window.innerHeight * 0.45;
      let activeLink = null;
      navLinks.forEach(({ section }) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom >= probe) activeLink = section;
      });
      navLinks.forEach(({ link, section }) => {
        const isCurrent = section === activeLink;
        link.classList.toggle("is-current", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    scrollTicking = false;
  };

  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });

  window.addEventListener("resize", updateScrollUI, { passive: true });
  updateScrollUI();
}

const heroArt = document.querySelector(".hero-art");
const finePointer = window.matchMedia("(pointer: fine)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (heroArt && finePointer && !reduceMotion) {
  let pointerX = 0;
  let pointerY = 0;
  let pointerTicking = false;
  const applyParallax = () => {
    heroArt.style.setProperty("--px", pointerX.toFixed(3));
    heroArt.style.setProperty("--py", pointerY.toFixed(3));
    pointerTicking = false;
  };

  heroArt.addEventListener("pointermove", (event) => {
    const rect = heroArt.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) / rect.width - 0.5;
    pointerY = (event.clientY - rect.top) / rect.height - 0.5;
    if (!pointerTicking) {
      pointerTicking = true;
      window.requestAnimationFrame(applyParallax);
    }
  });

  heroArt.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    if (!pointerTicking) {
      pointerTicking = true;
      window.requestAnimationFrame(applyParallax);
    }
  });
}

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}