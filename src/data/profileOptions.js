// Questions + answers used by profile setup AND the Edit profile page.
// `key` is the field name saved on the backend — don't rename keys.
// Each option starts with an emoji, then the text ("🐶 Dog person").

export const PERSONALITY_QUESTIONS = [
  {
    key: "communicationStyle",
    label: "How do you like to talk?",
    short: "Talk style",
    options: ["💬 Texting all day", "📞 Late-night calls", "🎥 Video calls", "🎙️ Voice notes", "☕ Better in person", "😅 Slow replier"],
  },
  {
    key: "loveLanguage",
    label: "How do you show love?",
    short: "Love language",
    options: ["🫂 Hugs & cuddles", "💬 Sweet words", "⏳ Quality time", "🎁 Little gifts", "🤝 Helping out", "🎶 Sharing songs"],
  },
  {
    key: "intellectualTurnOn",
    label: "What gets your attention?",
    short: "Turn-on",
    options: ["🧠 Deep talks", "😂 Great humour", "🎨 Creativity", "📚 Smart & nerdy", "🚀 Big dreams", "🤗 Kindness"],
  },
  {
    key: "weekendVibe",
    label: "Your ideal weekend?",
    short: "Weekend",
    options: ["🎬 Movie marathon", "🎉 Party night", "🏞️ Road trip", "🍜 Food hunt", "🏏 Sports & games", "😴 Sleep & chill"],
  },
];

export const LIFESTYLE_QUESTIONS = [
  {
    key: "relationshipGoal",
    label: "What are you looking for?",
    short: "Looking for",
    options: ["💬 Just friends", "🎯 Something casual", "🔍 Open to explore", "💞 Long-term"],
  },
  {
    key: "petPreference",
    label: "Do you like pets?",
    short: "Pets",
    options: ["🐶 Dog person", "🐱 Cat person", "🐾 Animal lover", "🙅 Not into pets"],
  },
  {
    key: "partyStyle",
    label: "What's your party style?",
    short: "Party style",
    options: ["🎉 Party animal", "🛋️ Chill at home", "🎭 Depends on mood", "🙃 Rarely go out"],
  },
  {
    key: "zodiacSign",
    label: "What's your zodiac sign?",
    short: "Zodiac",
    cols: 3,
    options: [
      "♑ Capricorn", "♒ Aquarius", "♓ Pisces", "♈ Aries", "♉ Taurus", "♊ Gemini",
      "♋ Cancer", "♌ Leo", "♍ Virgo", "♎ Libra", "♏ Scorpio", "♐ Sagittarius",
    ],
  },
];

// Branches (Edit profile + Discover filters)
export const BRANCH_OPTIONS = ["BCA", "BBA", "💻 CSE", "🤖 AI/ML", "🖥 IT", "⚙️ Mechanical", "🧪 Chemical", "🔧 ECE", "🔌 EEE", "🏗 Civil", "🧬 Biotech", "✈️ Aerospace", "🔩 Metallurgy", "Other"];
