# Chloe's Courtship App 💌

A sweet, romantic, playful & cute mobile-first web application made by **Damiann** for **Chloe**, packed with 10 interactive chapters, 4 cozy-to-spooky mini-games, 8 real hangout photos (with unlimited photo support & tap-to-zoom), a Jar of 6 Promises, a handwritten-style love letter, a background song player, and a downloadable keepsake date ticket.

## Quick Preview (Offline, Zero Setup)
1. Double-click `index.html` to open the app right in your browser (works over `file://` with no installs or build step).
2. Whenever you add photos or edit `config.js`, save the file and refresh the browser tab (`F5` / `Cmd+R`) to see your changes right away.

---

## All 10 Interactive Chapters
1. **Sealed Envelope**: Tap the heart wax seal to open the letter and gently fade in your song.
2. **Our Memories & Extra Snapshots**: 4 flipping Polaroid memory cards + the **"More little moments"** scrollable mini-Polaroid filmstrip with full-size tap-to-zoom lightbox.
3. **Jar of 6 Promises**: Tap the glass jar to pull out 6 heartfelt promises, starting with *"I promise I will never, ever leave"*.
4. **Mini-Game 1: Chef Chloe's Shift at Bunny's Cafe** (`cafe`): Stress-free cafe shift with no timer where Chloe serves 5 story-themed orders (Festival Mall coffee, Leaf Residences pasta, afternoon catch-up, LDR Movie & Game Night, and Damiann's Secret Menu unlock).
5. **Mini-Game 2: Cook Dinner Together** (`cooking`): Cozy kitchen cooking game for *Leaf Residences Comfort Pasta* in 3 hands-on steps: toss 4 ingredients into the bubbling pot, tap **Stir the Pot!** 6 times, and pick a garnish to plate a 5-star comfort meal.
6. **Mini-Game 3: Catch My Hearts** (`catchGame`): Cozy pastel sky arcade game where Chloe moves the blushing bunny basket (by touch drag, mouse move, on-screen `◀ Left` / `Right ▶` buttons, or arrow/AD keys) to catch 10 falling hearts, tulips, and love notes across the miles.
7. **Mini-Game 4: Midnight Haunt** (`horrorGame`): Spooky-cute co-op flashlight horror game where Chloe sweeps a flickering flashlight (finger drag, mouse move, or arrow/WASD keys) through a dark haunted hallway with Damiann on the walkie-talkie to find 5 hidden keepsakes (`🔑 Heart Key`, `🕯️ Cozy Candle`, `💌 Lost Note`, `🌷 Midnight Tulip`, `🧸 Lucky Plush`) and banish peekaboo glowing-eyed ghosts, with zero game over.
8. **A Little Letter From Damiann** (`loveLetter`): A warm lined-stationery chapter with a sincere multi-paragraph letter from Damiann to Chloe.
9. **The Big Question**: *"Chloe, may I officially court you?"* with a playful dodging No button and a gentle *"Need a little time to think?"* option.
10. **Celebration & Official Courtship Pass**: Confetti, Spotify song link, LDR + in-person first date picker, downloadable PNG keepsake ticket (`Chloe & Damiann`), and instant copy/share reply.

---

## Photos Currently Wired (`assets/photos/`)

All 8 of your real photos are already linked in `config.js` using exact Netlify-safe case-sensitive filenames:

### Main 4 Polaroid Cards (`polaroids`)
- `P1.jpg` (capital `P`) : **Festival Mall**
- `P2.jpg` (capital `P`) : **Leaf Residences**
- `p3.jpg` (lowercase `p`) : **Late-Night Video Calls**
- `p4.jpg` (lowercase `p`) : **Games & Movie Nights**

### "More Little Moments" Filmstrip (`extraPhotos`)
- `p5.jpg` : *"My favorite smile in the whole world"*
- `p6.jpg` : *"Always so grateful it is you"*
- `p7.jpg` : *"Little moments I keep close to heart"*
- `p8.jpg` : *"Here is to a hundred more memories"*

*(If any file is missing, main Polaroids show a cute pastel illustration instead and missing `extraPhotos` hide gracefully, so there is never a broken image.)*

---

## How to Add Even More Photos (9, 10, 20, or Unlimited!)

Drop any new photo files into **`assets/photos/`**, then pick any of these 3 easy ways in `config.js` (or mix all 3):

### Way 1: Add More Quick Snapshots to `extraPhotos` (Fastest for lots of photos)
Adds more snapshots to the scrollable **"More little moments"** mini-Polaroid strip with tap-to-zoom.

1. Drop new photos into `assets/photos/` (for example `p9.jpg`, `p10.jpg`, or `extra-1.jpg`).
2. Open `config.js`, scroll to `extraPhotos: [`, and add one line per photo (remember a comma `,` at the end of the previous line):
   ```js
   extraPhotos: [
     { src: "assets/photos/p5.jpg", caption: "My favorite smile in the whole world" },
     { src: "assets/photos/p6.jpg", caption: "Always so grateful it is you" },
     { src: "assets/photos/p7.jpg", caption: "Little moments I keep close to heart" },
     { src: "assets/photos/p8.jpg", caption: "Here is to a hundred more memories" },
     { src: "assets/photos/p9.jpg", caption: "Cute selfie", date: "Favorite" }
   ],
   ```
   - `caption` and `date` are optional (even a plain path like `"assets/photos/p10.jpg"` works).
   - You can also edit `extraPhotosHeading` and `extraPhotosSubheading` right above `extraPhotos`.

### Way 2: Put Multiple Photos Inside One Polaroid (`photos: [...]`)
Great when you have 2, 3, or more photos from the *same* memory (for example, extra Festival Mall or Leaf Residences shots).

1. Drop the extra files into `assets/photos/` (e.g., `P1.jpg`, `memory-1b.jpg`, `memory-1c.jpg`).
2. Inside that Polaroid object in `config.js`, add a `photos` array (works alongside or instead of `photo`):
   ```js
   {
     photo: "assets/photos/P1.jpg",
     photos: [
       "assets/photos/P1.jpg",
       "assets/photos/memory-1b.jpg",
       "assets/photos/memory-1c.jpg"
     ],
     fallbackIcon: "coffee",
     date: "Memory 01",
     caption: "Festival Mall",
     ...
   }
   ```
3. Small `‹` / `›` arrows and dots appear on the photo frame so Chloe can cycle photos without flipping the card, plus a top-right zoom button opens them full-size.

### Way 3: Add a 5th, 6th, 10th+ Flipping Polaroid Card (`polaroids: [...]`)
Want more full Polaroid cards with their own back-of-card memory notes?

1. Drop `memory-5.jpg`, `memory-6.jpg`, etc. into `assets/photos/`.
2. In `config.js`, scroll to the bottom of `polaroids: [ ... ]` and uncomment or paste a new card block (remember the comma `,` after the previous `}`):
   ```js
   {
     photo: "assets/photos/memory-5.jpg",
     fallbackIcon: "sunset", // "coffee" | "tulip" | "cloud" | "moon" | "sunset" | "hearts" | "stars"
     date: "Memory 05",
     caption: "Another favorite day",
     title: "Still smiling about this",
     message: "Write your sweet memory note here. There is no limit to how many Polaroids you can add!",
     signoff: "can't wait for more"
   }
   ```
3. Odd totals (like 5 or 7 cards) center cleanly, and whenever you have **more than 4 Polaroids**, a **Swipe / Grid** toggle appears automatically (defaulting to **Swipe** on phones and **Grid** on desktop).

### Photo File Tips
- **Formats**: `.jpg`, `.jpeg`, `.png`, and `.webp` all work. If you use `.png` or `.webp`, update the extension in `config.js` to match (e.g., `"assets/photos/p9.png"`).
- **Exact casing matters on Netlify**: Linux/web servers treat `P1.jpg` and `p1.jpg` as different files. Always match the exact filename spelling and capitalization in `config.js` (and avoid spaces in new filenames).

---

## Personalizing Everything Else in `config.js`
1. **Names**: Set `herName` (`"Chloe"`) and `yourName` (`"Damiann"`).
   - *Quick URL trick*: Once hosted, you can also override names in the link:
     `https://your-site.netlify.app/?her=Chloe&from=Damiann`
2. **Background Song (`music` - 3 Seamless Modes Across All 10 Chapters)**:
   - **Mode 1: Local MP3 (`src: "assets/music/our-song.mp3"`)**: Drop an MP3 named `our-song.mp3` into `assets/music/` so **"Kahit Maputi Na Ang Buhok Ko" by Rey Valera** softly fades in when Chloe opens the envelope and loops continuously via the spinning vinyl top-bar pill.
   - **Mode 2: Built-in Gentle Romantic Music Box (`ambientFallback: true`)**: Plays automatically out of the box if no MP3 file is added yet! Starts softly on envelope open, loops across all 10 chapters, toggles anytime via the vinyl pill, and stays independent of the SFX chimes button.
   - **Mode 3: Persistent Spotify Mini-Player Dock (`spotifyUrl`)**: Powered by your Spotify track link (`"Kahit Maputi Na Ang Buhok Ko" by Rey Valera`), accessible from **"🎵 Play Our Song (Spotify)"** on the envelope or **"♫ Spotify"** in the top bar. Opening it automatically pauses the music box / MP3 so nothing overlaps, and minimizing it with **"Hide ▾"** keeps the song playing continuously across all 10 chapters.
3. **Promises, Mini-Games, Letter & Date Ideas**:
   - Edit `promises` (6 promises), `cafe` (menu & 5 orders), `cooking` (ingredients, stir reactions, garnishes & note), `catchGame` (target count & messages), `horrorGame` (keepsakes, walkie-talkie reactions & completion note), `loveLetter` (paragraphs & signature), and `dateOptions` (first date picks).

---

## How to Preview & Share via Netlify Drop (Free, ~30 Seconds)
1. **Preview locally first**: Double-click `index.html`, check all 8 photos, play through all 4 mini-games, read the letter, and test the keepsake ticket.
2. **Upload to Netlify Drop**:
   - Go to [Netlify Drop](https://app.netlify.com/drop).
   - Drag and drop the **entire `courtship-app` folder** (containing `index.html`, `config.js`, `styles.css`, `app.js`, and the `assets` folder) onto the drop zone.
   - Copy the private `https://...netlify.app` link and send it to Chloe!
3. **Updating later**: Whenever you add new photos or edit `config.js`, preview `index.html` locally and drag the updated `courtship-app` folder onto Netlify again so all new files go live together.
4. **Her keepsake reply**: When Chloe says Yes and picks a date, she can tap **🎟️ Save Ticket Image** to download a keepsake PNG pass and **💌 Send / Copy Reply** to send her answer straight back to your chat!
