module.exports = {
  name: "help",
  aliases: ["menu", "হেল্প"],
  description: "কমান্ডের তালিকা",
  run: async ({ reply, commands, botName, isAdmin }) => {
    const rows = commands.filter(c => isAdmin || !c.adminOnly).map(c => `• ${c.name} — ${c.description}`);
    await reply(`🪈 ${botName}\n\n📜 কমান্ড লিস্ট:\n\n${rows.join("\n")}`);
  },
};
