// THE GAMES: names, rules and the questions that follow each card. The cards are in cards.js.
//
//   followUps   shown after a card, taking turns
//   closeOnly   levels offered only to groups who know each other very well
//   art         the symbol, as [x, y, width, height, corner, rotation, outline]

const ORDER = ['deeper', 'take', 'dilemma', 'point', 'spectrum'];

const GAMES = {
  point: {
    name: 'The Pointing Game', tag: 'Guess who the group picks', minutes: 15, go: 'Point!',
    learn: 'Find out how your friends read you.',
    teamRules: ['One team reads the card aloud. The other team closes their eyes.', 'The phone counts down from 5.', 'Point at one person on your own team. You can pick yourself.', 'If everyone points at the same person, your team scores.'],
    rules: ['Read the card aloud.', 'The phone counts down from 5.', 'Everyone points at someone else.', 'Whoever got picked has the last word.'],
    art: [[33, 2, 34, 34, 17], [4, 78, 20, 20, 10], [40, 78, 20, 20, 10], [76, 78, 20, 20, 10], [46, 43, 8, 29, 4], [26, 42, 8, 32, 4, '32 30 58'], [66, 42, 8, 32, 4, '-32 70 58']],
    closeOnly: ['Hard'],
    followUps: ['What did you notice that made you pick them?', 'Does the person picked agree?', 'Who was your second choice, and why?', 'How would the person picked describe it?']
  },

  spectrum: {
    name: 'The Spectrum', tag: 'Rate it from 1 to 10', minutes: 10, go: 'Fingers up!',
    learn: 'See how differently people read the same scale.',
    rules: ['Read the scale aloud.', 'Think of your number from 1 to 10.', 'On three, show it on your fingers.', 'Two people who disagree explain.'],
    art: [[3, 90, 7, 10, 3.5], [12.6, 81.4, 7, 18.6, 3.5], [22.2, 72.8, 7, 27.2, 3.5], [31.8, 64.2, 7, 35.8, 3.5], [41.4, 55.6, 7, 44.4, 3.5], [51, 47, 7, 53, 3.5], [60.6, 38.4, 7, 61.6, 3.5], [70.2, 29.8, 7, 70.2, 3.5], [79.8, 21.2, 7, 78.8, 3.5], [89.4, 12.6, 7, 87.4, 3.5]],
    followUps: ['What’s the story behind your number?', 'What would move your answer by two?', 'Would you have said the same five years ago?', 'Whose number surprised you most?']
  },

  dilemma: {
    name: 'Moral Dilemmas', tag: 'A or B, then a twist', minutes: 15, go: 'A or B!',
    learn: 'Find the detail that changes what feels fair.',
    rules: ['Read the situation and both choices.', 'On three, show one finger for A or two for B.', 'Reveal the twist, then vote again.', 'Talk about what changed.'],
    art: [[8, 12, 36, 76, 18, '-10 50 50'], [58, 14, 33, 72, 16.5, '10 50 50', 6]],
    followUps: ['Which part mattered most, before and after the twist?', 'What would have changed your vote?', 'Has anything like this happened to you?']
  },

  take: {
    name: 'Defend Your Take', tag: 'Agree or disagree', minutes: 10, go: 'Thumbs!',
    learn: 'Find out where people draw the line.',
    rules: ['Read the statement aloud.', 'On three, thumbs up or thumbs down.', 'Someone from each side gives an example.', 'Vote again if anyone moved.'],
    art: [[4, 4, 50, 50, 8], [49, 49, 46, 46, 7, '', 6]],
    followUps: ['What’s the smallest change that would make you switch sides?', 'What’s the exception?', 'Where did you pick up that opinion?', 'Did anyone just change your mind?']
  },

  deeper: {
    name: 'A Little Deeper', tag: 'Questions worth asking', minutes: 20, go: '',
    learn: 'Hear what someone wants you to understand.',
    rules: ['Hold the phone and ask everyone the question.', 'Take ten quiet seconds, then each person answers or passes.', 'Whoever asked goes last.', 'Hand the phone to the left. They ask the next one.'],
    art: [[4, 4, 92, 92, 46, '', 7], [21, 21, 58, 58, 29, '', 7], [38, 38, 24, 24, 12]],
    followUps: ['Would you like to say more, or leave it there?', 'Whose answer do you want to hear more about?', 'Did anyone’s answer surprise you?']
  }
};
