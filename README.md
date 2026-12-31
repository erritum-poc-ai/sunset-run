# Sunset Run

[Play Sunset Run in your browser](https://calm-plant-0f187cc00.5.azurestaticapps.net/) · Touchscreen or keyboard · WebGL 2 required.

A single-player 3D driving RPG prototype in Sol Bay. Play as Pucca the courier or Garu the street racer, meet Luna at the beach café, and choose between a food delivery and a high-risk courier job.

![Sunset Run on Palm Beach](preview.png)

## Sound and music

Sound starts off on your first visit. Tap the speaker by the portrait to start music immediately, even while standing still. Tap it again to mute all game audio. Your choice survives reloads and leaves Radio preferences intact.

If you saved sound as on, the Sol Bay Chase loop starts on your first tap or keypress when you return. Pause it in Radio to keep it off across reloads. Click or tap the character on foot or their portrait at any time during play. Pucca giggles and Garu gives a short grunt. Switching characters plays the same reaction. Rewards keep their pop and swoosh effects.

Tap Radio beside the speedometer, press R, or open Menu → Sound & music. Open Spotify pauses the local player and opens Spotify separately. Spotify handles login and playback. Toggle character effects or select one or more local audio files. Tracks play in sequence and repeat until paused. Choose Play default music to return to the built-in loop. The playlist lasts until reload and files never leave the device.

## Play offline

Download and extract the repository, then open **index.html** in a browser with WebGL 2. Keep play.js and the audio directory beside it. Include audio/sunset.mp3 at the same relative path in every deployment. The game starts immediately. On touchscreens, hold ▲ or ▼ to move, and use ◀ or ▶ with your other thumb to steer. Hold Sprint or Boost for faster forward movement. Tap the yellow button to enter, exit or interact. Switch changes characters and Menu pauses the game.\n\nOn a keyboard, press E to enter the pink coupe, then follow the gold marker north. Slow down and press E again at the café.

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

This prototype has one repeatable branching mission. Traffic follows fixed lanes and patrols pursue directly, so the patrol can cut across buildings.


![Garu at Palm Beach](garu.png)

## Azure deployment

The public development site uses Azure Static Web Apps Free. Every push to `main`, including a merged pull request, starts **Deploy web to Azure Static Web Apps**. The workflow publishes only after the build and tests pass. Only the dev environment supplies the deployment token. To retry a deployment, run the workflow manually from Actions on `main`. To roll back, merge a pull request reverting the affected change. The merge triggers a fresh deployment.

Infrastructure uses the sunset-run-dev HCP Terraform workspace with manual configuration uploads, separate OIDC plan and apply identities, and auto-apply disabled. To prepare an update from a reviewed commit, run the following from the repository root, substituting the reviewed revision for HEAD.

```sh
git archive --format=tar.gz --output=../sunset-infra.tar.gz HEAD infra/dev
```

Upload this archive as a configuration version, keeping the workspace working directory at infra/dev. Record the revision on the run and obtain approval for the exact plan before applying. Changes to infrastructure files do not automatically queue plans.
