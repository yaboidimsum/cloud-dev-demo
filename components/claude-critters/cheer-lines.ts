// What each Claude says at Book a call, by the look it wears: `yay` when they come over, `more` when the
// visitor changes another word, `aw` when the visitor wanders off and they go home.
type Lines = { yay: string[]; more: string[]; aw: string[] };

export const ANYONE: Lines = {
  yay: [
    "We won’t be jobless!",
    "Finally!",
    "Woohoo, a customer!",
    "A customer! Everyone act natural.",
    "Somebody put the coffee on.",
    "Quick, someone update the README.",
    "I’ll tidy up the commit history.",
    "Is this a real one? It’s a real one!",
    "Tell Awan! No wait, they’ll know.",
    "This is not a drill!",
  ],
  more: ["Ooh, good choice.", "Yes! That one!", "Keep going, keep going.", "We can do that. We can definitely do that.", "Even better!", "Love that."],
  aw: [
    "Maybe next time.",
    "Aw man.",
    "They’ll be back. Probably.",
    "Back to pacing, then.",
    "I had a whole demo ready.",
    "It was the 30 minutes, wasn’t it.",
    "So close.",
    "We’ll get the next one.",
  ],
};

export const BY_LOOK: Record<string, Lines> = {
  top: {
    yay: ["I’ll warm up the terminal!", "Customer! Everyone look busy.", "I knew that sentence would work.", "First in line, as always!", "I’ve been waiting at the top all day for this."],
    more: ["Ooh, I’ll make a note.", "Adding it to the plan."],
    aw: ["I’ll keep the terminal warm.", "Back to the top of the page.", "Aw. Nothing to commit."],
  },
  press: {
    yay: ["Extra! Extra! Customer on Home!", "Front page tomorrow: we’re hired!", "Stop the presses! No, start them!", "Read all about it: a booking!", "Headline: Claudes not jobless after all."],
    more: ["Ooh, a juicy detail!", "Hold the front page!"],
    aw: ["Pulling the headline.", "No news is… no news.", "Back to the crossword.", "Tomorrow’s paper, then."],
  },
  "work-heading": {
    yay: ["A commission! At last!", "I’ll prime a fresh canvas!", "Finally, someone who appreciates art!", "I’ve been saving this shade of blue.", "Bring the easel, it’s happening!"],
    more: ["Bold choice. I respect it.", "Ooh, what a palette."],
    aw: ["The canvas stays blank.", "Art is suffering. I am art.", "Aw. I’d mixed the paint.", "Maybe next time, patron."],
  },
  "games-heading": {
    yay: [
      "I won’t be gaming again all night!",
      "Pausing my run for this. Respect.",
      "Player two has entered the game!",
      "Achievement unlocked: first customer!",
      "Saving my game. We’ve got work!",
      "GG, unemployment. GG.",
    ],
    more: ["Combo!", "Nice pick, speedrunner.", "Critical hit!"],
    aw: ["Back to grinding, then.", "Respawning at my desk.", "Aw man, a fake-out.", "Unpausing. Sigh.", "Game over. Insert coin?"],
  },
  "testimonials-heading": {
    yay: ["Plot twist! Someone booked!", "Chapter one: the customer arrives.", "I put my good glasses on for this.", "Finally, a sequel!", "I’ll bookmark this moment."],
    more: ["Ooh, a twist.", "Reading that twice. Lovely."],
    aw: ["Not the ending I wanted.", "Aw. I’d dog-eared the page.", "To be continued, I suppose.", "Back to chapter one."],
  },
  "places-heading": {
    yay: ["Clear my calendar! Oh, it’s clear.", "I’ve worn this tie for weeks for this!", "Synergy! Actual synergy!", "Let’s circle back… to being employed!", "I’ll book the meeting room!"],
    more: ["Great, let’s align on that.", "Love that for the roadmap."],
    aw: ["Let’s table this.", "Per my last email: aw man.", "Loosening the tie.", "Rescheduling my hopes."],
  },
  "education-heading": {
    yay: ["All that studying paid off!", "My first real job! Kind of!", "Finally, my degree in Awan is useful.", "Tossing my cap! Careful, it’s pointy.", "Is this… a career?"],
    more: ["A+ choice.", "Top marks for that one."],
    aw: ["Back to the library.", "Maybe next semester.", "Aw. I’ll keep studying, then.", "Failed the pop quiz."],
  },
  "activity-heading": {
    yay: ["Something’s finally growing!", "Green squares for days!", "I knew if we watered it, they’d come.", "Water the calendar, we’re booked!", "It’s blooming! It’s really blooming!"],
    more: ["Ooh, that’ll grow nicely.", "A fresh sprout!"],
    aw: ["Not this season.", "Aw. Back to weeding.", "It’ll sprout next time.", "Dry spell, then."],
  },
  "book-heading": {
    yay: ["Line one! Customer on line one!", "Thank you for calling Awan, please hold!", "I’ve rehearsed this for months.", "Patching you through! Probably!", "Headset on. Voice on. Let’s go."],
    more: ["Noted. Writing that down.", "Great, I’ll pencil that in."],
    aw: ["Call dropped.", "And… they hung up.", "Aw man. Dial tone.", "I’ll keep the line open."],
  },
  footer: {
    yay: ["Wha— a customer? I’m up! I’m up!", "Five more minu— no, a customer!", "I was dreaming about this.", "Woke up for this. Worth it."],
    more: ["Mm, nice one. Zzz.", "Yawn. Good pick."],
    aw: ["Back to bed, then.", "Zzz. Wake me next time.", "Aw. Was it a dream?", "Night, everyone."],
  },
  santa: {
    yay: ["Best Christmas present ever!", "You’re on the nice list now!", "Ho ho ho! We’re hired!", "I’ll wrap the invite in a bow.", "Checked it twice: a real booking!"],
    more: ["Nice-list material.", "Ooh, that’s a good gift."],
    aw: ["Coal in my stocking.", "Maybe next Christmas.", "Ho… ho… no.", "Aw. I’ll rewrap the present."],
  },
  party: {
    yay: ["Party time! Pop a balloon! Not mine.", "Merged into the calendar!", "This calls for hats. I brought hats.", "Confetti! We have confetti, right?", "Woohoo! First party of the year!"],
    more: ["Woo! Another one!", "Best party ever."],
    aw: ["Party’s over.", "Deflating a little.", "Aw. I blew up so many balloons.", "Saving the hats for next time."],
  },
  coffee: {
    yay: ["This calls for kopi susu number four!", "I’ll make a fresh pot!", "Caffeinated and employed!", "Finally, a reason for this much coffee.", "Jakarta’s best kopi for Jakarta’s best client!"],
    more: ["Extra shot for that one.", "Ooh, a strong pick."],
    aw: ["My kopi went cold.", "Pouring it back.", "Aw. Decaf feelings.", "More coffee for me, then."],
  },
  camera: {
    yay: ["Say cheese! A customer!", "Hold still, this one’s for the portfolio!", "Flash on! It’s happening!", "Capturing the moment!", "This is going on /kaleidoscope."],
    more: ["Click! Got it.", "Ooh, great angle."],
    aw: ["Blurry. Didn’t count.", "Lens cap back on.", "Aw. Out of focus.", "Maybe the next shot."],
  },
  hardhat: {
    yay: ["Break ground! We’ve got a build!", "Hard hats on, everyone!", "Finally, a real building project!", "I’ll fetch the big wrench!", "Scaffolding’s going up!"],
    more: ["Solid foundation.", "That’ll hold weight."],
    aw: ["Site’s closed.", "Aw. Packing up the tools.", "Permit denied, I guess.", "Back to fixing folders."],
  },
  crown: {
    yay: ["A royal audience! At last!", "By royal decree: we’re hired!", "The crown approves!", "Long live the client!", "My kingdom for this customer!"],
    more: ["A royal choice!", "The court is pleased."],
    aw: ["Dismiss the court.", "Uneasy lies the head.", "The kingdom waits.", "Abdicating. Temporarily."],
  },
  pirate: {
    yay: ["Treasure ahoy! A customer!", "Hoist the sails, we’re hired!", "Arr! Plunder! I mean, pay!", "All hands on deck!", "X marks the calendar!"],
    more: ["Arr, a fine choice.", "That be gold!"],
    aw: ["Lost at sea.", "Aw. Back to swabbing.", "Shiver me timbers. Never mind.", "The treasure was the call we almost had."],
  },
  umbrella: {
    yay: ["The rain stopped! A customer!", "Sunshine! Somebody booked!", "Folding the umbrella, it’s happening!", "Even Jakarta rain can’t stop this!"],
    more: ["Clear skies on that one.", "Ooh, a sunny pick."],
    aw: ["And it’s raining again.", "Umbrella back up.", "Cloudy, with a chance of next time.", "Drip."],
  },
  viking: {
    yay: ["To the longboats! We sail to work!", "The raiding party has a client!", "Skål! A customer!", "Sound the horn! We’re hired!"],
    more: ["A worthy choice!", "Skål to that!"],
    aw: ["The fjord is quiet.", "Back to the mead hall.", "Rowing home.", "Not today, Odin."],
  },
  flowers: {
    yay: ["Everything is blooming!", "Spring came early this year!", "I’ll pick a bouquet for the call!", "Petals everywhere! Happy petals!"],
    more: ["So pretty!", "That one smells nice."],
    aw: ["Wilting a little.", "Next spring, then.", "Pressing this one in a book.", "Aw. The petals fell."],
  },
  detective: {
    yay: ["Case cracked: a customer!", "Elementary! Someone booked!", "I deduced this would happen.", "A clue! They want a call!"],
    more: ["Interesting. Very interesting.", "A vital clue!"],
    aw: ["The trail went cold.", "Case closed. Unsolved.", "Aw. A red herring.", "Back to the magnifying glass."],
  },
  cat: {
    yay: ["Purrfect! A customer!", "Meow-velous news!", "I’ll knock something off the desk to celebrate!", "Nine lives, and finally a job!"],
    more: ["Mrrp! Good one.", "Purr."],
    aw: ["Hiss. Fine.", "Back to napping in the sun.", "I didn’t want them anyway.", "Aw. Knocking the calendar off the desk."],
  },
};

/** A shuffled bag per look and mood, so nobody says the same thing twice before running out. Mostly its own lines, some everyone's. */
const bags = new Map<string, string[]>();
export function line(look: string, mood: keyof Lines) {
  const id = `${look}:${mood}`;
  let bag = bags.get(id);
  if (!bag?.length) {
    const own = BY_LOOK[look]?.[mood] ?? [];
    const shared = [...ANYONE[mood]].sort(() => Math.random() - 0.5).slice(0, Math.max(1, Math.ceil(own.length / 3)));
    bag = [...own, ...shared].sort(() => Math.random() - 0.5);
    bags.set(id, bag);
  }
  return bag.pop()!;
}
