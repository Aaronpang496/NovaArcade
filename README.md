# 🕹️ NovaArcade

<a href="https://lounge.ai/@aaronpang496"><img src="https://lounge.ai/api/badge/aaronpang496" alt="Aaron Pang on AI Lounge" height="28"></a>

**An instant web & mobile HTML5 arcade powered by Supabase and GitHub Pages—because app stores take a 30% cut and I have `$0.00` in server budget.** 📱🔥

👉 **Play with it before anyone realizes there is no App Store here:** https://github.io

*(Yes, built by the same Secondary 1 student on an iPad who made Prisma AI. No, I still don't have a LinkedIn.)*

---

## 🤔 What Even Is This?

NovaArcade is a fast, mobile-first browser arcade living rent-free on GitHub Pages—backed by Supabase for real-time accounts, ratings, and likes. 🏠✨

There is **no App Store download** 📲. There are **no 2 GB updates** ⏳. There is **no** *"Watch a 30-second unskippable ad to respawn"* nonsense 📺. You open the URL, tap a tile, and immediately play procedural 3D racers, arcade classics, and touch-friendly mini-games right in your browser—whether you're on an iPhone, iPad, or desktop. 🎮⚡

---

## 🚀 Features (Allegedly)

### 1. 🎮 16 Curated Instant-Play Games
* ⚡ **Zero-Wait Browser Gaming:** Jump straight into **Action**, **Racing & Vehicles** (including pure-code 3D racers like *Velocity Zero*), **Puzzle & Strategy**, and **Sandbox & Sim** titles.
* 📱 **Touch & Desktop Native:** Engineered so every game feels natural whether you're tapping on a phone/iPad screen or smashing arrow keys on a keyboard.
* 🔍 **Smart Sorting & Discovery:** Browse and sort the arcade by **Featured**, **Top Rated**, **Most Liked**, or **A to Z**.

### 2. ☁️ Supabase Auth & Live Community Sync
* 🔑 **Optional Accounts (GitHub & Email):** Play immediately as a guest with zero friction, or sign in via Supabase Auth (GitHub OAuth or Email) to sync your arcade profile across devices.
* ⭐ **Real-Time Ratings & Likes:** Drop `1–5` star ratings and likes that sync live across all players via Supabase PostgreSQL.
* 🏆 **Arcade Rank & XP:** Earn XP as you play and rate games, level up from **Rookie**, and keep a daily play streak alive.

### 3. 🎬 Action Theater Mode
* 🖥️ **Distraction-Free Arcade Cabinet:** Launch any game inline with one-click **Fullscreen**, **Reload**, **Open in New Tab**, live star ratings, and similar-game recommendations.

### 4. 🎨 Pure-Code Procedural Assets (Zero Bloat)
* 🏎️ **100% Code-Generated Worlds:** Games like **Velocity Zero** (featuring an 11-car 3D showroom, AI Grid Race, Zen Cruise, Time Trial, and a built-in Track Builder) generate their 3D vehicles, tracks, and retro Web Audio sound effects purely through code—meaning tiny file sizes, instant loading, and zero third-party asset bloat. 🔊✨

---

## ⚠️ Known "Features" (Do Not Open an Issue For These)
* 🌐 **100% Browser-Native:** Everything runs on client-side HTML5, Canvas, WebGL/Three.js, and the Web Audio API. If your phone battery drops 15% after an hour of 3D racing, that's a feature. 🔋
* 🎲 **No Uptime Guarantee:** If GitHub Pages and Supabase both decide to take a nap at the exact same time, go outside and touch some grass. 🌳☀️

---

## 🧰 Tech Stack
* 🎨 **Frontend:** Pure HTML5, CSS3, Vanilla JavaScript, Canvas & Three.js (GitHub Pages)
* ⚡ **Backend & Auth:** Supabase (Auth + PostgreSQL sync for likes, ratings & XP)
* 🔊 **Audio:** Zero-asset Web Audio API synthesizer
