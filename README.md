# Bermuda

An original sea-trading board game for your phone's browser, for two to four players (any mix of people and bots).

Carry oil, bananas and coffee from port to port, sell them at a market, and be first to $30. Keep clear of the storm, and of the pirates guarding the oil.

## Play

Tap the dice, then a ship, then where it goes. The **?** button in the game has the full rules.

To run it on a computer, serve this folder and open the address it prints:

```
python3 -m http.server
```

There is nothing to install or build.

## Play with friends

Tap **Play with friends**, start a game and send the invite. Each person plays on their own phone. The button only appears where the online server is running.

The server is the referee: it rolls the dice, sets the prices, moves the storm, keeps the money and checks every move. A phone can only ask for things like "roll" or "send that ship there", so changing the game on your own phone changes nothing for anyone else.

- No accounts, names, chat or adverts, and nothing personal is stored
- Each game has a six-letter code, and nobody new can get in once it has started
- Each seat has its own secret key, kept on that player's phone; the server keeps only a scrambled copy
- Guessing codes, flooding and oversized messages are cut off
- If someone disappears, a bot plays for them until they come back
- Games are deleted a day after the last move

### Putting the server online

It runs on Cloudflare Workers, and the free plan is enough. In the Cloudflare dashboard choose **Workers & Pages**, **Create application**, **Import a repository**, pick this one, name it `bermuda`, then **Save and Deploy**. The address it gives you has the whole game on it, including online play.

To try it on a computer: `npm install`, then `npm run dev`.

## Files

- `index.html`, `game.js`: the game
- `server/rules.js`: the referee
- `server/room.js`, `server/worker.js`: private rooms, and the way in
- `cover.jpg`, `sea.jpg`, `isles.jpg`: artwork
- `three.min.js` (three.js) and `cannon.min.js` (cannon.js): 3D drawing and dice physics, both MIT licensed
- `fonts/`: Abril Fatface and Jersey 10, with their licences

The map is written down twice, in `game.js` and `server/rules.js`. If you change one, change the other.

Games on one phone are saved in that phone's browser.
