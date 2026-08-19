# Fork Duel

A 1v1 turn-based card duel on the Holepunch stack where the deck shuffle is
**provably fair** — both players hold a cryptographic proof that neither could
have rigged it, and any third party can verify a finished match from its signed
log alone.

**No server. No account system.** Matches play peer-to-peer over the internet
(Hyperswarm DHT) or off-grid over Bluetooth LE.

## Download

| Build | File | Notes |
|---|---|---|
| Android (arm64 + x86_64) | `fork-duel-0.0.1-android.apk` | [Latest release](https://github.com/zuhayfaja/fork-duel/releases/latest) · [SHA256SUMS](https://github.com/zuhayfaja/fork-duel/releases/latest/download/SHA256SUMS) |
| iOS | — | Not yet — the Swift plugin needs a macOS host |

**Install:** Android 12 (API 31) or newer. The APK is self-signed (CN=Fork
Duel, O=Fowzana Soft Solution) and sideloadable — Android will ask you to allow
"install unknown apps". Two devices are needed to play.

**[Project site](https://zuhayfaja.github.io/fork-duel/)** — screenshots,
how the fairness proof works, FAQ.

## What makes it provably fair

1. Each player picks a secret 32-byte seed and publishes
   `commitment = H(domain || theirPublicKey || seed)`.
2. Only once **both** commitments are on the match log does each player publish
   their seed. Revealing early is a forfeit — refusing to reveal is never
   profitable.
3. `finalSeed = H(domain || pubkey-order (pubkey, seed) pairs)` — the order
   depends on neither network timing nor grindable seed values.
4. The deck is Fisher-Yates shuffled from a deterministic byte stream derived
   from `finalSeed`, with rejection sampling (no modulo bias).

Anyone holding the match log can recompute every step and confirm the deck
order. Rigging it requires breaking SHA-256 or Ed25519.

## Every match is auditable

The whole match is a signed, append-only log on a hypercore: commitments,
seeds, every move, every damage roll. Each entry is signed over
`(matchId, seq, type, payload)`, so entries cannot be renumbered, re-ordered,
or lifted into another match. A finished match can be replayed and verified by
a third party from the log alone — and a forked (disputed) match is detected,
not hidden.

## Status

Verified on real hardware (Xiaomi + Nothing, Android 15/16):

- Worklet boots on device: bundle loads, Corestore opens, Ed25519 identity
  derives, the Hyperswarm DHT comes up on a mobile network.
- **Two-peer play end to end:** QR-join over the DHT, both commit, both reveal,
  `phase: playing`, identical logs on both devices — no forks, no seq
  mismatches.
- 221 automated tests (runtime, bridge, app shell).

Honest limitations of v0.0.1:

- **BLE transport is compiled out** for now; matches currently need a network.
- **Hands are open-handed by design** — deck order is public and draws are
  deterministic, so either peer can compute the other's hand.
- **No enforced turn clocks** — a timeout forfeit is host-asserted and renders
  as *disputed*, never a clean win.
- **No practice mode** (scripted solo opponent) yet.

## Tech stack (in prose)

Flutter app shell talking to a Bare worklet — the peer-to-peer logic runs in
Node.js inside a BareKit runtime embedded in the APK. Networking is Hyperswarm
over the HyperDHT; match state is a signed hypercore log; transport
authentication is Noise (Ed25519). The app never touches a server.

## Roadmap

- Resilience: resume after backgrounding, rejoin after app kill, concurrent
  matches
- Practice mode against a scripted opponent
- BLE transport (off-grid play)
- iOS build

## License

This repository (site + docs) is MIT. The APK bundles GPL-3.0 components
(Holepunch/Hypercore stack); full source is available on request.
