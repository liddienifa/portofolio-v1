const slides = Array.from(document.querySelectorAll(".slide"));
const chapterLinks = Array.from(document.querySelectorAll(".chapter-link"));
const currentSlideNum = document.getElementById("currentSlideNum");
const prevSlideBtn = document.getElementById("prevSlideBtn");
const nextSlideBtn = document.getElementById("nextSlideBtn");
const progressBar = document.getElementById("progressBar");
const continueBtn = document.getElementById("continueBtn");

const openChaptersBtn = document.getElementById("openChaptersBtn");
const closeChaptersBtn = document.getElementById("closeChaptersBtn");
const sidebar = document.getElementById("chaptersSidebar");
const backdrop = document.getElementById("sidebarBackdrop");

let activeIndex = 0;

function pad2(n) {
  return String(n).padStart(2, "0");
}

function setActiveSlide(index) {
  activeIndex = Math.max(0, Math.min(slides.length - 1, index));
  currentSlideNum.textContent = pad2(activeIndex + 1);
  prevSlideBtn.disabled = activeIndex === 0;
  nextSlideBtn.disabled = activeIndex === slides.length - 1;

  const activeId = slides[activeIndex].id;
  chapterLinks.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.target === activeId);
  });
}

function goToSlide(index) {
  const targetIndex = Math.max(0, Math.min(slides.length - 1, index));
  slides[targetIndex].scrollIntoView({ behavior: "smooth", block: "start" });
  setActiveSlide(targetIndex);
}

function updateProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  progressBar.style.width = `${Math.max(6.25, ratio * 100)}%`;
}

function openSidebar() {
  sidebar.classList.add("is-open");
  sidebar.setAttribute("aria-hidden", "false");
  openChaptersBtn.setAttribute("aria-expanded", "true");
  backdrop.hidden = false;
}

function closeSidebar() {
  sidebar.classList.remove("is-open");
  sidebar.setAttribute("aria-hidden", "true");
  openChaptersBtn.setAttribute("aria-expanded", "false");
  backdrop.hidden = true;
}

// Observe visible slide on scroll
const observer = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    if (visible.length > 0) {
      const idx = slides.indexOf(visible[0].target);
      if (idx !== -1) setActiveSlide(idx);
    }
  },
  { threshold: [0.35, 0.55, 0.75] }
);

slides.forEach((slide) => observer.observe(slide));

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

prevSlideBtn.addEventListener("click", () => goToSlide(activeIndex - 1));
nextSlideBtn.addEventListener("click", () => goToSlide(activeIndex + 1));
continueBtn.addEventListener("click", () => goToSlide(1));

openChaptersBtn.addEventListener("click", openSidebar);
closeChaptersBtn.addEventListener("click", closeSidebar);
backdrop.addEventListener("click", closeSidebar);

chapterLinks.forEach((btn, idx) => {
  btn.addEventListener("click", () => {
    closeSidebar();
    goToSlide(idx);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
    closeSidebar();
  } else if (event.key === "ArrowRight" || event.key === "PageDown") {
    event.preventDefault();
    goToSlide(activeIndex + 1);
  } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
    event.preventDefault();
    goToSlide(activeIndex - 1);
  }
});

setActiveSlide(0);
updateProgress();
