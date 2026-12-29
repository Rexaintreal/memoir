const theme = document.querySelector("#theme-toggle");
const date = document.querySelector("#today");

theme.addEventListener("click", () => {
    document.documentElement.classList.toggle("dark");
});

if (date) {
    const day = new Date();
    date.textContent = day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month:"long" });
}