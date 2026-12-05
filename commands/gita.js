/**
 * গীতার শিক্ষা
 * Author: Mithun
 */
const SYSTEM =
  "তুমি ভগবদ্গীতার জ্ঞান সহজ বাংলায় বুঝিয়ে দাও। উত্তর ৫-৬ বাক্যের বেশি নয়। " +
  "অধ্যায় বা শ্লোক নম্বর নিশ্চিত না হলে সংখ্যা বানিয়ে বলবে না, শুধু মূল শিক্ষাটা বলবে।";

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
  name: "gita",
  aliases: ["গীতা", "krishna", "কৃষ্ণ"],
  description: "গীতার শিক্ষা: gita <প্রশ্ন> (প্রশ্ন ছাড়া লিখলে একটি উপদেশ)",
  run: async ({ reply, args, config }) => {
    const q = args.length ? args.join(" ") : "আজকের জীবনের জন্য গীতা থেকে একটি উপদেশ দাও।";
    const data = await fetchAI(`${SYSTEM}\n\nপ্রশ্ন: ${q}\nউত্তর:`, config);
    if (!data) return reply("⚠️ এখন উত্তর দিতে পারছি না, একটু পরে চেষ্টা করুন।");

    const raw = data.reply || data.data?.response || data.message;
    if (!raw) return reply("⚠️ এখন উত্তর দিতে পারছি না, একটু পরে চেষ্টা করুন।");

    const text = String(raw).replace(/\\n/g, "\n").replace(/\\/g, "").trim().slice(0, 1000);
    await reply("🪈 " + text);
  },
};
