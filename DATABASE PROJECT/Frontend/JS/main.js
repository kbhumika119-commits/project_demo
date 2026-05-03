document.addEventListener("DOMContentLoaded", () => {
  setActiveNavLink();
  smoothScrollTop();
});

function setActiveNavLink() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".navbar .nav-link");

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPage) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

function smoothScrollTop() {
  const topBtn = document.getElementById("scrollTopBtn");
  if (!topBtn) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 250) {
      topBtn.style.display = "block";
    } else {
      topBtn.style.display = "none";
    }
  });

  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
