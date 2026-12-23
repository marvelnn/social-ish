// EVERYTHING THE GAMES SAY LIVES HERE. Edit the words between the quotes.
//
// To add a card, copy a line, paste it below, and change the words.
//   prompt      what gets read aloud
//   followUp    the question shown after the reveal
//   a, b        the two choices (Moral Dilemmas)
//   twist       the hidden fact (Moral Dilemmas)
//   low, high   what 1 and 10 mean (The Spectrum)
//   needsHistory: true   hides the card from groups that just met or are a mix
//
// To stop using a card, delete its whole line.

const ORDER = ['deeper', 'take', 'dilemma', 'point', 'spectrum'];

const GAMES = {
  point: {
    name: 'The Pointing Game', tag: 'Guess who the group picks', minutes: 15, go: 'Point!',
    learn: 'Find out how your friends read you.',
    teamRules: ['One team reads the card aloud. The other team closes their eyes.', 'The phone counts down from 5.', 'Point at one person on your own team. You can pick yourself.', 'If everyone points at the same person, your team scores.'],
    rules: ['Read the card aloud.', 'The phone counts down from 5.', 'Everyone points at someone else.', 'Whoever got picked has the last word.'],
    art: [[33, 2, 34, 34, 17], [4, 78, 20, 20, 10], [40, 78, 20, 20, 10], [76, 78, 20, 20, 10], [46, 43, 8, 29, 4], [26, 42, 8, 32, 4, '32 30 58'], [66, 42, 8, 32, 4, '-32 70 58']],
    cards: {
      Easy: [
        { prompt: 'Who’s most likely to finish the leftovers and put the empty container back in the fridge?', followUp: 'What did you notice that made you pick them?' },
        { prompt: 'Who would spend ten minutes picking a movie and fall asleep first?', followUp: 'When did you last see it happen?' },
        { prompt: 'Who would make friends with the table next to us?', followUp: 'What would their opening line be?' },
        { prompt: 'Who’s most likely to say “on my way” while still in bed?', followUp: 'What gives them away?' },
        { prompt: 'Who would get lost with the map open?', followUp: 'Who would you want with them?' },
        { prompt: 'Who would pack snacks for a ten-minute drive?', followUp: 'Which snack, exactly?' },
        { prompt: 'Who would read every review before buying a water bottle?', followUp: 'What did they research last?' },
        { prompt: 'Who’s most likely to have forty tabs open right now?', followUp: 'What’s in the oldest one?' },
        { prompt: 'Who would turn a quick errand into a three-hour adventure?', followUp: 'Where would they end up?' },
        { prompt: 'Who would win an argument about something they looked up five minutes ago?', followUp: 'What topic would it be?' },
        { prompt: 'Who would befriend every dog on the street before noticing its owner?', followUp: 'What’s the dog’s name in this story?' },
        { prompt: 'Who’s most likely to cry at a commercial?', followUp: 'Which one got them?' },
        { prompt: 'Who would show up to a casual dinner a little too dressed up?', followUp: 'What are they wearing?' },
        { prompt: 'Who would be up for karaoke with zero warning?', followUp: 'What song do they pick?' }
      ],
      Medium: [
        { needsHistory: true, prompt: 'Who’s most likely to move to a new city and tell everyone once they’ve unpacked?', followUp: 'What did you notice that made you pick them?' },
        { needsHistory: true, prompt: 'Who would quietly learn a friend’s favorite recipe before they came to visit?', followUp: 'Has someone done something like that for you?' },
        { needsHistory: true, prompt: 'Who would give up a trip they’d planned for months to take a last-minute opportunity?', followUp: 'What would the opportunity have to be?' },
        { needsHistory: true, prompt: 'Who would notice you’re having a bad day before you said anything?', followUp: 'When have they done it?' },
        { needsHistory: true, prompt: 'Who’s most likely to say yes to a plan because they didn’t want to disappoint anyone?', followUp: 'How can you tell when they mean yes?' },
        { needsHistory: true, prompt: 'Who would keep a ticket stub for ten years?', followUp: 'What’s it from?' },
        { needsHistory: true, prompt: 'Who would start over in a new career at forty and be excited about it?', followUp: 'What would they become?' },
        { needsHistory: true, prompt: 'Who would rather fix your problem than hear about your feelings?', followUp: 'When is that exactly what you need?' },
        { needsHistory: true, prompt: 'Who’s most likely to remember something you said two years ago?', followUp: 'What have they remembered about you?' },
        { needsHistory: true, prompt: 'Who would celebrate your good news louder than their own?', followUp: 'What do they keep quiet about?' }
      ],
      Hard: [
        { needsHistory: true, prompt: 'Who’s most likely to confuse being needed with being loved?', followUp: 'How would you describe it?' },
        { needsHistory: true, prompt: 'Who would find it hardest to tell a friend the truth if it meant losing their trust?', followUp: 'What moment made you think of them?' },
        { needsHistory: true, prompt: 'Who might keep a promise long after the person they made it to would want them to let it go?', followUp: 'How would you describe it?' },
        { needsHistory: true, prompt: 'Who would find it hardest to say no to a friend, even after making a promise to themselves?', followUp: 'What would make that no easier?' },
        { needsHistory: true, prompt: 'Who’s most likely to keep something to themselves so nobody has to worry?', followUp: 'How would you want to find out?' },
        { needsHistory: true, prompt: 'Who would be the last to admit they’ve outgrown something they once loved?', followUp: 'Is that loyalty, or something else?' },
        { needsHistory: true, prompt: 'Who would forgive someone else for a mistake they’d never forgive in themselves?', followUp: 'What would you say to them about it?' },
        { needsHistory: true, prompt: 'Who would choose being honest over being liked, and still think about it for a week?', followUp: 'What did you see that made you pick them?' },
        { needsHistory: true, prompt: 'Who’s most likely to look calm while carrying the most?', followUp: 'What helps, and what doesn’t?' },
        { needsHistory: true, prompt: 'Who would walk away from something good because it didn’t feel like theirs?', followUp: 'Would you call that brave?' }
      ]
    }
  },

  spectrum: {
    name: 'The Spectrum', tag: 'Rate it from 1 to 10', minutes: 10, go: 'Fingers up!',
    learn: 'See how differently people read the same scale.',
    rules: ['Read the scale aloud.', 'Think of your number from 1 to 10.', 'On three, show it on your fingers.', 'Two people who disagree explain.'],
    art: [[3, 90, 7, 10, 3.5], [12.6, 81.4, 7, 18.6, 3.5], [22.2, 72.8, 7, 27.2, 3.5], [31.8, 64.2, 7, 35.8, 3.5], [41.4, 55.6, 7, 44.4, 3.5], [51, 47, 7, 53, 3.5], [60.6, 38.4, 7, 61.6, 3.5], [70.2, 29.8, 7, 70.2, 3.5], [79.8, 21.2, 7, 78.8, 3.5], [89.4, 12.6, 7, 87.4, 3.5]],
    cards: {
      Easy: [
        { prompt: 'How do you pack for a trip?', low: 'At the last minute', high: 'A week ahead', followUp: 'What would move your answer by two?' },
        { prompt: 'How do you feel about a surprise party for you?', low: 'Please don’t', high: 'My dream', followUp: 'What would make it better or worse?' },
        { prompt: 'How early do you get to the airport?', low: 'Doors closing', high: 'Three hours early', followUp: 'What’s your closest call?' },
        { prompt: 'How do you order at a restaurant?', low: 'Same thing always', high: 'Never the same twice', followUp: 'When did you last break your own rule?' },
        { prompt: 'How full is your phone battery most nights?', low: 'Nearly dead', high: 'Always charged', followUp: 'What does that say about you?' },
        { prompt: 'How do you reply to texts?', low: 'Three days later', high: 'Within a minute', followUp: 'Who gets a faster reply from you?' },
        { prompt: 'How spicy do you like your food?', low: 'Black pepper is a lot', high: 'I want to sweat', followUp: 'What’s the dish that taught you your limit?' },
        { prompt: 'How do you spend a free Saturday?', low: 'Not leaving bed', high: 'Booked by 9 am', followUp: 'What does your perfect one look like?' }
      ],
      Medium: [
        { prompt: 'When plans fall apart, what helps you reset?', low: 'Time alone', high: 'Talking it through', followUp: 'When did that last work?' },
        { prompt: 'When choosing a job, what pulls you more?', low: 'A predictable life', high: 'A steep learning curve', followUp: 'What would move your answer by two?' }
      ],
      Hard: [
        { prompt: 'When someone hurts you, what matters more in trusting them again?', low: 'What they intended', high: 'The impact it had', followUp: 'What would move your answer by two?' },
        { prompt: 'When a family tradition stops feeling right, what weighs more?', low: 'A shared bond', high: 'Your own beliefs', followUp: 'What would move your answer by two?' }
      ]
    }
  },

  dilemma: {
    name: 'Moral Dilemmas', tag: 'A or B, then a twist', minutes: 15, go: 'A or B!',
    learn: 'Find the detail that changes what feels fair.',
    rules: ['Read the situation and both choices.', 'On three, show one finger for A or two for B.', 'Reveal the twist, then vote again.', 'Talk about what changed.'],
    art: [[8, 12, 36, 76, 18, '-10 50 50'], [58, 14, 33, 72, 16.5, '10 50 50', 6]],
    cards: {
      Easy: [
        { prompt: 'You get the last two seats at a café.', a: 'Save one for your friend', b: 'Let someone waiting sit down', twist: 'Your friend texts that they’re still 20 minutes away.', followUp: 'Which part mattered most, before and after the twist?' },
        { prompt: 'You win a restaurant voucher at a group dinner.', a: 'Keep it', b: 'Use it toward tonight’s bill', twist: 'A friend paid for the raffle ticket and handed it to you.', followUp: 'What would have changed your vote?' },
        { prompt: 'A cashier gives you $20 too much in change.', a: 'Give it back', b: 'Keep it and move on', twist: 'You’re already home when you notice.', followUp: 'How far would you go to return it?' },
        { prompt: 'Your roommate’s leftovers have been in the fridge for four days.', a: 'Eat them', b: 'Leave them alone', twist: 'They texted earlier that they’re excited to get home and eat.', followUp: 'What’s the rule in your home?' },
        { prompt: 'A friend gives you a gift you don’t like.', a: 'Tell them kindly', b: 'Say you love it', twist: 'They ask why you never use it.', followUp: 'What would you want a friend to do with your gift?' },
        { prompt: 'You find a great spot that never has a line.', a: 'Post about it', b: 'Keep it to yourself', twist: 'The owner tells you business has been slow.', followUp: 'What would have changed your vote?' },
        { prompt: 'You and a friend both want the last ticket to a show.', a: 'Flip a coin', b: 'Let the bigger fan have it', twist: 'Your friend found out about the show from you.', followUp: 'How would you decide who the bigger fan is?' },
        { prompt: 'You accidentally see your own surprise party being planned.', a: 'Act surprised', b: 'Tell them you know', twist: 'They’re inviting someone you’d rather not see.', followUp: 'Who here would keep the secret best?' }
      ],
      Medium: [
        { prompt: 'Two friends have fallen out.', a: 'Invite both to your birthday', b: 'Celebrate with each separately', twist: 'One says a separate invitation would feel like being pushed out.', followUp: 'Which part mattered most, before and after the twist?' },
        { prompt: 'A friend asks for feedback on a speech the night before a wedding.', a: 'Flag a joke that could land badly', b: 'Leave it alone', twist: 'The couple specifically asked for that joke.', followUp: 'What would have changed your vote?' }
      ],
      Hard: [
        { prompt: 'A friend tells you privately that they broke something everyone has agreed to pay for.', a: 'Keep their confidence', b: 'Tell the group before anyone pays', twist: 'They can pay next month, but telling everyone now could cost them their housing.', followUp: 'Which part mattered most, before and after the twist?' },
        { prompt: 'You promised a sibling you’d take over the family business.', a: 'Honor the promise', b: 'Accept a rare opportunity elsewhere', twist: 'Your sibling already turned down their own opportunity because they counted on you.', followUp: 'What would have changed your vote?' }
      ]
    }
  },

  take: {
    name: 'Defend Your Take', tag: 'Agree or disagree', minutes: 10, go: 'Thumbs!',
    learn: 'Find out where people draw the line.',
    rules: ['Read the statement aloud.', 'On three, thumbs up or thumbs down.', 'Someone from each side gives an example.', 'Vote again if anyone moved.'],
    art: [[4, 4, 50, 50, 8], [49, 49, 46, 46, 7, '', 6]],
    cards: {
      Easy: [
        { prompt: 'The person who cooks gets to pick the music.', followUp: 'What’s the smallest change that would make you switch sides?' },
        { prompt: 'It’s fine to start eating before everyone’s food arrives.', followUp: 'What’s the exception?' },
        { prompt: 'Window seat controls the window shade.', followUp: 'What’s the exception?' },
        { prompt: '“Let’s hang out soon” doesn’t count as making plans.', followUp: 'Who here says it most?' },
        { prompt: 'The driver gets the final say on the route.', followUp: 'What’s the smallest change that would make you switch sides?' },
        { prompt: 'A birthday can be celebrated for a whole week.', followUp: 'What’s the longest you’d allow?' },
        { prompt: 'If you’re the last one to arrive, you pay for the first round.', followUp: 'What excuse would get you out of it?' },
        { prompt: 'A movie is better when you know nothing about it.', followUp: 'What’s the exception?' }
      ],
      Medium: [
        { prompt: 'A close friend should tell you if they dislike the person you’re dating.', followUp: 'What’s the smallest change that would make you switch sides?' },
        { prompt: 'Making plans matters as much as showing up for them.', followUp: 'What’s the exception?' }
      ],
      Hard: [
        { prompt: 'You owe someone an apology for breaking a promise even if keeping it would have hurt you.', followUp: 'What’s the smallest change that would make you switch sides?' },
        { prompt: 'A friend who asks you to keep a secret gets to decide when your obligation ends.', followUp: 'What’s the exception?' }
      ]
    }
  },

  deeper: {
    name: 'A Little Deeper', tag: 'Questions worth asking', minutes: 20, go: '',
    learn: 'Hear what someone wants you to understand.',
    rules: ['Hold the phone and ask everyone the question.', 'Take ten quiet seconds, then each person answers or passes.', 'Whoever asked goes last.', 'Hand the phone to the left. They ask the next one.'],
    art: [[4, 4, 92, 92, 46, '', 7], [21, 21, 58, 58, 29, '', 7], [38, 38, 24, 24, 12]],
    cards: {
      Easy: [
        { prompt: 'What tiny thing instantly makes you feel at home?', followUp: 'Would you like to say more, or leave it there?' },
        { prompt: 'What’s something you’d happily teach us in five minutes?', followUp: 'Who taught you?' },
        { prompt: 'What’s a small thing that instantly improves your day?', followUp: 'When did it last happen?' },
        { prompt: 'What’s a song you’ll never skip?', followUp: 'Where does it take you?' },
        { prompt: 'What’s the best meal you’ve had this year?', followUp: 'Who were you with?' },
        { prompt: 'What’s something you’re weirdly good at?', followUp: 'How did you find out?' },
        { prompt: 'What’s a place you’d take all of us if you could?', followUp: 'What would we do first?' },
        { prompt: 'What did you love doing at ten years old?', followUp: 'When did you last do it?' }
      ],
      Medium: [
        { prompt: 'What’s a small gesture you wish people knew meant a lot to you?', followUp: 'Would you like to say more, or leave it there?' },
        { prompt: 'What’s something you used to want that you’re glad you didn’t get?', followUp: 'Would you like to say more, or leave it there?' }
      ],
      Hard: [
        { prompt: 'What part of being dependable do you enjoy, and what part do you wish someone would take off your hands?', followUp: 'Would you like to say more, or leave it there?' },
        { prompt: 'When have you missed a version of yourself you worked hard to grow out of?', followUp: 'Would you like to say more, or leave it there?' }
      ]
    }
  }
};
