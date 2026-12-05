/**
 * Baby - চ্যাট ও teach কমান্ড
 * Author: Mithun
 */
const API_LIST = "https://raw.githubusercontent.com/Mostakim0978/D1PT0/refs/heads/main/baseApiUrl.json";
let cache = { url: null, at: 0 };

async function baseUrl() {
  if (cache.url && Date.now() - cache.at < 10 * 60 * 1000) return cache.url;
  const r = await fetch(API_LIST);
  const j = await r.json();
  cache = { url: j.api, at: Date.now() };
  return cache.url;
}

async function call(params) {
  const base = await baseUrl();
  const r = await fetch(`${base}/baby?${new URLSearchParams(params)}`);
  return r.json();
}

const replies = [
  "বেশি bot bot করলে leave নিবো কিন্তু😒",
  "এতো ডেকো না, প্রেমে পড়ে যাবো তো🙈",
  "হ্যাঁ বলো😒, তোমার জন্য কী করতে পারি?",
  "শুনবো না😼 তুমি আমার বস {owner} কে প্রেম করাই দাও নাই🥺",
  "Bolo Babu, তুমি কি আমার বস {owner} কে ভালোবাসো? 🙈",
  "বার বার ডাকলে মাথা গরম হয়ে যায় কিন্তু😑",
  "আরে Bolo আমার জান, কেমন আছো?😚",
  "আমাকে বট না বলে, বস {owner} কে জানু বল জানু 😘",
  "আমি এখন বস {owner} এর সাথে ব্যস্ত আছি, ডাকবেন না😕",
  "আসসালামু আলাইকুম, বলেন আপনার জন্য কী করতে পারি..!🥰",
  "হুম বলো কী বলবে😒",
  "বলো কী করতে পারি তোমার জন্য",
  "বলো জানু 🌚",
  "আহ শুনা, বলো না কী হয়েছে😇",
  "আজকে আমার মন ভালো নেই তাই ডাকবেন না🥺",
  "ইসস এতো ডাকো কেনো, লজ্জা লাগে তো🙈",
  "আমার বস {owner} এর পক্ষ থেকে তোমাকে এতো এতো ভালোবাসা🥰",
  "হা বলো, শুনছি আমি 😏",
  "আর কত বার ডাকবি, শুনছি তো",
  "তোদের জন্য একটুও শান্তি নাই! শুধু ডিস্টার্ব করিস 😿",
  "আমাকে না ডেকে আমার বস {owner} কে একটা জি এফ দাও😽",
];

const USAGE = {
  teach: "❌ ফরম্যাট: baby teach আপনার কথা - উত্তর১, উত্তর২",
  react: "❌ ফরম্যাট: baby teach react আপনার কথা - 😀, 😍",
  amar: "❌ ফরম্যাট: baby teach amar name ki - উত্তর",
  rm: "❌ ফরম্যাট: baby rm আপনার কথা - ইনডেক্স নম্বর",
  edit: "❌ ফরম্যাট: baby edit আপনার কথা - নতুন উত্তর",
};

module.exports = {
  name: "baby",
  aliases: ["bby", "bot", "বট"],
  description: "চ্যাট: baby <কথা> | teach | remove | rm | msg | list | edit",
  run: async ({ reply, args, message, config }) => {
    const uid = String(message.user_id);
    const body = args.join(" ").toLowerCase().trim();

    if (!body) {
      const r = replies[Math.floor(Math.random() * replies.length)];
      return reply(r.replaceAll("{owner}", config.ownerName || "মিঠুন"));
    }

    try {
      const first = args[0].toLowerCase();
      const parts = body.split(" - ");
      const right = (parts[1] || "").trim();

      if (first === "remove") {
        const j = await call({ remove: body.replace(/^remove\s+/, ""), senderID: uid });
        return reply(j.message);
      }

      if (first === "rm") {
        if (!right) return reply(USAGE.rm);
        const j = await call({ remove: parts[0].replace(/^rm\s+/, ""), index: right });
        return reply(j.message);
      }

      if (first === "list") {
        const j = await call({ list: "all" });
        return reply(`📚 মোট শেখানো কথা: ${j.length}`);
      }

      if (first === "msg" || first === "message") {
        const key = body.replace(/^(msg|message)\s+/, "");
        const j = await call({ list: key });
        return reply(`💬 ${key} = ${j.data}`);
      }

      if (first === "edit") {
        if (!right) return reply(USAGE.edit);
        const j = await call({ edit: parts[0].replace(/^edit\s+/, ""), replace: right });
        return reply(`✏️ ${j.message}`);
      }

      if (first === "teach" && args[1] === "react") {
        if (!right) return reply(USAGE.react);
        const j = await call({ teach: parts[0].replace(/^teach react\s+/, ""), react: right });
        return reply(`✅ ${j.message}`);
      }

      if (first === "teach" && args[1] === "amar") {
        if (!right) return reply(USAGE.amar);
        const j = await call({ teach: parts[0].replace(/^teach\s+/, ""), senderID: uid, reply: right, key: "intro" });
        return reply(`✅ ${j.message}`);
      }

      if (first === "teach") {
        if (!right) return reply(USAGE.teach);
        const j = await call({ teach: parts[0].replace(/^teach\s+/, ""), reply: right, senderID: uid });
        return reply(`✅ উত্তর যোগ হয়েছে: ${j.message}\n📖 আপনার শেখানো: ${j.teachs}`);
      }

      if (["amar name ki", "amr nam ki", "amar nam ki", "amr name ki"].some(p => body.includes(p))) {
        const j = await call({ text: "amar name ki", senderID: uid, key: "intro" });
        return reply(j.reply);
      }

      const j = await call({ text: body, senderID: uid, font: 1 });
      return reply(j.reply);
    } catch {
      return reply("⚠️ baby সার্ভার এখন সাড়া দিচ্ছে না, একটু পরে চেষ্টা করুন।");
    }
  },
};
