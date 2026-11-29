(() => {
  const body = document.body;
  const themeButtons = document.querySelectorAll("[data-theme-choice]");
  const savedTheme = localStorage.getItem("artemis-theme");
  const validThemes = ["dark", "light", "silver"];

  function applyTheme(theme) {
    if (!validThemes.includes(theme)) return;
    body.dataset.theme = theme;
    themeButtons.forEach((button) => {
      const selected = button.dataset.themeChoice === theme;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    localStorage.setItem("artemis-theme", theme);
  }

  applyTheme(savedTheme || "dark");
  themeButtons.forEach((button) => {
    button.addEventListener("click", () => applyTheme(button.dataset.themeChoice));
  });

  document.getElementById("dismissNotice")?.addEventListener("click", () => {
    document.querySelector(".notice")?.remove();
  });

  document.getElementById("refreshButton")?.addEventListener("click", (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    button.innerHTML = "<span>✓</span> Preview refreshed";
    window.setTimeout(() => {
      button.disabled = false;
      button.innerHTML = "<span>↻</span> Refresh preview";
    }, 1300);
  });

  document.getElementById("mobileMenu")?.addEventListener("click", () => {
    document.getElementById("sidebar")?.classList.toggle("open");
  });
  document.querySelectorAll(".nav-item:not(.disabled)").forEach((link) => {
    link.addEventListener("click", () => {
      document.getElementById("sidebar")?.classList.remove("open");
      document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
      link.classList.add("active");
    });
  });
})();