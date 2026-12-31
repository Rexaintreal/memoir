const theme = document.querySelector("#theme-toggle");
const date = document.querySelector("#today");
const moods = document.querySelectorAll("#moods button");
const save = document.querySelector("#save");
const record = document.querySelector("#record");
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

let transcriberPromise;

function showStatus(message, percent, busy) {
    document.querySelector("#voice-status").classList.toggle("busy", Boolean(busy));
    const bar = document.querySelector("#voice-progress");
    document.querySelector("#voice-status").hidden = !message;
    document.querySelector("#voice-text").textContent = message;
    bar.hidden = percent === undefined;
    if (percent !== undefined) bar.value = percent;
}

function loadTranscriber() {
    if (transcriberPromise) return transcriberPromise;

    const downloaded = localStorage.getItem("voiceModelReady");
    const files = {};
    let shown = 0;
    showStatus(downloaded ? "Loading voice model..." : "Downloading voice model (one time only)...", downloaded ? undefined : 0);

    transcriberPromise = import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1")
        .then(({ pipeline }) => pipeline("automatic-speech-recognition", "onnx-community/whisper-tiny.en", {
            dtype: { encoder_model: "fp32", decoder_model_merged: "q4" },
            progress_callback: (info) => {
                if (downloaded || info.status !== "progress" || !info.file.endsWith(".onnx")) return;
                files[info.file] = info;
                const all = Object.values(files);
                const loaded = all.reduce((sum, f) => sum + f.loaded, 0);
                const total = all.reduce((sum, f) => sum + f.total, 0);
                shown = Math.max(shown, Math.round((loaded / total) * 100));
                showStatus("Downloading voice model (one time only): " + shown + "%", shown);
            }
        }))
        .then((transcriber) => {
            localStorage.setItem("voiceModelReady", "1");
            return transcriber;
        })
        .catch((error) => {
            transcriberPromise = null;
            throw error;
        });
    return transcriberPromise;
}

async function transcribe(blob) {
    const context = new AudioContext({ sampleRate: 16000 });
    const decoded = await context.decodeAudioData(await blob.arrayBuffer());
    await context.close();

    const samples = decoded.getChannelData(0);
    const peak = samples.reduce((max, s) => Math.max(max, Math.abs(s)), 0);
    console.log("Loudest point:", peak);
    if (peak < 0.01) return "";

    const transcriber = await loadTranscriber();
    showStatus("Turning your speech into text...", undefined, true);
    await new Promise((resolve) => setTimeout(resolve, 50));

    const result = await transcriber(samples, {
        chunk_length_s: 30,
        stride_length_s: 5,
        no_repeat_ngram_size: 3
    });
    return result.text.trim();
}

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
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const chunks = [];
            recorder = new MediaRecorder(stream);

            recorder.addEventListener("dataavailable", (event) => chunks.push(event.data));

            recorder.addEventListener("stop", async () => {
                stream.getTracks().forEach((track) => track.stop());
                record.classList.remove("recording");
                icon.className = "fa-solid fa-microphone";
                label.textContent = "Record";
                record.disabled = true;

                try {
                    const text = await transcribe(new Blob(chunks, { type: recorder.mimeType }));
                    if (text) {
                        const box = document.querySelector("#entry");
                        box.value += (box.value ? " " : "") + text;
                        showStatus("");
                    } else {
                        showStatus("I couldn't hear anything. Check your microphone and try again.");
                    }
                } catch (error) {
                    console.error(error);
                    showStatus("Couldn't turn that into text. Check your connection and try again.");
                }
                record.disabled = false;
            });

            recorder.start();
            record.classList.add("recording");
            icon.className = "fa-solid fa-stop";
            label.textContent = "Stop";
            showStatus("Recording... click Stop when you're done.");
        } catch (error) {
            console.error(error);
            showStatus("Mic unavailable. Check the browser's microphone permission.");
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
    const moodCount = {};

    keys.forEach((day) => {
        const text = log[day].text.trim();
        if (text) {
            words += text.split(/\s+/).length;
        }
        const mood = log[day].mood || "unknown";
        moodCount[mood] = (moodCount[mood] || 0) + 1;
    });

    const bytes = new Blob([raw]).size;
    const ms = Math.round(performance.getEntriesByType("navigation")[0].duration);

    const moodEntries = Object.entries(moodCount).sort((a, b) => b[1] - a[1]);
    const moodRows = moodEntries.map(([mood, count]) => {
        const pct = keys.length ? Math.round((count / keys.length) * 100) : 0;
        return `
            <div class="stat-bar-row">
                <span class="stat-label">${mood}</span>
                <div class="stat-track"><div class="stat-fill" style="width: ${pct}%"></div></div>
                <span class="stat-val">${count}</span>
            </div>
        `;
    }).join("");

    const last7 = [];
    let maxWords = 1;
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toLocaleDateString("en-CA");
        const dayText = log[key] ? log[key].text.trim() : "";
        const dayWords = dayText ? dayText.split(/\s+/).length : 0;
        maxWords = Math.max(maxWords, dayWords);
        last7.push({
            label: d.toLocaleDateString("en-GB", { weekday: "narrow" }),
            words: dayWords
        });
    }

    const weekBars = last7.map((d) => {
        const h = d.words ? Math.max(12, Math.round((d.words / maxWords) * 100)) : 4;
        return `
            <div class="spark-col" title="${d.words} words">
                <div class="spark-bar" style="height: ${h}%; opacity: ${d.words ? 1 : 0.2}"></div>
                <span>${d.label}</span>
            </div>
        `;
    }).join("");

    stats.innerHTML = `
        <div class="stats-grid">
            <div><strong>${keys.length}</strong><span>Entries</span></div>
            <div><strong>${words}</strong><span>Words</span></div>
            <div><strong>${bytes}B</strong><span>Storage</span></div>
            <div><strong>${ms}ms</strong><span>Load</span></div>
        </div>
        <div class="stats-section">
            <div class="stats-title">Moods</div>
            ${moodRows || '<div class="stats-empty">No entries yet</div>'}
        </div>
        <div class="stats-section">
            <div class="stats-title">Last 7 days (words)</div>
            <div class="sparkline">${weekBars}</div>
        </div>
    `;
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

const profile = document.querySelector("#profile");

if (profile) {
    const log = JSON.parse(localStorage.getItem("entries")) || {};
    const days = Object.keys(log).sort();

    let words = 0;
    const moodCount = {};
    let longest = 0;
    let run = 0;

    days.forEach((day, i) => {
        words += (log[day].text.match(/\S+/g) || []).length;
        moodCount[log[day].mood] = (moodCount[log[day].mood] || 0) + 1;
        const followsOn = i > 0 && Date.parse(day) - Date.parse(days[i - 1]) === 86400000;
        run = followsOn ? run + 1 : 1;
        longest = Math.max(longest, run);
    });

    let streak = 0;
    const check = new Date();
    if (!log[check.toLocaleDateString("en-CA")]) check.setDate(check.getDate() - 1);
    while (log[check.toLocaleDateString("en-CA")]) {
        streak +=1;
        check.setDate(check.getDate() -1);
    }

    const topMood = Object.keys(moodCount).sort((a, b) => moodCount[b] - moodCount[a])[0];

    const items = [
        ["Entries", days.length],
        ["Words written", words],
        ["Words per entry", days.length ? Math.round(words / days.length) : 0],
        ["Current streak", streak],
        ["Longest streak", longest],
        ["Top mood", topMood || "None yet"]
    ];

    items.forEach(([name, value]) => {
        const card = document.createElement("div");
        const number = document.createElement("strong");
        const caption = document.createElement("span");
        number.textContent = value;
        caption.textContent = name;
        card.append(number, caption);
        profile.append(card);
    });
}