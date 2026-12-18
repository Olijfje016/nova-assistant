
/* =========================================
   N.O.V.A. v1.4 — ADVANCED MEMORY
   Network Operations & Virtual Assistant
========================================= */

const STORAGE_KEY = "nova_v12_memory";

const defaults = {
  chat: [],
  notes: [],
  userName: "Guest",
  personality: "friendly",
  language: "auto",
  theme: "green"
};

let memory = loadMemory();

let messages = memory.chat || [];
let notes = memory.notes || [];
let userName = memory.userName || "Guest";
let personality = memory.personality || "friendly";
let language = memory.language || "auto";
let theme = memory.theme || "green";

const chat = document.getElementById("chat");
const input = document.getElementById("message");
const sendButton = document.getElementById("sendButton");
const typing = document.getElementById("typing");

/* MEMORY SYSTEM */

function loadMemory() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...defaults, ...saved } : { ...defaults };
  } catch {
    return { ...defaults };
  }
}

function saveMemory() {
  memory = {
    chat: messages.slice(-100),
    notes,
    userName,
    personality,
    language,
    theme
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    console.warn("N.O.V.A.: Could not save memory.");
  }

  updateDashboard();
}

/* DASHBOARD */

function updateDashboard() {
  document.getElementById("messageCount").textContent = messages.length;
  document.getElementById("operatorDisplay").textContent = userName;
  document.getElementById("languageDisplay").textContent = language.toUpperCase();
  document.getElementById("themeDisplay").textContent = theme.toUpperCase();
  document.body.dataset.theme = theme;
}

function updateClock() {
  document.getElementById("clock").textContent =
    new Date().toLocaleTimeString();
}

setInterval(updateClock, 1000);
updateClock();

/* CHAT DISPLAY */

function renderMessage(item) {
  const wrapper = document.createElement("div");
  wrapper.className = "message " + (item.isNova ? "nova" : "user");

  const sender = document.createElement("div");
  sender.className = "sender";
  sender.textContent = item.sender;

  const content = document.createElement("div");
  content.className = "content";
  content.textContent = item.message;

  const time = document.createElement("div");
  time.className = "time";
  time.textContent = item.time || "";

  wrapper.append(sender, content, time);
  chat.appendChild(wrapper);
}

function addMessage(sender, message, isNova = false) {
  const item = {
    sender,
    message,
    isNova,
    time: new Date().toLocaleTimeString()
  };

  messages.push(item);
  messages = messages.slice(-100);

  renderMessage(item);
  chat.scrollTop = chat.scrollHeight;
  saveMemory();
}

function restoreChat() {
  chat.innerHTML = "";
  messages.forEach(renderMessage);
  chat.scrollTop = chat.scrollHeight;

  if (messages.length === 0) {
    addMessage(
      "N.O.V.A.",
      "Advanced Memory v1.4 activated. Welcome back, operator. Type /help.",
      true
    );
  }

  updateDashboard();
}

/* LANGUAGE DETECTION */

function detectLanguage(text) {
  if (language === "nl") return "nl";
  if (language === "en") return "en";

  const lower = text.toLowerCase();

  const dutch = [
    "ik", "jij", "je", "het", "een", "wat", "hoe",
    "waar", "waarom", "hallo", "hoi", "bedankt",
    "niet", "wel", "mijn", "dat", "deze", "goed",
    "leuk", "grapje", "school", "kun je"
  ];

  const english = [
    "the", "you", "your", "what", "how", "where",
    "why", "hello", "hey", "thanks", "please",
    "not", "my", "this", "that", "good", "funny",
    "school", "can you"
  ];

  let nl = 0;
  let en = 0;

  dutch.forEach(word => {
    if (new RegExp("\\b" + word + "\\b").test(lower)) nl++;
  });

  english.forEach(word => {
    if (new RegExp("\\b" + word + "\\b").test(lower)) en++;
  });

  return en > nl ? "en" : "nl";
}

function say(nl, en, lang) {
  return lang === "nl" ? nl : en;
}

/* PERSONALITY SYSTEM */

function personalityReply(nl, en, lang) {
  if (personality === "funny") {
    return say(
      "Oké, dat klinkt interessant. Mijn digitale nieuwsgierigheid is geactiveerd.",
      "Okay, that sounds interesting. My digital curiosity has been activated.",
      lang
    );
  }

  if (personality === "professional") {
    return say(
      "Begrepen. Geef indien mogelijk wat extra context.",
      "Understood. Please provide additional context if possible.",
      lang
    );
  }

  return say(nl, en, lang);
}

/* CALCULATOR */

function calculate(text) {
  const match = text.match(
    /^(-?\d+(?:[.,]\d+)?)\s*([+\-*/x])\s*(-?\d+(?:[.,]\d+)?)$/
  );

  if (!match) return null;

  const a = Number(match[1].replace(",", "."));
  const op = match[2];
  const b = Number(match[3].replace(",", "."));

  let result;

  switch (op) {
    case "+": result = a + b; break;
    case "-": result = a - b; break;
    case "*":
    case "x": result = a * b; break;
    case "/":
      if (b === 0) return "You cannot divide by zero.";
      result = a / b;
      break;
    default: return null;
  }

  return `CALCULATION RESULT: ${result}`;
}

/* KNOWLEDGE DATABASE */

const knowledge = [
  {
    words: ["capital of france", "hoofdstad van frankrijk"],
    nl: "De hoofdstad van Frankrijk is Parijs.",
    en: "The capital of France is Paris."
  },
  {
    words: ["capital of netherlands", "hoofdstad van nederland"],
    nl: "De hoofdstad van Nederland is Amsterdam.",
    en: "The capital of the Netherlands is Amsterdam."
  },
  {
    words: ["largest planet", "grootste planeet"],
    nl: "Jupiter is de grootste planeet in ons zonnestelsel.",
    en: "Jupiter is the largest planet in our solar system."
  },
  {
    words: ["how many planets", "hoeveel planeten"],
    nl: "Ons zonnestelsel heeft acht planeten.",
    en: "Our solar system has eight planets."
  },
  {
    words: ["what is gravity", "wat is zwaartekracht"],
    nl: "Zwaartekracht is de kracht die voorwerpen naar elkaar toe trekt.",
    en: "Gravity is the force that attracts objects toward each other."
  },
  {
    words: ["what is ai", "wat is ai", "artificial intelligence"],
    nl: "AI staat voor kunstmatige intelligentie. Het is technologie waarmee computers taken uitvoeren waarvoor normaal menselijke intelligentie nodig is.",
    en: "AI stands for artificial intelligence. It is technology that allows computers to perform tasks that normally require human intelligence."
  },
  {
    words: ["what is the internet", "wat is internet"],
    nl: "Het internet is een wereldwijd netwerk waarmee computers informatie uitwisselen.",
    en: "The internet is a worldwide network that allows computers to exchange information."
  },
  {
    words: ["what is sleep", "wat is slaap"],
    nl: "Slaap is een periode waarin je lichaam en hersenen herstellen en informatie verwerken.",
    en: "Sleep is a period when your body and brain recover and process information."
  }
];

/* RESPONSE ENGINE */

function getResponse(message) {
  const text = message.toLowerCase().trim();
  const lang = detectLanguage(message);

  // HELP

  if (text === "/help") {
    return `N.O.V.A. v1.4 COMMAND LIBRARY

/help
/status
/memory
/history
/last
/name [name]
/lang nl | en | auto
/theme green | blue | purple
/mood friendly | funny | professional
/remember [note]
/recall
/delete-note [number]
/forget-notes
/time
/date
/math
/clear
/forget`;
  }

  // STATUS

  if (text === "/status") {
    return `N.O.V.A. SYSTEM REPORT

VERSION: 1.4
SYSTEM: ONLINE
OPERATOR: ${userName}
MESSAGES: ${messages.length}
SAVED NOTES: ${notes.length}
LANGUAGE: ${language}
THEME: ${theme}
PERSONALITY: ${personality}
MEMORY: ACTIVE
AI CONNECTION: NOT CONNECTED`;
  }

  // MEMORY OVERVIEW

  if (text === "/memory") {
    return `MEMORY REPORT

Operator: ${userName}
Personality: ${personality}
Language: ${language}
Theme: ${theme}
Saved messages: ${messages.length}
Saved notes: ${notes.length}

Storage: This browser`;
  }

  // SAVE PERSONAL NOTE

  if (text.startsWith("/remember ")) {
    const note = message.slice(10).trim();

    if (!note) {
      return "Please enter a note after /remember.";
    }

    if (note.length > 300) {
      return "Please keep notes under 300 characters.";
    }

    notes.push(note);
    saveMemory();

    return say(
      `Opgeslagen in mijn geheugen: "${note}"`,
      `Saved to my memory: "${note}"`,
      lang
    );
  }

  // READ NOTES

  if (text === "/recall") {
    if (notes.length === 0) {
      return say(
        "Mijn geheugen met notities is nog leeg. Gebruik /remember [notitie].",
        "My notes are empty. Use /remember [note] to save something.",
        lang
      );
    }

    return "SAVED MEMORY NOTES:\n\n" +
      notes.map((note, index) =>
        `${index + 1}. ${note}`
      ).join("\n");
  }

  // DELETE ONE NOTE

  if (text.startsWith("/delete-note ")) {
    const number = Number(text.slice(13).trim());

    if (!Number.isInteger(number) || number < 1 || number > notes.length) {
      return "Invalid note number. Use /recall to see the list.";
    }

    const deleted = notes.splice(number - 1, 1)[0];
    saveMemory();

    return `Deleted memory note: "${deleted}"`;
  }

  // DELETE ALL NOTES

  if (text === "/forget-notes") {
    notes = [];
    saveMemory();

    return "All saved notes have been deleted.";
  }

  // HISTORY

  if (text === "/history") {
    return messages.slice(-10).map(m =>
      `${m.sender}: ${m.message}`
    ).join("\n\n") || "No history found.";
  }

  if (text === "/last") {
    const last = messages[messages.length - 1];
    return last ? `${last.sender}: ${last.message}` : "No messages.";
  }

  // TIME AND DATE

  if (text === "/time") {
    return new Date().toLocaleTimeString();
  }

  if (text === "/date") {
    return new Date().toLocaleDateString();
  }

  if (text === "/math") {
    return say(
      "Typ bijvoorbeeld: 25 + 17",
      "Try something like: 25 + 17",
      lang
    );
  }

  // OPERATOR NAME

  if (text === "/name") {
    return `Current operator: ${userName}\nUse /name [name] to change it.`;
  }

  if (text.startsWith("/name ")) {
    userName = message.slice(6).trim().slice(0, 30) || "Guest";
    saveMemory();
    return `Operator identity updated: ${userName}`;
  }

  // LANGUAGE

  if (text.startsWith("/lang ")) {
    const value = text.slice(6).trim();

    if (!["nl", "en", "auto"].includes(value)) {
      return "Available languages: nl, en, auto.";
    }

    language = value;
    saveMemory();

    return `Language setting updated: ${value}`;
  }

  // THEME

  if (text.startsWith("/theme ")) {
    const value = text.slice(7).trim();

    if (!["green", "blue", "purple"].includes(value)) {
      return "Available themes: green, blue, purple.";
    }

    theme = value;
    saveMemory();

    return `Theme changed to ${value}.`;
  }

  // PERSONALITY

  if (text.startsWith("/mood ")) {
    const value = text.slice(6).trim();

    if (!["friendly", "funny", "professional"].includes(value)) {
      return "Available moods: friendly, funny, professional.";
    }

    personality = value;
    saveMemory();

    return `Personality updated: ${value}.`;
  }

  // CLEAR CHAT

  if (text === "/clear") {
    messages = [];
    chat.innerHTML = "";
    saveMemory();

    return "Chat cleared. Your notes and settings are still saved.";
  }

  // RESET EVERYTHING

  if (text === "/forget") {
    messages = [];
    notes = [];
    userName = "Guest";
    personality = "friendly";
    language = "auto";
    theme = "green";

    chat.innerHTML = "";
    saveMemory();

    return "Memory reset. All saved notes and settings have been cleared.";
  }

  // CALCULATOR

  const calculation = calculate(text);
  if (calculation !== null) return calculation;

  // KNOWLEDGE

  for (const item of knowledge) {
    if (item.words.some(word => text.includes(word))) {
      return say(item.nl, item.en, lang);
    }
  }

  // GREETINGS

  if (/^(hi|hello|hey|hallo|hoi|heyy)\b/.test(text)) {
    return say(
      `Hallo ${userName}! Fijn je weer te spreken. Wat gaan we doen?`,
      `Hello ${userName}! Good to see you again. What are we doing today?`,
      lang
    );
  }

  // IDENTITY

  if (
    text.includes("who are you") ||
    text.includes("wie ben je") ||
    text.includes("your name") ||
    text.includes("jouw naam")
  ) {
    return "I am N.O.V.A. — Network Operations & Virtual Assistant.";
  }

  // HOW ARE YOU

  if (text.includes("how are you") || text.includes("hoe gaat het")) {
    return say(
      "Mijn systemen werken prima! Hoe gaat het met jou?",
      "My systems are running perfectly! How are you?",
      lang
    );
  }

  // THANKS

  if (
    text.includes("thanks") ||
    text.includes("thank you") ||
    text.includes("bedankt") ||
    text.includes("dankjewel")
  ) {
    return say(
      "Graag gedaan! Daar ben ik voor.",
      "You're welcome! That's what I'm here for.",
      lang
    );
  }

  // JOKES

  if (
    text.includes("joke") ||
    text.includes("grapje") ||
    text.includes("grap")
  ) {
    return say(
      "Waarom was de computer moe? Hij had te veel tabs open.",
      "Why was the computer tired? It had too many tabs open.",
      lang
    );
  }

  // PERSONALITY FALLBACKS

  return personalityReply(
    "Interessant! Kun je iets meer vertellen? Dan kan ik je beter helpen.",
    "Interesting! Could you tell me a little more? I might be able to help.",
    lang
  );
}

/* MESSAGE HANDLING */

function sendMessage() {
  const message = input.value.trim();

  if (!message) return;

  input.value = "";
  addMessage("YOU", message);

  typing.textContent = "N.O.V.A. IS PROCESSING...";

  setTimeout(() => {
    const response = getResponse(message);

    typing.textContent = "";
    addMessage("N.O.V.A.", response, true);
  }, 250);
}

sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    sendMessage();
  }
});

/* START */

restoreChat();
