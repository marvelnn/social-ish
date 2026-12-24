# social-ish

**Get a little personal.** Games for strangers, friends, and everyone in between.

social-ish is a phone-first website with five games for people hanging out in person. Pick one, pass the phone, and learn something about each other. There is nothing to download and no account.

**Status:** working prototype. It has not been tested with real groups yet.

## The problem

Good get-to-know-you games need a card deck that nobody brought. The usual workaround is asking an AI chat for questions and running the game by hand. This site runs the game: it hides the cards, counts down out loud, tracks turns and keeps score.

## The games

| Game | How it works |
| --- | --- |
| The Pointing Game | Two teams try to point at the same teammate with their eyes closed |
| The Spectrum | Everyone shows a number from 1 to 10 on their fingers |
| Moral Dilemmas | Vote A or B, see a twist, vote again |
| Defend Your Take | Thumbs up or down, then explain |
| A Little Deeper | One person asks, everyone answers, the phone moves left |

## Product decisions

- **One shared phone.** Groups can start right away, and people look at each other instead of a screen.
- **How well you know each other is separate from how deep you go.** Groups with strangers in them don't get cards that need shared history.
- **Drinks are optional and never a penalty.** With drinks on, everyone sips together after each card.
- **Answers stay in the room.** The site saves settings and your place in the game on your own phone for up to two hours. It never asks for or stores what anyone said.

## Changing things

| To change | Edit |
| --- | --- |
| Cards (1,500: 100 per level in each game) | `cards.js` |
| Rules, follow-up questions and game names | `games.js` |
| Colors and sizes | `styles.css` |
| How the games run | `app.js` |

To run it, open `index.html` in a browser. There is no build step.

## Credits

The title page is set in [Caveat Brush](https://fonts.google.com/specimen/Caveat+Brush), questions and buttons in [Unbounded](https://fonts.google.com/specimen/Unbounded) and small text in [Figtree](https://fonts.google.com/specimen/Figtree). All three are used under the SIL Open Font License (see `fonts/`).
