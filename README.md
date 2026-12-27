# Sunset Run

A single-player 3D driving RPG prototype in Sol Bay. Play as Pucca the courier or Garu the street racer, meet Luna at the beach café, and choose between a food delivery and a high-risk courier job.

![Sunset Run on Palm Beach](preview.png)

## Play offline

Download and extract the repository, then open **index.html** in a desktop browser with WebGL 2. Keep play.js beside it. The game starts immediately. Press E to enter the pink coupe, then follow the gold marker north. Slow down and press E again at the café.

| Keys | Action |
| --- | --- |
| W / S | Move forward or reverse |
| A / D | Turn while walking or steer while driving |
| Shift | Sprint or boost |
| Space | Brake |
| E | Enter, exit or interact |
| Q | Switch between Pucca (faster runner) and Garu (faster driver) |
| Esc | Pause, buy upgrades, return to the beach or restart |

The map stays north-up. Gold marks your destination, pink your parked car, and red the patrol. High-speed collisions can trigger a chase. Keep moving until the timer expires. Return to the marina to collect payment and reputation. Visit Luna again to try the other route.

Progress, upgrades, cash and reputation use browser local storage when available. Reloading returns you to the beach. An unfinished hot cargo chase resumes at the delivery step.

## Development

Use Node.js 22+ and npm ci, then npm run build after editing game.js. Commit the generated play.js so the game works without a server. Three.js licensing is in THREE-LICENSE.txt.

Run npm test with Microsoft Edge installed. The smoke test uses Playwright with simulated travel between checkpoints. It checks movement, character switching, both jobs, payment, upgrades and saved state.

This prototype has one repeatable branching mission. Traffic follows fixed lanes and patrols pursue directly, so the patrol can cut across buildings. Desktop keyboard controls only.


![Garu at Palm Beach](garu.png)

