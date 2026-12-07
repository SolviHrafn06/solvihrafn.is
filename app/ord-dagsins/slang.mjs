import {dailyAnswer} from './logic.mjs';

// Familiar, five-letter English slang. Clues are original; no dictionary definitions are copied.
const originalClues = {
  "sussy": "Acting a bit suspicious.",
  "based": "Unapologetically yourself, or an opinion worth backing.",
  "salty": "Still annoyed about losing.",
  "goofy": "Silly in a way that’s hard to take seriously.",
  "noobs": "New players who haven’t got the hang of it yet.",
  "yeets": "Throws something with a lot of enthusiasm.",
  "chill": "Relaxed, unfazed, or easy to hang out with.",
  "vibes": "The feeling you get from a place or a person.",
  "vibey": "Has a good atmosphere.",
  "faves": "The things or people you like best.",
  "hyped": "Really excited for what’s coming.",
  "extra": "Doing much more than the situation calls for.",
  "snark": "Dry, cutting sarcasm.",
  "sassy": "Bold and cheeky.",
  "dorky": "Awkward or nerdy in a slightly endearing way.",
  "kooky": "Odd in a playful way.",
  "bants": "Playful teasing, especially in Britain.",
  "bingo": "What you say when someone gets it exactly right.",
  "wacko": "Someone acting ridiculously or bizarrely.",
  "wonky": "Crooked, uneven, or not working quite right.",
  "fizzy": "Full of bubbles; also energetic or lively.",
  "doozy": "Something unusually big, difficult or memorable.",
  "poser": "Someone putting on an identity to impress people.",
  "hater": "Someone who always has a negative take.",
  "buffs": "Boosts that make a game character stronger.",
  "nerfs": "Changes that make a game character weaker.",
  "grind": "Repeat a task to gain levels, money or experience.",
  "clout": "Influence or status, especially online.",
  "crush": "Someone you’re quietly attracted to.",
  "squad": "Your regular group of friends or teammates.",
  "bucks": "An informal word for dollars.",
  "bling": "Flashy jewellery.",
  "gimme": "A quick way of saying ‘give me’.",
  "kinda": "A casual way of saying ‘kind of’.",
  "chomp": "Bite with enthusiasm.",
  "swole": "Noticeably muscular.",
  "owned": "Beaten decisively, often in a game or argument.",
  "rager": "A loud, wild party.",
  "totes": "A playful way of saying ‘totally’."
};

// Reviewed Wiktionary headwords with our own clues. Keep this set fixed once published.
const wiktionaryClues = {
  "gonna": "A casual way to say “going to.”",
  "wanna": "How “want to” sounds when you say it quickly.",
  "gotta": "A casual way to say you have to do something.",
  "lemme": "A quick way of saying “let me.”",
  "lotta": "The last part of “a whole ___ trouble.”",
  "sorta": "A casual way to say “sort of.”",
  "finna": "About to do something, in African American English and internet slang.",
  "outta": "A quick “out of” when you’re getting out of here.",
  "dunno": "What you say when you don’t know.",
  "yikes": "A reaction to something awkward or alarming.",
  "bloke": "A guy, in British English.",
  "matey": "The friendly way a pirate might address you.",
  "cuppa": "What a Brit might offer you when the kettle’s on.",
  "butty": "A British sandwich that might be filled with chips.",
  "bevvy": "British slang for a drink you might have at the pub.",
  "bonce": "British slang for your head.",
  "chook": "What an Australian might call a chicken.",
  "telly": "The box a Brit might watch after dinner.",
  "janky": "Thrown together and barely working.",
  "doink": "The little sound a ball makes as it bounces off something.",
  "dweeb": "A geek with an extra helping of awkwardness.",
  "nerdy": "Really into a specialist subject, sometimes in an endearing way.",
  "natch": "A playful shortening of “naturally.”",
  "grats": "A quick way to congratulate someone in game chat.",
  "laggy": "What a game feels like when your inputs take too long to register.",
  "smurf": "A high-skill player using a fresh account to face weaker opponents.",
  "scrub": "An insult for someone who’s bad at a game.",
  "aggro": "An enemy’s attention in an MMO, or a bit of trouble off-screen.",
  "grief": "Sabotage someone else’s match for fun.",
  "carry": "Do most of the work that gets your team the win.",
  "sweat": "A player trying way too hard in a casual lobby.",
  "stunt": "Show off, often with something expensive.",
  "ghost": "Cut all contact without saying why.",
  "spill": "Tell the gossip you’ve been holding back.",
  "ratio": "A reply overtakes the original post in likes.",
  "comfy": "The short, casual way to say comfortable.",
  "buzzy": "Generating a lot of excitement and chatter.",
  "specs": "What you check to see if a PC can run a game.",
  "jiffy": "How long you’ll be when you’ll be right back.",
  "yoink": "What you might say as you quickly grab something.",
  "bogus": "Fake, unfair, or just plain rubbish.",
  "deets": "A casual way to ask for the details.",
  "outie": "A belly button that sticks out.",
  "innie": "A belly button that dips inward.",
  "pants": "What a Brit might call something that’s rubbish.",
  "cheek": "Nerve, as in “the absolute ___ of it.”",
  "pwned": "Typing-game slang for being beaten decisively."
};

export const slangClues = {...originalClues, ...wiktionaryClues};

const originalOrder = Object.keys(originalClues);
const rotationStart = '2026-12-08';
const dayMs = 86400000;
// Dec 5–7 were already assigned. Put those three at the end of the new deck.
const held = originalOrder.slice(0,3);
const rotation = [...originalOrder.slice(3), ...Object.keys(wiktionaryClues)];
let seed = 0x7f5316ab;
for (let i = rotation.length - 1; i > 0; i--) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  const j = seed % (i + 1);
  [rotation[i], rotation[j]] = [rotation[j], rotation[i]];
}
rotation.push(...held);

export function slangAnswer(date) {
  if (date < rotationStart) return dailyAnswer(date, originalOrder);
  const index = Math.floor((Date.parse(date) - Date.parse(rotationStart)) / dayMs);
  return rotation[index % rotation.length];
}
