// THE GAMES: names, rules and the short line under each card. The cards are in cards.js.
//
//   hint        the line under each card
//   {A} {B}     the team names, drawn in their colors. {plays} is the team pointing
//   closeOnly   levels offered only to groups who know each other very well
//   art         the symbol, as [x, y, width, height, corner, rotation, outline]

const ORDER = ['deeper', 'take', 'dilemma', 'point', 'spectrum'];

const GAMES = {
  point: {
    name: 'The Pointing Game', tag: 'Guess who the group picks', minutes: 15,
    teamRules: ['Split into {A} and {B}.', 'One team reads. The other closes their eyes.', 'On “3, 2, 1, point!”, pick someone on your own team. You can pick yourself.', 'All picked the same person? Your team scores.'],
    rules: ['Read the card aloud.', 'Say “3, 2, 1, point!”', 'Point at anyone but yourself.', 'Whoever got picked has the last word.'],
    teamHint: 'Read it to {plays}, then say “3, 2, 1, point!”',
    hint: 'Say “3, 2, 1, point!” Not at yourself.',
    art: [[33, 2, 34, 34, 17], [4, 78, 20, 20, 10], [40, 78, 20, 20, 10], [76, 78, 20, 20, 10], [46, 43, 8, 29, 4], [26, 42, 8, 32, 4, '32 30 58'], [66, 42, 8, 32, 4, '-32 70 58']],
    closeOnly: ['Hard']
  },

  spectrum: {
    name: 'The Spectrum', tag: 'Rate it from 1 to 10', minutes: 10,
    rules: ['Read the scale aloud.', 'Pick your number in secret.', 'On “3, 2, 1”, show it on your fingers.', 'Furthest apart? Explain.'],
    hint: 'Say “3, 2, 1”. Show your number on your fingers.',
    art: [[3, 90, 7, 10, 3.5], [12.6, 81.4, 7, 18.6, 3.5], [22.2, 72.8, 7, 27.2, 3.5], [31.8, 64.2, 7, 35.8, 3.5], [41.4, 55.6, 7, 44.4, 3.5], [51, 47, 7, 53, 3.5], [60.6, 38.4, 7, 61.6, 3.5], [70.2, 29.8, 7, 70.2, 3.5], [79.8, 21.2, 7, 78.8, 3.5], [89.4, 12.6, 7, 87.4, 3.5]]
  },

  dilemma: {
    name: 'Moral Dilemmas', tag: 'A or B, then a twist', minutes: 15,
    rules: ['Read the situation and both choices.', 'On “3, 2, 1”, one finger for A, two for B.', 'Show the twist and vote again.'],
    hint: 'Say “3, 2, 1”. One finger for A, two for B.',
    art: [[8, 12, 36, 76, 18, '-10 50 50'], [58, 14, 33, 72, 16.5, '10 50 50', 6]]
  },

  take: {
    name: 'Defend Your Take', tag: 'Agree or disagree', minutes: 10,
    rules: ['Read it aloud.', 'On “3, 2, 1”, thumbs up or down.', 'Each side says why.'],
    hint: 'Say “3, 2, 1”. Thumbs up or down, then say why.',
    art: [[4, 4, 50, 50, 8], [49, 49, 46, 46, 7, '', 6]]
  },

  deeper: {
    name: 'A Little Deeper', tag: 'Questions worth asking', minutes: 20,
    rules: ['Hold the phone and ask everyone.', 'Each person answers or passes. You go last.', 'Hand the phone to the left.'],
    hint: 'Everyone answers or passes. You go last. Then pass the phone left.',
    art: [[4, 4, 92, 92, 46, '', 7], [21, 21, 58, 58, 29, '', 7], [38, 38, 24, 24, 12]]
  }
};
