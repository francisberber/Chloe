/**
 * ============================================================
 *  CUSTOMIZE CHLOE'S COURTSHIP APP HERE
 *  Edit the text, photos, song, letter, and cafe menu below!
 *
 *  HOW TO ADD MORE THAN 4 PHOTOS (3 EASY WAYS):
 *  1) Add more Polaroid cards right inside `polaroids: [...]` below
 *     (unlimited cards! Layout auto-adjusts & adds a Swipe/Grid toggle at >4).
 *  2) Put multiple photos on ONE Polaroid card by adding:
 *     photos: ["assets/photos/P1.jpg", "assets/photos/memory-1b.jpg"]
 *  3) Drop quick snapshots into `extraPhotos: [...]` below to show a
 *     "More little moments" scrollable mini-Polaroid strip with tap-to-zoom!
 * ============================================================
 */
window.COURTSHIP_CONFIG = {
  // Names
  herName: "Chloe",
  yourName: "Damiann",

  // Background Music (3 seamless modes!)
  // 1) Local MP3 if dropped into assets/music/our-song.mp3
  // 2) Built-in gentle romantic music-box soundtrack (auto-plays if no MP3 is added!)
  // 3) Persistent collapsible Spotify mini-player dock powered by spotifyUrl below
  music: {
    enabled: true,
    src: "assets/music/our-song.mp3",
    title: "Kahit Maputi Na Ang Buhok Ko",
    artist: "Rey Valera",
    volume: 0.42,
    ambientFallback: true,
    // Spotify track link powers both the persistent bottom Spotify dock and celebration pill
    spotifyUrl: "https://open.spotify.com/track/1ZQIagXD5ku6N7LD6kLa0C?si=51dd6bd65d214225"
  },

  // Scene 0: Sealed Envelope Cover
  envelopeEyebrow: "A little letter for you",
  envelopeTitle: "For Chloe",
  envelopeSubtitle:
    "From the day we met to every late-night call, movie, and game we have shared, I made something small and sweet just for you.",
  envelopeCta: "Tap the heart seal to open",

  // Scene 1: Flipping Hangout Polaroids
  // Tip: Drop your real photos into assets/photos/ and match the exact case-sensitive filenames below.
  // (If a photo isn't added yet, a cute pastel illustration shows automatically!)
  //
  // Available fallbackIcon options:
  //   "coffee" | "tulip" | "cloud" | "moon" | "sunset" | "hearts" | "stars"
  //
  // Multi-photo tip: Any card can use EITHER `photo: "..."` OR `photos: ["...", "..."]`
  // to cycle through multiple photos right on the same Polaroid frame!
  polaroidsHeading: "Little moments I keep replaying",
  polaroidsSubheading:
    "Tap each Polaroid to flip it over and read what was on my mind.",
  polaroids: [
    {
      photo: "assets/photos/P1.jpg",
      // Optional multi-photo example (uncomment & add files to cycle photos on this card):
      // photos: ["assets/photos/P1.jpg", "assets/photos/memory-1b.jpg"],
      fallbackIcon: "coffee",
      date: "Memory 01",
      caption: "Festival Mall",
      title: "Where we first met",
      message:
        "I still remember seeing you for the very first time at Festival Mall and feeling how natural it was to be around you. Nothing felt forced, and talking with you made the whole place fade into the background. On my way home that day, I already knew you were someone I wanted to keep seeing. That single afternoon still makes me smile every time I think back to it.",
      signoff: "best first meeting"
    },
    {
      photo: "assets/photos/P2.jpg",
      fallbackIcon: "tulip",
      date: "Memory 02",
      caption: "Leaf Residences",
      title: "Our cozy stay together",
      message:
        "Staying together at Leaf Residences showed me just how peaceful ordinary moments feel when I am with you. Even when we were just resting, sharing quiet laughs, and talking about random things, it felt like the easiest place in the world to be. Being beside you turned a simple stay into one of my favorite memories ever. With you, even doing nothing feels like home.",
      signoff: "felt right at home"
    },
    {
      photo: "assets/photos/p3.jpg",
      fallbackIcon: "moon",
      date: "Memory 03",
      caption: "Late-Night Video Calls",
      title: "Miles apart, still close",
      message:
        "Even with all the distance between us, our late-night video calls are easily the best part of my day. Hearing your voice after a long day and seeing your smile on my screen always calms me down right away. Sometimes we talk for hours and sometimes we just sit quietly together on call, and I love both just the same. Every sleepy hour with you is always worth it.",
      signoff: "my favorite part of the night"
    },
    {
      photo: "assets/photos/p4.jpg",
      fallbackIcon: "stars",
      date: "Memory 04",
      caption: "Games & Movie Nights",
      title: "My favorite player two",
      message:
        "Whether we are queuing up a game or starting a movie together on call, you turn every ordinary night into a real date. I love hearing your reactions, laughing over silly moments, and just knowing you are right there with me on the other end. It does not matter what we play or watch, because the best part is always having you on my team. I never want to look for another player two.",
      signoff: "always your player two"
    }

    // ------------------------------------------------------------
    // WANT A 5TH, 6TH, 10TH+ POLAROID? Just uncomment & copy this block!
    // (When you add >4 cards, a neat Swipe / Grid toggle appears automatically.)
    // ------------------------------------------------------------
    // ,{
    //   photo: "assets/photos/memory-5.jpg",
    //   fallbackIcon: "sunset", // "sunset" | "hearts" | "stars" | "coffee" | "tulip" | "cloud" | "moon"
    //   date: "Memory 05",
    //   caption: "Another favorite day",
    //   title: "Still smiling about this",
    //   message:
    //     "Write your sweet memory note here. There is no limit to how many Polaroids you can add!",
    //   signoff: "can't wait for more"
    // }
  ],

  // Optional Mini-Polaroid Filmstrip ("More little moments")
  // Appears automatically right under the main Polaroids whenever you add photos here,
  // and stays cleanly hidden while empty! Tap any photo to zoom in full-size.
  extraPhotosHeading: "More little moments",
  extraPhotosSubheading: "Tap any snapshot to zoom in closer",
  extraPhotos: [
    { src: "assets/photos/p5.jpg", caption: "My favorite smile in the whole world" },
    { src: "assets/photos/p6.jpg", caption: "Always so grateful it is you" },
    { src: "assets/photos/p7.jpg", caption: "Little moments I keep close to heart" },
    { src: "assets/photos/p8.jpg", caption: "Here is to a hundred more memories" }
    // Add as many more extra photos as you want below!
  ],

  // Scene 2: Jar of Courtship Promises (6 heartfelt promises)
  promisesHeading: "My little jar of promises",
  promisesSubheading:
    "Tap the jar to pull out 6 promises I want to keep as I court you, Chloe.",
  promises: [
    {
      emoji: "🤍",
      title: "I promise I will never, ever leave",
      text: "Through easy days, busy seasons, and every mile between us, I am here to stay, choose you, and never walk away."
    },
    {
      emoji: "🌷",
      title: "Respect your pace, always",
      text: "No rushing and no pressure. Just sincere intentions, steady patience, and honesty every single step of the way."
    },
    {
      emoji: "🌙",
      title: "Show up across every mile",
      text: "Making real time for our late-night video calls, checking in on your day, and counting down every visit until we are together in person."
    },
    {
      emoji: "🎮",
      title: "Always be your player two",
      text: "Whether it is games, movie nights, or quiet calls where we barely say a word, I will never get tired of spending my time with you."
    },
    {
      emoji: "🍓",
      title: "Remember all the little things",
      text: "Your favorite comfort food, the small stories you share, and noticing when you need extra warmth after a tiring day."
    },
    {
      emoji: "💌",
      title: "Court you with sincere intentions",
      text: "Putting real effort into us consistently so you never once have to guess how deeply I value, admire, and care for you."
    }
  ],

  // Scene 3: Bonus Mini-Game • Bunny's Little Cafe (5 cozy orders)
  cafe: {
    eyebrow: "Mini-Game 01 • Bunny's Cafe",
    heading: "Chef Chloe's Shift at Bunny's Cafe",
    subheading:
      "Your favorite VIP customer (Damiann!) just walked in. Tap the matching menu items onto the tray and serve 5 cozy orders, no rush!",
    menu: [
      { id: "coffee", emoji: "☕", name: "Iced Coffee" },
      { id: "croissant", emoji: "🥐", name: "Croissant" },
      { id: "pasta", emoji: "🍝", name: "Creamy Pasta" },
      { id: "cake", emoji: "🍓", name: "Berry Cake" },
      { id: "popcorn", emoji: "🍿", name: "Popcorn" },
      { id: "milktea", emoji: "🧋", name: "Milk Tea" }
    ],
    secretItem: {
      id: "tulip-letter",
      emoji: "🌷",
      name: "Tulip & Letter"
    },
    orders: [
      {
        items: ["coffee", "croissant"],
        customerPrompt:
          "Hi Chef Chloe! Can I get an Iced Coffee & warm Croissant for Festival Mall date vibes?",
        happyReaction:
          "10/10, Chef! Takes me right back to the day we first met at Festival Mall ☕💛"
      },
      {
        items: ["pasta", "cake"],
        customerPrompt:
          "Next up: Creamy Pasta & Berry Cake for a cozy Leaf Residences night in!",
        happyReaction:
          "So cozy and sweet! Just like staying together at Leaf Residences 🍓✨"
      },
      {
        items: ["milktea", "cake"],
        customerPrompt:
          "Sweet afternoon catch-up! Could I get a Milk Tea & Berry Cake, Chef Chloe?",
        happyReaction:
          "You always know how to brighten my day! Best cafe in the world 🧋💕"
      },
      {
        items: ["popcorn", "milktea"],
        customerPrompt:
          "LDR Movie & Game Night rush! One Popcorn & Milk Tea for Player 1 & Player 2!",
        happyReaction:
          "5-star service, Player Two! Wait... Damiann has one last secret order... 💌"
      },
      {
        items: ["tulip-letter"],
        isSecret: true,
        customerPrompt:
          "Secret Menu Order: One Tulip & Love Letter from Damiann's heart?",
        happyReaction:
          "Order served! Next up, let us cook dinner together, Chef Chloe! 🌷💕"
      }
    ]
  },

  // Scene 4: Mini-Game 02 • Cozy Kitchen Cooking Game
  cooking: {
    eyebrow: "Mini-Game 02 • Cozy Kitchen",
    heading: "Cook Dinner Together",
    subheading:
      "Leaf Residences date night! Help Chef Chloe cook our cozy comfort pasta in 3 easy steps.",
    dishName: "Leaf Residences Comfort Pasta",
    stirsNeeded: 6,
    ingredients: [
      { id: "pasta", emoji: "🍝", name: "Pasta", reaction: "Pasta tossed in! Nice and cozy." },
      { id: "butter", emoji: "🧈", name: "Garlic Butter", reaction: "Mmm, garlic butter sizzling already!" },
      { id: "sauce", emoji: "🥛", name: "Creamy Sauce", reaction: "Rich creamy sauce poured right in!" },
      { id: "herbs", emoji: "🌿", name: "Fresh Herbs", reaction: "Fresh herbs added! Time to stir it up!" }
    ],
    stirReactions: [
      "Smelling so good already!",
      "Look at that creamy swirl!",
      "Chef Chloe magic right there!",
      "Damiann is peeking into the kitchen!",
      "Almost ready to plate!",
      "Simmered to perfection! Pick a garnish!"
    ],
    garnishes: [
      { id: "parmesan", emoji: "🧀", name: "Extra Parmesan" },
      { id: "strawberries", emoji: "🍓", name: "Side of Strawberries" },
      { id: "flowers", emoji: "🌷", name: "Edible Flower Sprinkles" }
    ],
    completionBadge: "5-Star Comfort Meal by Chef Chloe!",
    completionNote:
      "Even from miles away, I would happily eat your cooking every single night."
  },

  // Scene 5: Mini-Game 03 • Catch My Hearts Across the Miles
  catchGame: {
    eyebrow: "Mini-Game 03 • Across the Miles",
    heading: "Catch My Hearts",
    subheading:
      "Damiann is sending hearts, tulips, and love notes across the miles. Move the bunny basket to catch 10!",
    targetCount: 10,
    startButtonText: "Start Catching ♥",
    completionTitle: "All 10 hearts caught!",
    completionMessage:
      "Every single one is yours, Chloe. Ready for one spooky horror co-op night with me?"
  },

  // Scene 6: Mini-Game 04 • Midnight Haunt (Spooky-Cute Flashlight Horror Game)
  horrorGame: {
    eyebrow: "Mini-Game 04 • Co-Op Horror Night",
    heading: "Midnight Haunt",
    subheading:
      "Sweep your flashlight through the haunted hallway to find 5 hidden keepsakes and banish any peekaboo spooks. Stay close to Player 1!",
    startButtonText: "Turn On Flashlight 🔦",
    walkieIntro: "Radio check! Ready to explore the hallway together, Player 2?",
    keepsakes: [
      { id: "key", emoji: "🔑", name: "Heart Key", foundLine: "You found the Heart Key! Way braver than me already!" },
      { id: "candle", emoji: "🕯️", name: "Cozy Candle", foundLine: "Cozy Candle secured! That already feels warmer in here." },
      { id: "note", emoji: "💌", name: "Lost Note", foundLine: "A Lost Note! I think I wrote that one for you." },
      { id: "tulip", emoji: "🌷", name: "Midnight Tulip", foundLine: "A Midnight Tulip glowing in the dark! Only one step closer!" },
      { id: "plush", emoji: "🧸", name: "Lucky Plush", foundLine: "Lucky Plush rescued! You are officially the horror MVP!" }
    ],
    spookAppearLines: [
      "Did you hear that creak?! Shine your flashlight over there!",
      "Wait, something just moved in the shadows! Stay close to me!",
      "Eyes in the dark!! Quick, flash the light at it, Player 2!"
    ],
    spookBanishLines: [
      "Nice flashlight reflexes, Player 2!",
      "Whoa, that one almost got us! Good thing we are a team.",
      "Poof! Ghost banished. Nobody messes with Chloe!",
      "10/10 horror co-op partner, never playing scary games without you!"
    ],
    completionTitle: "Hallway Cleared Together!",
    completionMessage:
      "Even in the scariest horror games, I will never leave you behind, Chloe. Always your Player 2."
  },

  // Scene 7: A Little Letter From Damiann
  loveLetter: {
    eyebrow: "Chapter 07 • From My Heart",
    heading: "A Little Letter From Damiann",
    greeting: "Dear Chloe,",
    paragraphs: [
      "Every time I look back on how we started, I feel so lucky that our paths crossed. Meeting you there felt effortless in a way I did not expect, my favorite memory with you our Bahay bahayan together haha. Being with you in those quiet, unhurried moments showed me how warm and peaceful life feels when you are beside me.",
      "Even when distance sits between us, you have never felt far from my heart. Our late-night video calls, our games, and our movie nights have become the parts of my week that I look forward to the most. You make ordinary nights feel special just by being yourself, and hearing you laugh on the other end of a call can turn my entire day around.",
      "I made this little app because I did not want my feelings for you to stay casual or half-spoken. You deserve someone who shows up with genuine care, patience, and clear intentions. I want to court you properly, cherish your pace, and keep putting real effort into making you feel valued, safe, and chosen. I would love to do this IRL too! hehe humanda ka",
      "No matter how busy life gets or how many miles are between us on any given day, please remember my first promise to you: I will never, ever leave. Thank you for being you, Chloe, and for letting me share all these moments with you. I love you so much my love, baby, adi, dear, asawa, mahal, jusko lahat lahat na."
    ],
    closing: "Always yours,",
    signature: "Damiann"
  },

  // Scene 5: The Big Question
  questionLead:
    "Every moment with you, from Festival Mall and Leaf Residences to all our late-night calls, games, and movies, has only made me surer. I want to show up for you sincerely, gently, and intentionally.",
  questionText: "may I officially court you?",
  yesButtonText: "Yes, you may!",
  noButtonStages: [
    "Hmm, no?",
    "Wait, are you sure? 🥺",
    "I promise unlimited cafe & movie dates! ☕🎬",
    "Plus being your player two forever! 🎮",
    "Pretty please, Chloe? 🌷",
    "Hehe, you can't catch me!"
  ],
  gentleOptionText: "Need a little time to think? That's okay too 🤍",
  gentleModalTitle: "Take all the time you need 🤍",
  gentleModalMessage:
    "No rush and no pressure at all, Chloe. My intentions are genuine, and I'm more than happy to wait while you think about it. Thank you for playing my little cafe and reading my letter.",

  // Scene 9: Celebration & Official Courtship Pass
  celebrationTitle: "Lets play stardew valley na!",
  ticketFeaturedLine: "🌾 Lets play stardew valley na!"
};
