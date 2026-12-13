# Speck Shield Desk

One security desk for a growing company, built for the Speck Interface Technologies second screening.

Live: https://speck-phish-hunt.onrender.com/

## What is inside

1. **Client Data Vault.** Share a client document record through a link that expires, counts every opening, shows the owner a view log and can be revoked at once. Only a fingerprint of the link is stored, never a usable link.
2. **Staff Access Map.** Every person and the systems they can reach in one view. Former staff with live access, shared passwords, dormant accounts and sensitive access beyond role are flagged the moment a record lands. One button removes all access.
3. **Incident Logbook.** Severity, reporter, status and a clean timeline for every incident, ready to show a client.
4. **Staff Training.** The phishing awareness game with 264 scenarios lives at `/training` inside the same product.

## Storage

Every record is stored in Rizzbase, the encrypted local first database built by Paul Adamu. On Render the encrypted project file syncs through the Rizzbase mini cloud, so records survive restarts while the server only ever holds ciphertext at rest in the project file.

## Run it

```bash
npm install
RIZZBASE_PASSPHRASE="choose a strong passphrase" npm start
```

Open http://localhost:3000 for the Shield Desk and http://localhost:3000/training for staff training.

## Tests

```bash
npm test
```

The integration test seeds a real encrypted Rizzbase project, plays a perfect game, proves the player name is absent from the project file in plain text, then pulls the project into a fresh disk the way a Render restart does.
