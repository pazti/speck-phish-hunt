# Speck Phish Hunt

## The problem

Most successful attacks in Nigeria do not break computers. They break judgement.
A fake bank alert, a fake grant, a new number claiming to be the boss. The message
creates fear or excitement, and the victim acts before thinking. Staff and students
rarely get safe practice at spotting these messages before real money is at stake.

## The product

Speck Phish Hunt is a short game that gives that practice. Ten messages, twenty
seconds each, drawn from Nigerian scam patterns: copied bank names, BVN and OTP
requests, grant fees, delivery fee bait, payroll mail from a look alike address.
After each game, every message is explained in plain words, so the player learns
the trick and can spot the next one without the game.

## Why Rizzbase is the database

1. Scenarios and scores live in one encrypted Rizzbase project file, organised as
   two lobbies. There is no separate database server to run or pay for.
2. Correct answers never reach the browser before submission. Grading happens on
   the server, so the game cannot be cheated by reading the page.
3. The hosted version runs free on Render, whose disk is temporary. The encrypted
   project file syncs through the Rizzbase mini cloud, pulled at startup and pushed
   after each score, with the version guard stopping stale writes.
4. The game uses a separate mini cloud account that holds only this project,
   because one API key opens a whole account. That isolation is deliberate
   security design, and it is worth saying out loud at the screening.
5. The mini cloud only ever holds ciphertext. Even the storage layer cannot read
   the scores or the answers.

## Fit with Speck Interface

1. Cybersecurity: it defends people at the exact point where attacks succeed.
2. Software development: a complete hosted product with a server, a database and
   a deploy pipeline, running at no cost.
3. Research and innovation: the scenario bank can grow from real reported scams,
   and play results show which tricks fool people most, which guides training.
4. Original technology: the database is Nigerian built, and the game proves it
   carrying a real hosted product.

## Demo script

1. Open the hosted address and start a game under a judge name.
2. Play two rounds out loud, naming the warning signs before choosing.
3. Finish the game and walk through one explained answer.
4. Show the leaderboard, then open the health page and point at the database line,
   the scenario count and the mini cloud version.
5. Close on the isolation point: a separate cloud account, ciphertext only in
   storage, answers never sent to the browser.

## Honest limits

The free Render service sleeps after a quiet period, so the first load can take
about a minute. Wake it before the screening starts. The game teaches judgement,
it does not certify anyone as safe, and the lessons say so.
