/**
 * All 27 scenes as data. The Three.js SceneManager and ScrollController both
 * read from this single source of truth so copy, mood, and moment-object
 * choices stay in one place.
 *
 * mood: { fog: hex, light: hex, accent: hex } — used to tween fog color,
 * key-light color, and the floating object’s material tint on scene change.
 * moment: a slug consumed by src/three/objects/momentFactory.js to choose
 * which placeholder primitive group to build. Swap for real GLTF exports
 * per-moment later (see TODOs in momentFactory.js).
 */

const MOOD = {
  opening: { fog: 0xe7ddc9, light: 0xf3e4bd, accent: 0x7c8a72 },
  note: { fog: 0xece5d6, light: 0xece0c8, accent: 0x6b655a },
  gentle: { fog: 0xe3dccf, light: 0xdcd4c4, accent: 0x9a9284 },
  audio: { fog: 0xe7ddc9, light: 0xecd9ad, accent: 0xcbab6d },
  guide: { fog: 0xece5d6, light: 0xe6dcc4, accent: 0x7c8a72 },
  sunrise: { fog: 0xf2ddb0, light: 0xf6c98a, accent: 0xcbab6d },
  stairs: { fog: 0xe9e0cd, light: 0xe7dcc0, accent: 0x9a9284 },
  trees: { fog: 0xdbe2cf, light: 0xc9d3b8, accent: 0x7c8a72 },
  tea: { fog: 0xecdcc0, light: 0xe9c99b, accent: 0xcbab6d },
  candlelight: { fog: 0xe6d2a1, light: 0xe8b56b, accent: 0xcbab6d },
  balcony: { fog: 0xd8dde2, light: 0xafc0cc, accent: 0x7c93a3 },
  reading: { fog: 0xece3cd, light: 0xe4d6ab, accent: 0x9a9284 },
  blanket: { fog: 0xe3d8c6, light: 0xd8c3a0, accent: 0x6b655a },
  walk: { fog: 0xdde3d1, light: 0xc4d1b1, accent: 0x7c8a72 },
  mirror: { fog: 0xdde0e0, light: 0xc7ccce, accent: 0xb9bfc2 },
  plant: { fog: 0xdbe4cd, light: 0xb9cba3, accent: 0x7c8a72 },
  birds: { fog: 0xdde8e6, light: 0xbcd6d8, accent: 0x9ec1c2 },
  train: { fog: 0xd6dde2, light: 0x9fb4c2, accent: 0x7c93a3 },
  sunset: { fog: 0xecb98e, light: 0xe4885f, accent: 0xcb8d6d },
  companion: { fog: 0xe9ddc9, light: 0xdcc7a4, accent: 0xb7907c },
  rain: { fog: 0xced9de, light: 0x8fa7b3, accent: 0x7c93a3 },
  ceiling: { fog: 0xd9dadd, light: 0xa7abb2, accent: 0xb9bfc2 },
  pillow: { fog: 0xe6dccb, light: 0xd9c5a8, accent: 0xb7907c },
  music: { fog: 0xd7d2df, light: 0x9a8fae, accent: 0x8f7ca8 },
  moon: { fog: 0xd3d8dd, light: 0x9aa7b3, accent: 0xb9bfc2 },
  films: { fog: 0xe3dbc9, light: 0xd8c9a1, accent: 0x7c8a72 },
  closing: { fog: 0xe7ddc9, light: 0xf3e4bd, accent: 0x7c8a72 },
};

export const PROMPTS = [
  { n: 1, moment: "sunrise", mood: MOOD.sunrise, question: "What are you welcoming into today?" },
  { n: 2, moment: "stairs", mood: MOOD.stairs, question: "What are you in the middle of right now?" },
  { n: 3, moment: "trees", mood: MOOD.trees, question: "What thoughts come up when you slow down?" },
  { n: 4, moment: "tea", mood: MOOD.tea, question: "What small comfort are you grateful for today?" },
  { n: 5, moment: "candlelight", mood: MOOD.candlelight, question: "What feels easier to write than to say out loud?" },
  { n: 6, moment: "balcony", mood: MOOD.balcony, question: "What do you notice when you give yourself space to pause?" },
  { n: 7, moment: "reading", mood: MOOD.reading, question: "What perspective do you need most right now?" },
  { n: 8, moment: "blanket", mood: MOOD.blanket, question: "What would feeling truly rested look like this week?" },
  { n: 9, moment: "walk", mood: MOOD.walk, question: "Where do you feel most at ease?" },
  { n: 10, moment: "mirror", mood: MOOD.mirror, question: "What do you need to see or hear from yourself today?" },
  { n: 11, moment: "plant", mood: MOOD.plant, question: "What needs a little care from you today?" },
  { n: 12, moment: "birds", mood: MOOD.birds, question: "How could you make today feel a little lighter?" },
  { n: 13, moment: "train", mood: MOOD.train, question: "What are you moving toward?" },
  { n: 14, moment: "sunset", mood: MOOD.sunset, question: "What are you ready to let go of today?" },
  { n: 15, moment: "companion", mood: MOOD.companion, question: "Who or what helps you feel safe?" },
  { n: 16, moment: "rain", mood: MOOD.rain, question: "What feels easier to observe than to face right now?" },
  { n: 17, moment: "ceiling", mood: MOOD.ceiling, question: "What’s been on your mind lately?" },
  { n: 18, moment: "pillow", mood: MOOD.pillow, question: "What kind of comfort do you need right now?" },
  { n: 19, moment: "music", mood: MOOD.music, question: "What song matches your mood today and why?" },
  { n: 20, moment: "moon", mood: MOOD.moon, question: "What helps you stay grounded when life feels uncertain?" },
];

export const FILMS = [
  {
    title: "Moonstruck",
    country: "USA",
    year: 1987,
    synopsis: "A Brooklyn widow falls for her fiancé’s estranged, hot-tempered brother under an enormous moon.",
    forWhen: "for when you need to laugh at love instead of dreading it.",
  },
  {
    title: "The Wedding Banquet",
    country: "Taiwan / USA",
    year: 1993,
    synopsis: "A gay man arranges a sham marriage to ease his parents’ expectations, and everything gets tender before it gets complicated.",
    forWhen: "for when you’re carrying a truth your family isn’t ready for yet.",
  },
  {
    title: "Lost in Translation",
    country: "USA / Japan",
    year: 2003,
    synopsis: "Two jet-lagged strangers drift through Tokyo and find quiet company in each other’s loneliness.",
    forWhen: "for when you feel far from everyone, even the people beside you.",
  },
  {
    title: "Little Miss Sunshine",
    country: "USA",
    year: 2006,
    synopsis: "A family falling apart at the seams drives across three states for a children’s beauty pageant.",
    forWhen: "for when your family is a mess and somehow still the thing holding you up.",
  },
  {
    title: "Wild",
    country: "USA",
    year: 2014,
    synopsis: "A woman with nothing left to lose walks eleven hundred miles alone to find her way back to herself.",
    forWhen: "for when the only way through grief is to keep putting one foot in front of the other.",
  },
  {
    title: "Love Songs",
    country: "France",
    year: 2007,
    synopsis: "A Paris love story turns into a meditation on loss, sung rather than spoken.",
    forWhen: "for when grief and love won’t stay in separate rooms.",
  },
  {
    title: "3 Hari untuk Selamanya",
    country: "Indonesia",
    year: 2007,
    synopsis: "Two young cousins take a slow, meandering road trip across Java before a family wedding, and talk about everything except what matters until they do.",
    forWhen: "for when you need a long drive and an honest conversation.",
  },
  {
    title: "Sunny",
    country: "South Korea",
    year: 2011,
    synopsis: "A woman searches for her scattered high school friends, and the past and present sit side by side for a while.",
    forWhen: "for when you miss who you used to be, and the people who knew her.",
  },
  {
    title: "The Way He Looks",
    country: "Brazil",
    year: 2014,
    synopsis: "A blind teenager navigates overprotective love, first friendship, and first love, gently and without melodrama.",
    forWhen: "for when you’re learning to trust your own way of seeing things.",
  },
  {
    title: "The Worst Person in the World",
    country: "Norway",
    year: 2021,
    synopsis: "A woman in her late twenties keeps almost-choosing a life, unsure which version of herself to become.",
    forWhen: "for when you feel behind in a life that was never a race.",
  },
  {
    title: "Perfect Days",
    country: "Japan",
    year: 2023,
    synopsis: "A man who cleans Tokyo’s public toilets finds a quiet, complete kind of contentment in his ordinary routine.",
    forWhen: "for when you need proof that a small, unremarkable day can still be enough.",
  },
];

export function buildScenes() {
  const scenes = [];

  scenes.push({
    id: "scene-01",
    type: "title",
    mood: MOOD.opening,
    moment: "horizon-moon",
  });

  scenes.push({
    id: "scene-02",
    type: "note",
    mood: MOOD.note,
    moment: "drifting-leaves",
    lines: [
      "This isn’t for the biggest breakdowns.",
      "It’s for the quiet ones.",
      "The weeks where you answer every message, show up, smile when you’re supposed to, and still feel like you’re slowly disappearing underneath it all.",
      "I made this because I’ve lived it too.",
      "Inside are three things I wish someone had handed me. A voice note, prompts, and a film guide list.",
    ],
  });

  scenes.push({
    id: "scene-03",
    type: "gentle-note",
    mood: MOOD.gentle,
    moment: "single-leaf",
    label: "A GENTLE NOTE",
    text:
      "Teduh is a space for reflection, not a replacement for professional support. If you’re experiencing serious distress, depression, or crisis, please reach out to a licensed therapist or mental health professional. You deserve real human support too.",
  });

  scenes.push({
    id: "scene-04",
    type: "audio",
    mood: MOOD.audio,
    moment: "candle-still",
    label: "BEFORE YOU WRITE",
    headline: "First, something to listen to.",
    body: [
      "Alongside these pages, there’s a voice note. It’s me, not a script, not a lesson. Just a few unhurried minutes of company before you begin.",
      "If you’d like, press play before you pick up a pen. Let it be the sound of someone sitting down beside you.",
      "And if you’d rather go straight to the pages, that’s fine too. There’s no wrong way in.",
    ],
  });

  scenes.push({
    id: "scene-05",
    type: "guide",
    mood: MOOD.guide,
    moment: "open-book",
    label: "HOW TO USE THIS PACK",
    blocks: [
      [
        "20 Journal Prompts.",
        "These aren’t gratitude prompts. They’re the questions you’ve been quietly avoiding. The ones that live somewhere between your chest and your throat at 2am, when everything looks fine but something inside doesn’t.",
        "I wrote or drew these for the nights I couldn’t stop staring at the ceiling. Not because I had answers, but because I needed somewhere honest to begin.",
        "You don’t need to be ready. You just need to start.",
      ],
      [
        "There is no pressure here. There are no correct answers or beautiful drawings.",
        "Skip any page that asks too much today. Return to a prompt as often as you need.",
        "Move slowly. The pages will wait.",
      ],
    ],
  });

  PROMPTS.forEach((p) => {
    scenes.push({
      id: `scene-prompt-${String(p.n).padStart(2, "0")}`,
      type: "prompt",
      mood: p.mood,
      moment: p.moment,
      prompt: p,
    });
  });

  scenes.push({
    id: "scene-26",
    type: "films",
    mood: MOOD.films,
    moment: "drifting-frames",
    label: "A QUIET COMPANION LIST",
    intro: [
      "These aren’t films that fixed me. They’re the ones that sat with me — the ones I returned to when life felt heavy, confusing, or quietly lonely.",
      "Each comes with one small note. Not a review. Not an analysis. Just why I think it might keep you company tonight.",
      "Sometimes healing doesn’t begin with advice. Sometimes it begins with feeling understood.",
    ],
    films: FILMS,
  });

  scenes.push({
    id: "scene-27",
    type: "closing",
    mood: MOOD.closing,
    moment: "horizon-moon",
    text: [
      "I can’t promise this pack will change your life.",
      "I can promise it was made with care, honesty, and the hope that it helps you come back to yourself, even if only a little.",
      "...and sometimes that’s enough for today.",
    ],
  });

  return scenes;
}
