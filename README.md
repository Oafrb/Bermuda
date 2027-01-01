# Bermuda

An original sea-trading board game for your phone's browser, for two to four players (any mix of people and bots). Made by SweetPea Studio.

Carry oil, bananas, coffee and sugar from port to port, sell them at a market, and be first to the target. Nine maps, each with its own routes and its own trouble: storms, pirates, an oil slick, a volcano, police with spotlights, two great white sharks.

## Play

Tap the dice, then a ship, then where it goes. A ship never sails further than it rolled, whoever sails it, unless it is a speedster (two steps more): storms and full docks are walls, and ships queue behind them. Land on a swirl and a storm is yours to steer: tap an arrow to send it that way. It only vaguely listens: it can veer well off to either side, and goes as far as it likes. It keeps a ship it swallows for five goes, or for one on the maps where you start with a single ship. The **?** button explains the rest.

A game lasts 50 turns each at most; then whoever has most money wins. Winning a map earns one to three stars: three for a win in under 50 turns with no ship lost to a storm, two with one ship lost, one for any win. Bots play at three levels: Easy, Normal and Deadly. Deadly bots fill up at one call and go for the people. **Tutorial**, on the map screen, is a short game that explains itself: a chance card, a sale, a robbery, the shipyard, steering the storm, loading, and a win, in about eight turns. Its dice, cards and rival are arranged so that each comes up in order. The shipyard shows your ship, to turn and look at closely, and sells colours, flags and stickers for stars. It also shows the ship tree: the stars you have won open the tanker (2), the speedster (5), the submarine (9) and the battleship (14), without being spent, and an open ship can then be bought at a shipyard on the map. Bots can buy more of them on the later maps.

When people play together, on their own phones or several at one, it is a game apart: every ship can be bought at the yards on the map, and every colour, flag and sticker is free to wear, whatever the stars. What is worn there is kept apart from the saves, and winning adds no stars or maps to them. With friends, **Shipyard** is in the waiting room, beside the invite, and everyone sees how each ship is dressed. After a game the phone that started it can take everyone back there. On one phone it is the usual tab, with a ship to tap for each person.

The map screen is an ocean with an island for each map. Sail your ship to one and press **Play** there. On a phone, drag anywhere on the water; on a computer, use the arrow keys or WASD and Enter, or hold the mouse button down and the ship follows. The dashes on the water lead from each map to the next, gold as far as you have won. The big island in the middle is the shipyard, with green dashes leading to it: press **Enter** there. You sail the ship you last chose in it, in its own paint, flag and sticker; one that is still locked cannot be sailed. Each save remembers where its ship was left.

The first screen has three saves. Tap one to open its maps, or tap an empty one to start afresh; the bin beside a save deletes it for good. Each keeps its own stars, maps won, shipyard and game under way, which **Continue** on the map screen goes back to.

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

- `index.html`: the page, which loads everything else
- `css/game.css`: how the menus, cards and dialogs look
- `sw.js`: keeps a copy of the game on a phone that has it on its home screen, so that it opens at once and plays without a signal
- `js/maps.js`: the nine maps and the tutorial, as plain data
- `js/game/`: the game on one phone, one file for each part of it, listed below
- `js/referee.js`: the rules for a friends' game, the private room and the locked line between phones
- `js/art.js`: the two pictures in `images/` that the board is painted with, packed as text so that they arrive with the page. If you change a picture, change it here too
- `js/lib/`: three.js and PeerJS, for 3D drawing and linking phones, both open source (notices in `third-party-licenses/`)
- `images/`: artwork and icons
- `audio/music.mp3`: the background music, "Caribbean Beach" by Music_For_Videos from Pixabay (see `third-party-licenses/music.txt`), cut to loop without a gap. If you replace it, change `TURN` and `ROUND` in `js/game/sound.js` to match
- `fonts/`: Lilita One by Juan Montoreano, under the SIL Open Font License (see `fonts/OFL.txt`)
- `tests/`: checks that solo and online games follow the same rules, and that every file is where the page expects it
- `tools/stamp.js`: run it after any change in `js/` or `css/` (see below)

### `js/game/`, in the order the page loads it

| File | What is in it |
| --- | --- |
| `setup.js` | The numbers of the game (prices, fees, distances), its state, saving |
| `sound.js` | Every sound, and the music |
| `paper.js` | Buttons, panels, lettering, score strip, the menu on the first screen |
| `view.js` | The lanes and their steps, the renderer and its screen effects |
| `water.js` | The sea, and the lanes drawn on it |
| `models.js` | Helpers for building models, and small ones: cargo, palms, huts |
| `islands.js` | Ports, oil slick, volcano, market boards, beaches, and how foam looks |
| `ships.js` | The five kinds of ship, the special paints (rainbow, chrome and so on), smoke, cargo on deck |
| `yards.js` | The shipyards on the board: a dry dock for each ship, with its gate and its water, the crane that runs up and down, the ship it fits out, the sign |
| `storm.js` | The storm's looks and lightning |
| `dangers.js` | Pirates, police and shark |
| `dice.js` | What the dice look like, and where they float |
| `scenery.js` | Chance rafts, crossroads, buoy, the lanterns along the lanes at night, seagulls |
| `throwing.js` | A throw of the die, and the arrows for steering a storm |
| `motion.js` | Animation, and how a ship moves along a lane |
| `choosing.js` | Where a ship can go, picking one, the pictures on the cards |
| `plank.js` | The pirates' boarding plank, and the cargo they carry off over it |
| `rocks.js` | The rocks the volcano throws: their shape, fire and smoke, and how they land |
| `volcano.js` | The volcano's own smoke, and the lava that runs down it and drips into the sea |
| `guns.js` | The battleship's guns: the turret, flash and smoke, and the holes they leave |
| `events.js` | Pirate raids, eruptions, police rounds, monsoon, chance cards |
| `ending.js` | The end of a game: the count of cargo sold, places, stars |
| `trade.js` | Buying, selling, forklifts, the shipyard |
| `splash.js` | Everything the water does when touched: foam, spray, rings, wakes, and what they rock |
| `moves.js` | Sailing, robbing a ship, the storm's moves, cards |
| `bots.js` | How a computer player decides |
| `lesson.js` | The tutorial: what it says, and the dice, cards and rival that bring each thing up in turn |
| `home.js` | The island behind the first screen |
| `screen.js` | Fitting the board to the screen, each frame, the guide |
| `touch.js` | Taps and buttons, choosing paint and dice, leaving and resuming |
| `drydock.js` | The dry dock at the shipyard: afloat in the harbour, with stilts under the ship, a crane and its swinging lamp, and the camera that goes round it all |
| `dressing.js` | The flags and stickers as drawings, and how each kind of ship wears them |
| `shipyard.js` | The shipyard in the menu: trying things on, spending stars |
| `ocean.js` | The ocean between the maps: where each map's island lies, what stands on it, the sea, rocks and the dashes that lead from one to the next |
| `sailing.js` | The ship on that ocean: steering by finger, keys or mouse, what it bumps into, the camera, the names over the islands and where the Play card hangs |
| `charts.js` | What stands over the ocean on the map screen, landing on a map, setting up a new game |
| `saves.js` | The three saves on the first screen: opening, starting, deleting |
| `online.js` | Playing with friends |
| `app.js` | Saved to a phone's home screen: the picture shown while it opens, and setting `sw.js` going |
| `boot.js` | Starting up |

These files share one scope: a name made at the top of one can be used in all of them, so it can be made only once. While the page loads, a file can use only what is in the files above it.

### After a change

The rules are written down twice, in `js/game/` for one phone and in `js/referee.js` for friends. If you change one, change the other.

Phones keep old copies of files, so the page asks for each one with a stamp made from its contents. After changing anything in `js/` or `css/`, bring the stamps up to date with [Node.js](https://nodejs.org) 22 or newer:

```
node tools/stamp.js
```

Then run the tests. They play the same games by both sets of rules and say where they first differ. There is nothing to install, and GitHub runs them on every change. They take two to three minutes:

```
node --test
```

Games are saved in the browser of the phone they are played on.

## Licence

Copyright (c) 2026 SweetPea Studio. All rights reserved. You are welcome to play the game and read the code; for anything else, please ask first. See `LICENSE.txt`. The libraries, the music and the font belong to their makers and keep their own terms.
