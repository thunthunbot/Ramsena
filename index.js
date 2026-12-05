/**
 * Krishna Bot - Instagram DM Command Bot
 * Author: Mithun
 */
const fs = require("fs");
const path = require("path");
const http = require("http");
const { IgApiClient } = require("instagram-private-api");
const { withRealtime } = require("instagram_mqtt");
const config = require("./config.json");

const BOT_NAME = config.botName;
const SESSION_FILE = path.join(__dirname, "session.json");
const ig = withRealtime(new IgApiClient());

// ---- কমান্ড লোডার (প্রিফিক্স ছাড়া) ----
const commands = new Map();
for (const f of fs.readdirSync(path.join(__dirname, "commands"))) {
  if (!f.endsWith(".js")) continue;
  try {
    const cmd = require(`./commands/${f}`);
    commands.set(cmd.name.toLowerCase(), cmd);
    (cmd.aliases || []).forEach(a => commands.set(a.toLowerCase(), cmd));
  } catch (e) {
    console.error(`❌ ${f} লোড হয়নি:`, e.message);
  }
}
const list = () => [...new Set(commands.values())];

const sleep = ms => new Promise(r => setTimeout(r, ms));
const lastUse = new Map();

// ---- লগইন ----
async function login() {
  ig.state.generateDevice(process.env.IG_USERNAME);
  ig.request.end$.subscribe(async () => {
    try {
      fs.writeFileSync(SESSION_FILE, JSON.stringify(await ig.state.serialize()));
    } catch {}
  });

  const saved = process.env.IG_SESSION || (fs.existsSync(SESSION_FILE) && fs.readFileSync(SESSION_FILE, "utf8"));
  if (saved) {
    try {
      await ig.state.deserialize(JSON.parse(saved));
      await ig.account.currentUser();
      console.log(`✅ ${BOT_NAME}: সেশন থেকে লগইন`);
      return;
    } catch {
      console.log("⚠️ সেশন মেয়াদোত্তীর্ণ, নতুন লগইন");
    }
  }
  await ig.account.login(process.env.IG_USERNAME, process.env.IG_PASSWORD);
  console.log(`✅ ${BOT_NAME}: নতুন লগইন সফল`);
}

// ---- মেইন ----
async function main() {
  await login();
  const myId = String(ig.state.cookieUserId);

  ig.realtime.on("message", async (data) => {
    try {
      const m = data.message;
      if (!m || !m.text || String(m.user_id) === myId) return;

      console.log("মেসেজ:", m.user_id, m.text);

      const [first, ...rest] = m.text.trim().split(/\s+/);
      const cmd = commands.get(first.toLowerCase());
      if (!cmd) return;

      const isAdmin = (config.admins || []).includes(String(m.user_id));
      if (cmd.adminOnly && !isAdmin) return;

      const key = `${m.user_id}:${cmd.name}`;
      if (Date.now() - (lastUse.get(key) || 0) < config.cooldownMs) return;
      lastUse.set(key, Date.now());

      const thread = ig.entity.directThread(m.thread_id);
      const reply = async (t) => {
        const d = config.replyDelayMinMs + Math.random() * (config.replyDelayMaxMs - config.replyDelayMinMs);
        await sleep(d);
        await thread.broadcastText(String(t));
      };

      await cmd.run({ ig, message: m, args: rest, reply, commands: list(), botName: BOT_NAME, config, isAdmin });
    } catch (e) {
      console.error("কমান্ড এরর:", e.message);
    }
  });

  await ig.realtime.connect({
    irisData: await ig.feed.directInbox().request(),
  });
  console.log(`🤖 ${BOT_NAME} চালু (by ${config.author})`);
}

// Render-এর জন্য ছোট ওয়েব সার্ভার (UptimeRobot ping এখানে পড়বে)
http.createServer((_, res) => res.end(`${BOT_NAME} is running`)).listen(process.env.PORT || 3000);

main().catch(e => {
  console.error("চালু হয়নি:", e.message);
  process.exit(1);
});
