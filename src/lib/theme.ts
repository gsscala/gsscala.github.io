export function toggleTheme(): void {
  const isDark = document.documentElement.classList.contains("dark");
  const next = isDark ? "light" : "dark";
  document.documentElement.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem("theme", next);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new Event("themechange"));
}
