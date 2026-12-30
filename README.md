# Bermuda

An original sea-trading board game for your phone's browser, for two to four players (any mix of people and bots). Made by SweetPea Studio.

Carry oil, bananas, coffee and sugar from port to port, sell them at a market, and be first to the target. Nine maps, each with its own routes and its own trouble: storms, pirates, an oil slick, a volcano, police with spotlights, a great white shark.

## Play

Tap the dice, then a ship, then where it goes. A ship never sails further than it rolled: storms and full docks are walls, and ships queue behind them. Land on a swirl and a storm is yours to steer: tap an arrow to send it that way. It only vaguely listens: it can veer well off to either side, and goes as far as it likes. It keeps a ship it swallows for five goes, or for one on the maps where you start with a single ship. The **?** button explains the rest.

Tap the paint pot under a ship on the first screen to change its colour, yours or a bot's.

To run it on a computer, serve this folder and open the address it prints:

```
python3 -m http.server
```

There is nothing to install or build.

## Play with friends

Tap **Play with friends**, start a game and send the invite. Each person plays on their own phone. There is nothing to set up and no account to make.

The phone that starts the game also runs it, so keep the game open on that phone. If it closes, the others wait until it comes back.

How it is kept safe:

- No accounts, names, chat or adverts
- Each game has an eight-letter code. A free public service, [PeerJS](https://peerjs.com), introduces the phones, and after that they talk to each other. Everything they say is locked with a key made from the code, so that service cannot read the game or get into it
- Nobody new can get in once a game has started
- Each seat has its own secret key, kept on that player's phone
- The starting phone rolls the dice, keeps the money and checks every move. It accepts only requests like "roll" or "send that ship there", and cuts off anything else
- The other phones link only to the starting phone. That phone and each friend's can see each other's internet address, as with most direct calls and games
- If a friend disappears, a bot plays for them until they come back

Some strict office or school networks block direct links.

## Files

- `index.html`, `game.js`: the game
- `maps.js`: the nine maps, as plain data
- `referee.js`: the rules, the private room and the locked line between phones
- `sea.jpg`, `isles.jpg`: artwork
- `app/`: the versions to download, for Android and computers
- `music.mp3`: the background music, "Caribbean Beach" by Music_For_Videos from Pixabay (see `third-party-licenses/music.txt`), cut to loop without a gap. If you replace it, change `TURN` and `ROUND` in `game.js` to match
- `three.min.js` (three.js) and `peerjs.min.js` (PeerJS): 3D drawing and linking phones, both open source (notices in `third-party-licenses/`)
- `tests/`: checks that solo and online games follow the same rules
- `fonts/`: Bermuda Fell, a lightly changed IM Fell DW Pica Italic by Igino Marini, under the SIL Open Font License (see `fonts/OFL.txt`)

The rules are written down twice, in `game.js` for one phone and in `referee.js` for friends. If you change one, change the other.

To check that they still agree, run this with [Node.js](https://nodejs.org) 22 or newer. It plays the same games by both and says where they first differ. There is nothing to install, and GitHub runs it on every change:

```
node --test
```

Games are saved in the browser of the phone they are played on.

## Licence

Copyright (c) 2026 SweetPea Studio. All rights reserved. You are welcome to play the game and read the code; for anything else, please ask first. See `LICENSE.txt`. The libraries, the music and the font belong to their makers and keep their own terms.
