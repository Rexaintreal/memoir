const theme = document.querySelector("#theme-toggle");
const date = document.querySelector("#today");
const moods = document.querySelectorAll("#moods button");

theme.addEventListener("click", () => {
    document.documentElement.classList.toggle("dark");
});

if (date) {
    const day = new Date();
    date.textContent = day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month:"long" });
}

moods.forEach((currentMood) => {
    currentMood.addEventListener("click", () => {
        moods.forEach((oldMood) => oldMood.classList.remove("selected"));
        currentMood.classList.add("selected")
    })
})