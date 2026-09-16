export function showView(viewId) {
  document.querySelectorAll(".page-view").forEach((view) => {
    view.classList.remove("active");
  });

  const selectedView = document.getElementById(viewId);

  if (!selectedView) {
    console.error(`Página "${viewId}" não encontrada.`);
    return;
  }

  selectedView.classList.add("active");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

export function setupNavigation() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      showView(button.dataset.view);
    });
  });
}
