# 🕹️ NovaArcade

<a href="https://lounge.ai/@aaronpang496"><img src="https://lounge.ai/api/badge/aaronpang496" alt="Aaron Pang on AI Lounge" height="28"></a>

**An entire 1990s shopping-mall arcade shoved into a single browser tab—zero quarters required, zero 4 GB App Store updates, and zero tolerance for "Watch a 30-second ad to continue."** 🪙🚫

👉 **Insert Imaginary Coin Here:** https://aaronpang496.github.io/NovaArcade/

*(Side effects may include mysteriously losing 45 minutes during study hall and explaining to your teacher why your iPad is making 8-bit laser noises.)*

---

## 👾 Wait, Why Does This Exist?

Mobile gaming in 2026 is 10% gameplay and 90% closing pop-up banners for fake gems. 💎🗑️

**NovaArcade** brings back the golden rule of arcade cabinets: you walk up, hit start, and you are playing in **0.4 seconds**. No downloads, no Unity splash screens, no forced tutorials teaching you how to swipe left. Just 16 instant-play HTML5 games running straight out of your browser on phone, iPad, or desktop. ⚡📱

---

## 🎯 What's Inside the Cabinet?

### 1. 🏎️ 16 Hand-Picked Games (Zero Filler)
* 🕹️ **Four Arcade Zones:** Jump between **Action**, **Racing & Vehicles**, **Puzzle & Strategy**, and **Sandbox & Sim** without waiting for a loading bar to contemplate its life choices.
* 👆 **Thumb-Proof Controls:** Designed so you can play one-handed on a train with your thumb *or* mash WASD on a keyboard like you're trying to break the switches.
* 🧭 **Instant Sorting:** Flip between **Featured**, **Top Rated**, **Most Liked**, or **A to Z** when you can't decide what to play first.

### 2. ☁️ Supabase Cloud Memory Card
Remember blowing on a memory card so your high scores wouldn't vanish? Supabase does that without the lung damage. 🌬️💾
* 🪪 **Play as a Guest or Sign In:** Zero login wall to start playing—or connect via **GitHub / Email** (Supabase Auth) to save your stats across devices.
* ⭐ **Live Crowd Judgment:** Rate games (`1–5` stars) and smash the Like button; every vote updates live in PostgreSQL so everyone can see which games actually slap.
* 🔥 **Arcade Rank & Streaks:** Grind XP from **Rookie** tier and keep your daily streak alive before midnight resets your honor.

### 3. 🎬 Action Theater (Fullscreen Mode)
* 🖥️ **Maximum Immersion:** Pop any game into **Action Theater** with one-tap **Fullscreen**, instant **Restart** (for when you crash on turn one), **Open in New Tab**, and related game picks.

### 4. 🧬 100% Math-Generated 3D Worlds
* 🛠️ **No Bloated 3D File Downloads:** In games like **Velocity Zero** (11-car 3D showroom, AI Grid Race, Zen Cruise, Time Trial, and custom Track Builder), every car chassis, mountain, and retro synth explosion is generated purely by JavaScript math and the Web Audio API. Your Wi-Fi will barely notice it happened. 📉🔊

---

## 🚨 Official Arcade House Rules
* 🔋 **Battery Disclaimer:** Running 60fps Three.js shaders on an iPad screen at max brightness is between you and your charger.
* 🤫 **Stealth Mode:** Always check your volume slider before launching a synth-wave racer in a quiet room.

---

## 🔧 Under the Hood
* 🎨 **Cabinet & Games:** HTML5, CSS3, Vanilla JS, Canvas & Three.js (GitHub Pages)
* ⚡ **High-Score & Auth Backend:** Supabase (Auth + PostgreSQL)
* 🎹 **Sound Chip:** Pure Web Audio API oscillator magic
