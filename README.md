<div align="center">

<img src="docs/assets/logo.svg" width="460" alt="Fork Duel — provably fair · P2P cryptographic battle">

**A 1v1 turn-based card duel where the shuffle itself is provably fair.**

No server. No accounts. Every match is a signed, auditable log — anyone can
verify that neither player could rig the deck, the rolls, or the result.

[![release](https://img.shields.io/github/v/release/zuhayfaja/fork-duel?color=00e5ff&label=release)](https://github.com/zuhayfaja/fork-duel/releases)
[![license](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)
[![android](https://img.shields.io/badge/Android-12%2B-3ddc84)](https://github.com/zuhayfaja/fork-duel/releases/latest)
[![network](https://img.shields.io/badge/network-peer--to--peer-f72585)](#-peer-to-peer-no-server)
[![site](https://img.shields.io/badge/site-fork--duel-ffd166)](https://zuhayfaja.github.io/fork-duel/)

</div>

---

## ⬇ Download

| Build | File | Notes |
|---|---|---|
| Android | `fork-duel-0.0.2-android.apk` | One APK, arm64 + x86_64. [Latest release](https://github.com/zuhayfaja/fork-duel/releases/latest) |
| Checksums | `SHA256SUMS` | Verify with `sha256sum -c SHA256SUMS` |
| iOS | — | Not yet — the Swift plugin needs a macOS build host |

**Install:** Android 12 (API 31) or newer · self-signed (CN=Fork Duel) ·
sideload with "install unknown apps" enabled · **two devices** to play.

> Full site with screenshots and explainer: **https://zuhayfaja.github.io/fork-duel/**

---

## 🔒 Why you can trust the deck

1. **Commit.** Each player publishes `commitment = H(domain ‖ pubkey ‖ seed)` to
   the match log — a binding commitment to a secret 32-byte seed.
2. **Lock.** Seeds are only revealed after *both* commitments are on the log.
   Revealing early is a forfeit, so refusing to reveal is never profitable.
3. **Combine.** `finalSeed = H(domain ‖ (pubkey, seed) pairs in pubkey order)` —
   the result depends on neither network timing nor grindable values.
4. **Shuffle.** Fisher-Yates from a deterministic byte stream derived from
   `finalSeed`, with rejection sampling — no modulo bias.

Anyone holding the match log can recompute every step and confirm the deck
order. Rigging it requires breaking SHA-256 or Ed25519.

## 🕹 What you get

- **Peer-to-peer, no server** — matches run over the Hyperswarm DHT. Join by
  QR code or pasted key; there is nothing to sign up for.
- **Signed match log** — the whole match is an append-only hypercore log.
  Every entry is signed over `(matchId, seq, type, payload)`, so nothing can be
  renumbered, re-ordered, or lifted into another match.
- **Audit any match** — replay and verify a finished match from its log alone
  (the in-app Chrono-tree). A tampered or forked log is detected, not hidden,
  and renders as *disputed*, never a clean win.
- **No hidden rolls** — damage, draws, and the deck order all derive from
  committed, published data.
- **Private career ledger** — stats live in a store that never replicates.
  Share signed rival cards after a match — boasts you can prove are yours.
- **Off-grid transport** — Bluetooth LE is engineered; it ships compiled out
  in v0.0.1 and is the fastest route to no-network play.

## 🎨 From the app

<div align="center">

<img src="docs/assets/onboarding/onboarding_1_battle.jpg" width="240" alt="Arena">
<img src="docs/assets/onboarding/onboarding_2_shuffle.jpg" width="240" alt="Shuffle">
<img src="docs/assets/onboarding/onboarding_3_codex.jpg" width="240" alt="Codex">
<img src="docs/assets/onboarding/onboarding_4_network.jpg" width="240" alt="Network">

</div>

## ✅ Status

Verified on real hardware (Xiaomi + Nothing, Android 15/16):

- Worklet boots on device — Corestore opens, Ed25519 identity derives, the DHT
  comes up on a mobile network.
- **Two-peer play end to end:** QR-join over the DHT, both commit, both reveal,
  `phase: playing`, identical logs on both devices — no forks, no seq
  mismatches.
- **221 automated tests** (runtime, bridge, app shell).

### Honest limits of v0.0.1

- **Open-handed play.** Deck order is public and draws deterministic, so either
  peer can compute the other's hand. Concealment would be an overclaim.
- **No enforced turn clocks.** No trusted clock exists on the wire — host
  timeouts render as *disputed*, never clean wins. Resignations are signed by
  the loser and fully verifiable.
- **BLE compiled out** — matches currently need a network.
- **No practice mode** yet.

## 🗺 Roadmap

- Resilience: resume after backgrounding, rejoin after app kill, concurrent matches
- Practice mode (scripted solo opponent)
- BLE transport for off-grid play
- iOS build

## 🧱 Stack

Flutter app shell talking to a Bare worklet — the P2P logic runs in Node.js
inside a BareKit runtime embedded in the APK. Networking is Hyperswarm over
HyperDHT; match state is a signed hypercore log; transport authentication is
Noise (Ed25519). The app never touches a server.

## 📄 License

This repository (site + docs) is MIT. The APK bundles GPL-3.0 components
(Holepunch / Hypercore stack) — full source available on request.
