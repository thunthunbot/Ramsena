/**
 * AI চ্যাট (মেমোরি সহ)
 * Author: Mithun
 */
const memory = new Map();

function detectLang(text) {
  const hasBn = /[\u0980-\u09FF]/.test(text);
  const hasEn = /[a-zA-Z]/.test(text);
  if (hasBn && hasEn) return "mix";
  if (hasBn) return "bn";
  return "en";
}

function buildPrompt(history, lang) {
  const system =
    lang === "bn" ? "Reply short in Bangla."
    : lang === "mix" ? "Reply short in Banglish."
    : "Reply short in English.";
  return (
    system + "\n\n" +
    history.map(x => `${x.role === "user" ? "User" : "Assistant"}: ${x.content}`).join("\n") +
    "\nAssistant:"
  );
}

function cleanReply(text) {
  if (!text) return "⚠️ AI busy";
  return String(text)
    .replace(/^"+|"+$/g, "")
    .replace(/\\n/g, " ")
    .replace(/\\/g, "")
    .replace(/\n/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1000);
}

async function fetchAI(prompt, config) {
  try {
    const url = new URL(config.ai.url);
    url.searchParams.set("key", config.ai.key);
    url.searchParams.set("prompt", prompt);
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

module.exports = {
  name: "ai",
  aliases: ["gpt", "এআই"],
  description: "AI চ্যাট (আগের কথা মনে রাখে): ai <কথা>",
  run: async ({ reply, args, message, config }) => {
    const text = args.join(" ");
    if (!text) return reply("❌ লিখুন: ai আপনার কথা");

    const user = String(message.user_id);
    const limit = config.ai.memoryLimit || 3;
    const lang = detectLang(text);

    const history = memory.get(user) || [];
    history.push({ role: "user", content: text });
    while (history.length > limit) history.shift();

    const data = await fetchAI(buildPrompt(history, lang), config);
    if (!data) return reply("❌ API এখন বন্ধ, একটু পরে চেষ্টা করুন।");

    const out = cleanReply(data.reply || data.data?.response || data.message);
    history.push({ role: "ai", content: out });
    while (history.length > limit) history.shift();
    memory.set(user, history);

    await reply(out);
  },
};
