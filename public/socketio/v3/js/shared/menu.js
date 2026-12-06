export function initializeMenu(activePage) {
  document.querySelectorAll("[data-open-page]").forEach((link) => {
    const page = link.dataset.openPage;
    link.classList.toggle("active", page === activePage);
    link.setAttribute("aria-current", page === activePage ? "page" : "false");
    link.addEventListener("click", (event) => {
      event.preventDefault();
      window.open(link.href, `carecall-${page}`, "noopener");
    });
  });
}
