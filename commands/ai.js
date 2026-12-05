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
  name: "ai",
  aliases: ["gpt", "এআই"],
  description: "AI কে প্রশ্ন: ai <প্রশ্ন>",
  run: async ({ reply, args, config }) => {
    if (!args.length) return reply("❓ লিখুন: ai আপনার প্রশ্ন");
    let text;
    try {
      text = await askAI("তুমি একজন সহায়ক বট। সংক্ষিপ্ত ও পরিষ্কার বাংলায় উত্তর দাও।", args.join(" "), config);
    } catch {
      text = "⚠️ এখন AI উত্তর দিতে পারছে না, একটু পরে চেষ্টা করুন।";
    }
    await reply(text);
  },
};
