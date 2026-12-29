const theme = document.querySelector("#theme-toggle");

theme.addEventListener("click", () => {
    document.documentElement.classList.toggle("dark");
});