const keys = () => (process.env.GROQ_API_KEY || "").split(",").map(k => k.trim()).filter(Boolean);

module.exports = async function groq(system, user, model) {
  let lastErr;
  for (const key of keys()) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: model || "llama-3.3-70b-versatile",
          max_tokens: 400,
          temperature: 0.7,
          messages: [{ role: "system", content: system }, { role: "user", content: user }],
        }),
      });
      if (!res.ok) throw new Error("Groq " + res.status);
      const j = await res.json();
      return (j.choices?.[0]?.message?.content || "").trim().slice(0, 1000);
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error("GROQ_API_KEY নেই");
};
