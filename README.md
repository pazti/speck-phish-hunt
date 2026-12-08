# Speck Phish Hunt

A phishing awareness game for the Speck Interface Technologies screening, cybersecurity track.
Ten messages, twenty seconds each. The player marks each one safe or scam, every answer is
explained, and scores land on a leaderboard.

## How Rizzbase is used

1. One encrypted Rizzbase project file is the whole database.
2. The scenarios lobby holds the twenty four game messages with their answers and lessons.
3. The scores lobby holds every finished game for the leaderboard.
4. Correct answers stay on the server. The browser receives messages without answers,
   flags or lessons, and grading happens after submission.
5. On Render the disk is temporary, so the server pulls the encrypted project file from
   the Rizzbase mini cloud at startup and pushes it back after each score. The version
   guard in the mini cloud stops a stale copy from overwriting fresh scores.

## Security rule for the cloud account

One mini cloud API key opens the whole account, with no limit to one project.
The game must therefore use a separate mini cloud account that holds only this game
project. Never put a main account key on the game server.

## Deploy on Render, free

1. Create the separate mini cloud account at rizzbase.tech, using the sign up page.
   Create an API key named Speck Game and keep it private.
2. Put this folder in a GitHub repository.
3. On Render, create a new web service from that repository and choose the Docker
   runtime on the free plan. The included render.yaml carries the same settings.
4. In the Render dashboard, set two environment values by hand:
   RIZZBASE_PASSPHRASE with a long passphrase of your choice, and
   RIZZBASE_CLOUD_API_KEY with the key from the separate account.
   Never send either value in chat and never commit either value to the repository.
5. Deploy, then open the service address. The first visit after a quiet period can
   take about a minute while the free service wakes.
6. Check the health page at /api/health. It reports the database type, the scenario
   count, the saved score count and the mini cloud version.

The Docker build installs the pinned Rizzbase engine release and verifies it against
the release checksum manifest before use.

## Run it locally

```
npm install
RIZZBASE_PASSPHRASE="choose a long passphrase" npm start
```

Add RIZZBASE_CLOUD_API_KEY to the same command to turn on mini cloud sync locally.
Without that key the game still runs and scores live on the local disk only.
The Rizzbase engine must be installed and on the path, or point RIZZBASE_BINARY at it.

## Test it

```
npm test
```

The tests prove the grading rules, seed a real encrypted Rizzbase project, play a
perfect game through the server, confirm the player name does not appear in plain
text inside the project file, and confirm the leaderboard survives a fresh disk
pull from a mock mini cloud, which is the Render restart case.

## Files

1. `game.js` holds the twenty four scenarios and the grading rules.
2. `db.js` owns the Rizzbase project, its two lobbies and the write queue.
3. `cloud.js` is the mini cloud client for pull and push with the version guard.
4. `server.js` serves the page and the four game routes.
5. `public/index.html` is the game page.
6. `Dockerfile` and `render.yaml` carry the free Render deploy.
7. `PITCH.md` is the screening pitch and demo script.
