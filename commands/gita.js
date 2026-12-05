const SYSTEM =
  "তুমি ভগবদ্গীতার জ্ঞান সহজ বাংলায় বুঝিয়ে দাও। উত্তর ৫-৬ বাক্যের বেশি নয়। " +
  "অধ্যায় বা শ্লোক নম্বর নিশ্চিত না হলে সংখ্যা বানিয়ে বলবে না, শুধু মূল শিক্ষাটা বলবে।";

async function askAI(system, question, config) {
  const res = await fetch(config.aiApiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: `${system}\n\nপ্রশ্ন: ${question}`, max_tokens: 400 }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error("API " + res.status);
  const d = await res.json();
  const t = d.reply || d.response || d.answer || d.text || d.result || d.choices?.[0]?.message?.content;
  if (!t) throw new Error("খালি উত্তর");
  return String(t).trim().slice(0, 1000);
}

module.exports = {
  name: "gita",
  aliases: ["গীতা", "krishna", "কৃষ্ণ"],
  description: "গীতার শিক্ষা: gita <প্রশ্ন> (প্রশ্ন ছাড়া লিখলে একটি উপদেশ)",
  run: async ({ reply, args, config }) => {
    const q = args.length ? args.join(" ") : "আজকের জীবনের জন্য গীতা থেকে একটি উপদেশ দাও।";
    let text;
    try {
      text = "🪈 " + (await askAI(SYSTEM, q, config));
    } catch {
      text = "⚠️ এখন উত্তর দিতে পারছি না, একটু পরে চেষ্টা করুন।";
    }
    await reply(text);
  },
};
