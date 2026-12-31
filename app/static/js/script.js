const theme = document.querySelector("#theme-toggle");
const date = document.querySelector("#today");
const moods = document.querySelectorAll("#moods button");
const save = document.querySelector("#save");
const list = document.querySelector("#list");
const heading = document.querySelector("#entry-date");
const calendar = document.querySelector("#calendar");



theme.addEventListener("click", () => {
    document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", document.documentElement.classList.contains("dark") ? "dark" : "light");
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

const record = document.querySelector("#record");

if (record) {
    const icon = record.querySelector("i");
    const label = record.querySelector("span");
    let recorder;

    record.addEventListener("click", async () => {
        if (recorder && recorder.state === "recording") {
            recorder.stop();
            return;
        }
        record.disabled = true;
        try {
            const stream = await navigator.mediaDevices.getUserMedia ({ audio: true });
            const chunks = [];
            recorder = new MediaRecorder(stream);

            recorder.addEventListener("dataavailable", (event) => chunks.push(event.data));

            recorder.addEventListener("stop", () => {
                stream.getTracks().forEach((track) => track.stop());
                record.classList.remove("recording");
                icon.className = "fa-solid fa-microphone";
                label.textContent = "Record";

                const audio = new Blob(chunks, { type: recorder.mimeType });
                console.log("Recorded bytes:", audio.size);
            });

            recorder.start();
            record.classList.add("recording");
            icon.className = "fa-solid fa-stop";
            label.textContent = "Stop";
        } catch(error) {
            console.error(error);
            label.textContent = "Mic unavailable, check permission";
        }
        record.disabled = false;
    });
}

if (list) {
    const log = JSON.parse(localStorage.getItem("entries")) || {};
    const names = Object.keys(log).sort().reverse();
    const older = document.querySelector("#prev");
    const newer = document.querySelector("#next");
    let current = 0;

    names.forEach((day) => {
        const card = document.createElement("a");
        const teaser = log[day].text.slice(0, 200) + "...";
        card.href = "/entry?date=" + day;
        card.textContent = day + " : " + log[day].mood + "\n" + teaser;
        list.append(card);
    });

    const cards = document.querySelectorAll("#list a");

    function show() {
        cards.forEach((card, i) => {
            card.classList.remove("center", "left", "right", "gone-left", "gone-right");
            if (i === current) card.classList.add("center");
            else if (i === current - 1) card.classList.add("left");
            else if (i === current + 1) card.classList.add("right");
            else if (i < current - 1) card.classList.add("gone-left");
            else card.classList.add("gone-right");
        });
        older.disabled = current === 0;
        newer.disabled = current >= names.length - 1;
    }

    older.addEventListener("click", () => {
        current -= 1;
        show();
    });

    newer.addEventListener("click", () => {
        current += 1;
        show();
    });

    show();

    const toast = document.querySelector("#toast");
    const toastClose = document.querySelector("#toast-close");
    if (toast && sessionStorage.getItem("deleted")) {
        sessionStorage.removeItem("deleted");
        toast.classList.remove("hidden");
        const timer = setTimeout(() => toast.classList.add("hidden"), 3000);
        toastClose.addEventListener("click", () => {
            clearTimeout(timer);
            toast.classList.add("hidden");
        });
    }
}


if (heading) {
    const log = JSON.parse(localStorage.getItem("entries")) || {};
    const day = new URLSearchParams(window.location.search).get("date");
    heading.textContent = day;
    document.querySelector("#entry-mood").textContent = log[day].mood;
    document.querySelector("#entry-text").textContent = log[day].text;
    const dates = Object.keys(log).sort();
    const spot = dates.indexOf(day);
    const older = document.querySelector("#prev");
    const newer = document.querySelector("#next");

    older.disabled = spot === 0;
    older.addEventListener("click", () => {
        window.location.href = "/entry?date=" + dates[spot - 1];
    });
    newer.disabled = spot === dates.length - 1;
    newer.addEventListener("click", () => {
        window.location.href = "/entry?date=" +dates[spot+1];
    });
    const remove = document.querySelector("#delete");
    const dialog = document.querySelector("#confirm-delete");
    const cancelBtn = document.querySelector("#cancel-delete");
    const confirmBtn = document.querySelector("#confirm-delete-btn");
    remove.addEventListener("click", () => {
        dialog.showModal();
    });

    cancelBtn.addEventListener("click", () => {
        dialog.close();
    });

    confirmBtn.addEventListener("click", () => {
        delete log[day];
        localStorage.setItem("entries", JSON.stringify(log));
        sessionStorage.setItem("deleted", "1");
        window.location.href = "/journals";
    });
}

const stats = document.createElement("div");
stats.id = "stats";
stats.classList.add("hidden");
document.body.append(stats);

function fillStats() {
    const raw = localStorage.getItem("entries") || "";
    const log = JSON.parse(raw || "{}");
    const keys = Object.keys(log);

    let words = 0;
    keys.forEach((day) => {
        const text = log[day].text.trim();
        if (text) {
            words += text.split(/\s+/).length;
        }
    });

    const bytes = new Blob([raw]).size;
    const ms = Math.round(performance.getEntriesByType("navigation")[0].duration);

    stats.textContent = "Entries: " + keys.length + "\n" + "Words: " + words + "\n" + "Storage: " + bytes + " bytes\n" + "Load time: " + ms + " ms";
}

document.addEventListener("keydown", (event) => {
    if (event.target.tagName === "TEXTAREA") return;
    if (event.key.toLowerCase() === "n") {
        fillStats();
        stats.classList.toggle("hidden");
    }
});



if (calendar) {
    const log = JSON.parse(localStorage.getItem("entries")) || {};
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    document.querySelector("#month").textContent = now.toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric"
    });

    const blanks = new Date(year, month, 1).getDay();
    const days = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < blanks; i++) {
        const empty = document.createElement("div");
        calendar.append(empty);
    }

    for (let day = 1; day <= days; day++) {
        const box = document.createElement("div");
        box.textContent = day;

        const label = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
        if (log[label]) {
            box.classList.add("done");
        }

        calendar.append(box);
    }

    let streak = 0;
    const check = new Date();

    if (!log[check.toLocaleDateString("en-CA")]) {
        check.setDate(check.getDate() - 1);
    }

    while (log[check.toLocaleDateString("en-CA")]) {
        streak += 1;
        check.setDate(check.getDate() - 1);
    }

    document.querySelector("#streak").innerHTML =
        streak === 0
            ? "No streak yet"
            : streak === 1
                ? '<i class="fa-solid fa-fire"></i> 1 day streak'
                : '<i class="fa-solid fa-fire"></i> ' + streak + " day streak";
}