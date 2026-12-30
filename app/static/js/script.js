const theme = document.querySelector("#theme-toggle");
const date = document.querySelector("#today");
const moods = document.querySelectorAll("#moods button");
const save = document.querySelector("#save");
const list = document.querySelector("#list");
const heading = document.querySelector("#entry-date");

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

if (save) {
    save.addEventListener("click", () => {
        const text = document.querySelector("#entry").value;
        const picked = document.querySelector("#moods button.selected");
        if(!text || !picked){
            save.textContent = "Write and pick a mood first!"
            setTimeout(() =>  save.textContent = "Save", 3000);
            return;
        }
        const log = JSON.parse(localStorage.getItem("entries")) || {};
        const today = new Date().toLocaleDateString("en-CA");
        log[today] = {text: text, mood: picked.dataset.mood, time: Date.now()};
        localStorage.setItem("entries", JSON.stringify(log));
        save.textContent = "Saved!";
        setTimeout(() => save.textContent = "Save", 3000);
    })
}

if (list) {
    const log = JSON.parse(localStorage.getItem("entries")) || {};

    Object.keys(log).sort().reverse().forEach((day) => {
        const card = document.createElement("a");
        const teaser = log[day].text.slice(0, 60) + "...";
        card.href = "/entry?date=" + day;
        card.textContent = day + " : " + log[day].mood + "\n" + teaser;
        list.append(card);
    }
)}


if (heading) {
    const log = JSON.parse(localStorage.getItem("entries")) || {};
    const day = new URLSearchParams(window.location.search).get("date");
    heading.textContent = day;
    document.querySelector("#entry-mood").textContent = log[day].mood;
    document.querySelector("#entry-text").textContent = log[day].text;
}