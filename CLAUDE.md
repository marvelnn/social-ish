# social-ish

Phone-first website with five social games for people in the same room. Live at https://marvelnn.github.io/social-ish/

The owner directs the product and is not technical. Explain what changed in plain words, say what to click when they need to do something, and give an honest opinion when an idea has a problem.

## How it is built

Plain HTML, CSS and JavaScript. No build step, no framework, no database, no accounts. Open `index.html` through a local server to run it.

| File | What it holds |
| --- | --- |
| `cards.js` | The 1,500 cards: 100 per level (Easy, Medium, Hard) in each game. Each has a unique `id` |
| `games.js` | Game names, rules, symbols, the hint under each card, and `closeOnly` levels |
| `app.js` | Runs the games and draws every screen |
| `styles.css` | Colors (at the top), fonts and layout |
| `index.html` | Page title, link preview and icons |

GitHub Pages publishes the `main` branch. Anything merged into `main` is live for everyone about a minute later.

## Product decisions already made

- In person first. Online play comes later. Social games, not only party games.
- One shared phone. In A Little Deeper the phone is passed to the left, never left in the middle of a table.
- The games are never ranked. Same-size circles, alphabetical order.
- How well the group knows each other is separate from how deep the cards go. Every group starts on Easy, and the level never rises on its own.
- Hard in The Pointing Game is only for groups who know each other very well.
- The Pointing Game: teams at 6 or more players, pointing only at your own team, and pointing at yourself counts. Team A is yellow and Team B is blue, and the screen takes the color of the team holding the phone. When asking if a team matched, it takes that team's color. With 3 to 5 players there are no teams, no score and no pointing at yourself.
- Only The Pointing Game keeps score.
- No countdowns. The person holding the phone says "3, 2, 1".
- No follow-up question after a card.
- At most two main buttons, side by side: the way out on the left, the way forward on the right. Skip card swaps the card, and End game is at the top. Neither has a penalty.
- Back is at the top left of every game screen and undoes one tap, including a score.
- Levels are chosen on the rules page, not during a game.
- Drinks are optional. When on, everyone sips together after each card, and any drink counts. A sip is never a penalty for losing, passing or sharing.
- Never ask for or store what people say. Only settings and the place in the game are saved, on the phone, for two hours.

## Look and wording

- Headline: "Get a little personal." Under it: "Games for strangers, friends, and everyone in between." Then "Pick a game".
- Do not say that you need one phone to pass around on the title page. The owner removed it.
- The logo is small, at the bottom right. Its two i's are people with coral and blue heads.
- Caveat Brush on the title page. Unbounded for questions, buttons and rules pages. Figtree for small text.
- Off-white home screen, navy cards, one bright color per game. No green background.
- Write simply. No em dashes.

## Before finishing a change

1. Play a full round of any game you touched, at 390 by 844 and at 375 by 667. The card and its main button must fit without scrolling.
2. Check that no card repeats in a session, and that every card id is unique.
3. Check that the title page scrolls down to the logo.

## Open questions

- Drinks: a sip after every card, or every third card?
- Moral Dilemmas: mix in hot takes and this-or-that? It would overlap with Defend Your Take.
- The cards have not been tested with real groups. Friend tests decide which ones to cut.
- Someone else registered social-ish.com and social-ish.app in December 2026. The owner is considering playsocialish.com.
