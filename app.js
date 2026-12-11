const WORDS = [
  {
    word: "serendipity",
    pos: "noun",
    phonetic: "/ˌser.ənˈdɪp.ə.ti/",
    definition: "Finding something valuable or delightful unexpectedly and without searching for it.",
    example: "Finding that rare book in a quiet corner shop was pure serendipity."
  },
  {
    word: "ephemeral",
    pos: "adjective",
    phonetic: "/ɪˈfem.ər.əl/",
    definition: "Lasting for a very short time.",
    example: "Morning mist over the valley is brief and ephemeral."
  },
  {
    word: "candid",
    pos: "adjective",
    phonetic: "/ˈkæn.dɪd/",
    definition: "Truthful, straightforward, and free from pretense.",
    example: "She gave a candid answer about what went wrong during the rehearsal."
  },
  {
    word: "resilient",
    pos: "adjective",
    phonetic: "/rɪˈzɪl.jənt/",
    definition: "Able to recover quickly from setbacks, strain, or change.",
    example: "Coastal grasses are resilient against strong ocean winds."
  },
  {
    word: "lucid",
    pos: "adjective",
    phonetic: "/ˈluː.sɪd/",
    definition: "Expressed clearly; easy to understand.",
    example: "The professor offered a lucid explanation of a difficult theorem."
  },
  {
    word: "quixotic",
    pos: "adjective",
    phonetic: "/kwɪkˈsɒt.ɪk/",
    definition: "Exceedingly idealistic and unrealistic, often in a romantic or noble way.",
    example: "He chased a quixotic plan to restore the old lighthouse single-handedly."
  },
  {
    word: "frugal",
    pos: "adjective",
    phonetic: "/ˈfruː.ɡəl/",
    definition: "Sparing or economical with money and resources.",
    example: "Their frugal habits helped them save for a year abroad."
  },
  {
    word: "tenacious",
    pos: "adjective",
    phonetic: "/tɪˈneɪ.ʃəs/",
    definition: "Holding firm to a purpose or belief; persistent and determined.",
    example: "A tenacious editor checked every citation before print."
  },
  {
    word: "ambiguous",
    pos: "adjective",
    phonetic: "/æmˈbɪɡ.ju.əs/",
    definition: "Open to more than one interpretation; not exact.",
    example: "The wording of the message was ambiguous, so we asked for clarity."
  },
  {
    word: "nuance",
    pos: "noun",
    phonetic: "/ˈnjuː.ɑːns/",
    definition: "A subtle difference in meaning, tone, expression, or shade.",
    example: "Translation often tests how well you catch a sentence’s nuance."
  },
  {
    word: "pragmatic",
    pos: "adjective",
    phonetic: "/præɡˈmæt.ɪk/",
    definition: "Practical and sensible rather than guided by theory or emotion.",
    example: "They took a pragmatic approach and started with the simplest fix."
  },
  {
    word: "eloquent",
    pos: "adjective",
    phonetic: "/ˈel.ə.kwənt/",
    definition: "Fluent, persuasive, and expressive in speaking or writing.",
    example: "Her closing remarks were brief yet deeply eloquent."
  },
  {
    word: "wary",
    pos: "adjective",
    phonetic: "/ˈweə.ri/",
    definition: "Cautious and alert to potential trouble or risk.",
    example: "Be wary of shortcuts that skip basic verification."
  },
  {
    word: "concise",
    pos: "adjective",
    phonetic: "/kənˈsaɪs/",
    definition: "Giving a lot of information clearly and briefly without extra words.",
    example: "A concise summary respects the reader’s time."
  }
];

const STORAGE_KEY = "oracle8_daily_state_v1";

const eightBall = document.getElementById("eightBall");
const ballWindow = document.getElementById("ballWindow");
const windowContent = document.getElementById("windowContent");
const windowSub = document.getElementById("windowSub");
const stageHint = document.getElementById("stageHint");
const todayPill = document.getElementById("todayPill");

const definitionCard = document.getElementById("definitionCard");
const posBadge = document.getElementById("posBadge");
const phoneticText = document.getElementById("phoneticText");
const lockStatus = document.getElementById("lockStatus");
const definitionText = document.getElementById("definitionText");
const exampleText = document.getElementById("exampleText");
const nextWordCountdown = document.getElementById("nextWordCountdown");

const speakAllBtn = document.getElementById("speakAllBtn");
const speakAllLabel = document.getElementById("speakAllLabel");
const audioBar = document.getElementById("audioBar");
const audioChips = document.querySelectorAll(".audio-chip");

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatReadableDate(date = new Date()) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
}

function hashDateKey(dateKey) {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function getWordForDateKey(dateKey) {
  const index = hashDateKey(dateKey) % WORDS.length;
  return WORDS[index];
}

function loadSavedState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveRevealedDate(dateKey) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ revealedDate: dateKey }));
  } catch {
    // Ignore storage quota/private mode errors
  }
}

/* Text-to-Speech Voice Engine (English) */
let preferredEnglishVoice = null;
let activeSpeechMode = null;
let speechRunId = 0;

function pickBestEnglishVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  return (
    voices.find((v) => v.lang === "en-US" && /natural|neural|google|samantha|aria|jenny/i.test(v.name)) ||
    voices.find((v) => v.lang === "en-US") ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en-")) ||
    null
  );
}

if ("speechSynthesis" in window) {
  preferredEnglishVoice = pickBestEnglishVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    preferredEnglishVoice = pickBestEnglishVoice();
  };
}

function resetSpeechUI() {
  activeSpeechMode = null;
  speakAllBtn.classList.remove("is-speaking");
  speakAllLabel.textContent = "Listen";
  audioChips.forEach((chip) => chip.classList.remove("is-speaking"));
}

function stopSpeech() {
  speechRunId += 1;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  resetSpeechUI();
}

function setSpeakingUI(mode) {
  activeSpeechMode = mode;
  speakAllBtn.classList.toggle("is-speaking", mode === "all");
  speakAllLabel.textContent = mode === "all" ? "Stop" : "Listen";
  audioChips.forEach((chip) => {
    chip.classList.toggle("is-speaking", chip.dataset.speak === mode);
  });
}

function speakSequence(segments, mode) {
  if (!("speechSynthesis" in window)) {
    stageHint.textContent = "Your browser does not support built-in voice playback.";
    return;
  }

  if (activeSpeechMode === mode) {
    stopSpeech();
    return;
  }

  stopSpeech();
  const currentRun = ++speechRunId;
  setSpeakingUI(mode);

  const voice = preferredEnglishVoice || pickBestEnglishVoice();
  let index = 0;

  function speakNext() {
    if (currentRun !== speechRunId) return;
    if (index >= segments.length) {
      resetSpeechUI();
      return;
    }

    const segment = segments[index++];
    const utterance = new SpeechSynthesisUtterance(segment.text);
    utterance.lang = "en-US";
    utterance.rate = segment.rate ?? 0.94;
    utterance.pitch = 1.0;
    if (voice) utterance.voice = voice;

    utterance.onend = () => {
      if (currentRun !== speechRunId) return;
      window.setTimeout(speakNext, segment.pauseAfter ?? 280);
    };

    utterance.onerror = () => {
      if (currentRun === speechRunId) {
        resetSpeechUI();
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  speakNext();
}

function handleSpeakRequest(mode) {
  const entry = getWordForDateKey(activeDateKey);
  if (!entry) return;

  if (mode === "word") {
    speakSequence([{ text: entry.word, rate: 0.88, pauseAfter: 0 }], "word");
  } else if (mode === "definition") {
    speakSequence([{ text: entry.definition, rate: 0.95, pauseAfter: 0 }], "definition");
  } else if (mode === "example") {
    speakSequence([{ text: entry.example, rate: 0.94, pauseAfter: 0 }], "example");
  } else {
    speakSequence(
      [
        { text: entry.word, rate: 0.88, pauseAfter: 420 },
        { text: `${entry.pos}. ${entry.definition}`, rate: 0.95, pauseAfter: 450 },
        { text: `Example: ${entry.example}`, rate: 0.94, pauseAfter: 0 }
      ],
      "all"
    );
  }
}

let isAnimating = false;
let activeDateKey = getLocalDateKey();

function renderLockedState() {
  stopSpeech();
  ballWindow.classList.remove("ball-window--active");
  windowContent.className = "window-prompt";
  windowContent.textContent = "Shake / Tap";
  windowSub.textContent = "1 word / day";
  windowSub.hidden = false;

  stageHint.textContent = "Tap the orb or shake your device to reveal today’s locked word.";
  definitionCard.classList.add("card--locked");
  posBadge.textContent = "daily entry";
  phoneticText.textContent = "";
  lockStatus.textContent = "Unrevealed";
  definitionText.textContent = "Shake or tap the Magic 8-Ball above to unlock today’s word and definition. Once revealed, it stays locked until tomorrow.";
  exampleText.hidden = true;
  exampleText.textContent = "";

  speakAllBtn.hidden = true;
  audioBar.hidden = true;

  eightBall.setAttribute("aria-label", "Shake or tap the Magic 8-Ball to reveal today's word");
}

function renderRevealedState(entry, animate = false) {
  ballWindow.classList.add("ball-window--active");
  windowContent.className = animate ? "window-word word-reveal" : "window-word";
  windowContent.textContent = entry.word;
  windowSub.hidden = true;

  stageHint.textContent = "Today’s word is locked in. Come back tomorrow for a new one.";
  definitionCard.classList.remove("card--locked");
  posBadge.textContent = entry.pos;
  phoneticText.textContent = entry.phonetic;
  lockStatus.textContent = "Locked for today";
  definitionText.textContent = entry.definition;
  exampleText.hidden = !entry.example;
  exampleText.textContent = entry.example ? `“${entry.example}”` : "";

  const supportsSpeech = "speechSynthesis" in window;
  speakAllBtn.hidden = !supportsSpeech;
  audioBar.hidden = !supportsSpeech;

  eightBall.setAttribute("aria-label", `Today's word is ${entry.word}. Locked until tomorrow.`);
}

function syncToCurrentDay() {
  const nowKey = getLocalDateKey();
  todayPill.textContent = formatReadableDate(new Date());

  if (nowKey !== activeDateKey) {
    activeDateKey = nowKey;
  }

  const todayEntry = getWordForDateKey(activeDateKey);
  const saved = loadSavedState();

  if (saved.revealedDate === activeDateKey) {
    renderRevealedState(todayEntry, false);
  } else if (!isAnimating) {
    renderLockedState();
  }
}

function revealToday(withShake = true) {
  const nowKey = getLocalDateKey();
  activeDateKey = nowKey;
  const todayEntry = getWordForDateKey(nowKey);
  const saved = loadSavedState();

  if (saved.revealedDate === nowKey) {
    renderRevealedState(todayEntry, false);
    return;
  }

  if (isAnimating) return;
  isAnimating = true;

  if (withShake) {
    eightBall.classList.remove("is-shaking");
    void eightBall.offsetWidth;
    eightBall.classList.add("is-shaking");
    windowContent.textContent = "Consulting...";
    windowSub.hidden = true;

    window.setTimeout(() => {
      eightBall.classList.remove("is-shaking");
      saveRevealedDate(nowKey);
      renderRevealedState(todayEntry, true);
      isAnimating = false;
    }, 720);
  } else {
    saveRevealedDate(nowKey);
    renderRevealedState(todayEntry, true);
    isAnimating = false;
  }
}

function updateCountdown() {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  const diffMs = Math.max(0, midnight - now);

  if (diffMs < 1000 && getLocalDateKey(now) !== activeDateKey) {
    syncToCurrentDay();
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  nextWordCountdown.textContent = `${hours}:${minutes}:${seconds}`;
}

let lastShakeAt = 0;
window.addEventListener("devicemotion", (event) => {
  const acc = event.accelerationIncludingGravity;
  if (!acc || acc.x == null || acc.y == null || acc.z == null) return;
  const magnitude = Math.hypot(acc.x, acc.y, acc.z);
  const now = Date.now();
  if (magnitude > 24 && now - lastShakeAt > 1200) {
    lastShakeAt = now;
    revealToday(true);
  }
});

eightBall.addEventListener("click", () => {
  revealToday(true);
});

speakAllBtn.addEventListener("click", () => {
  handleSpeakRequest("all");
});

audioChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    handleSpeakRequest(chip.dataset.speak);
  });
});

window.addEventListener("beforeunload", stopSpeech);

syncToCurrentDay();
updateCountdown();
window.setInterval(updateCountdown, 1000);
window.setInterval(syncToCurrentDay, 15000);
