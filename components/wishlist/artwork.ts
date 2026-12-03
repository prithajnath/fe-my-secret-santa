// Built-in gift illustrations, picked by the owner when an item has no image (the shop blocked us,
// or the page had none). The backend stores only the name; unknown names fall back to "gift".
//
// Each drawing is the inside of a 64x64 SVG: flat shapes with a dark outline, in the site's
// festive palette. The tile behind them comes from --art-tile (globals.css), so they sit well in
// light and dark mode. These are our own static strings, never user input.

const INK = "#2b2224"
const RED = "#dc3c4d"
const GREEN = "#2f8f5b"
const GOLD = "#f2b84b"
const CREAM = "#fff8f0"
const BLUE = "#5b8fd9"
const BROWN = "#b07a52"
const PINK = "#f2a5b0"
const ORANGE = "#e8833a"

export interface Artwork {
  name: string
  label: string
  // Matched against the item's name to suggest a drawing (whole words, case-insensitive)
  keywords: string[]
  svg: string
}

export const ARTWORKS: Artwork[] = [
  {
    name: "gift",
    label: "Gift",
    keywords: ["gift", "present", "voucher", "hamper", "box", "set", "bundle"],
    svg: `
      <rect x="14" y="30" width="36" height="24" rx="2" fill="${RED}"/>
      <rect x="11" y="21" width="42" height="10" rx="2" fill="${RED}"/>
      <rect x="29" y="21" width="6" height="33" fill="${GOLD}"/>
      <path d="M32 21C27 11 17 12 19 18c1.5 3.5 8 3 13 3Z" fill="${GOLD}"/>
      <path d="M32 21c5-10 15-9 13-3-1.5 3.5-8 3-13 3Z" fill="${GOLD}"/>`,
  },
  {
    name: "book",
    label: "Book",
    keywords: ["book", "books", "novel", "paperback", "hardcover", "kindle", "ebook", "cookbook", "journal", "notebook", "diary", "comic", "manga"],
    svg: `
      <rect x="20" y="43" width="28" height="11" rx="2" fill="${CREAM}"/>
      <path d="M24 47h20M24 50h20" stroke-width="1.5"/>
      <rect x="16" y="10" width="30" height="38" rx="3" fill="${GREEN}"/>
      <path d="M36 10v15l3.5-3 3.5 3V10" fill="${RED}"/>
      <path d="M22 20h9M22 26h7" stroke="${CREAM}"/>`,
  },
  {
    name: "headphones",
    label: "Headphones",
    keywords: ["headphones", "headphone", "earbuds", "earphones", "airpods", "headset", "speaker", "audio", "music", "vinyl", "record"],
    svg: `
      <path d="M15 40v-8a17 17 0 0 1 34 0v8" fill="none" stroke-width="5"/>
      <rect x="9" y="34" width="13" height="19" rx="5" fill="${RED}"/>
      <rect x="42" y="34" width="13" height="19" rx="5" fill="${RED}"/>
      <path d="M14 39v9M50 39v9" stroke="${CREAM}" stroke-width="1.5"/>`,
  },
  {
    name: "clothes",
    label: "Clothes",
    keywords: ["sweater", "jumper", "hoodie", "shirt", "tshirt", "tee", "jacket", "coat", "cardigan", "dress", "pyjamas", "pajamas", "scarf", "clothes", "clothing", "top", "fleece", "jeans"],
    svg: `
      <path d="M20 13l6-2c2 4 10 4 12 0l6 2 10 10-6 7-4-3v26H20V27l-4 3-6-7Z" fill="${GREEN}"/>
      <path d="M26 11c2 5 10 5 12 0" fill="none"/>
      <rect x="20" y="34" width="24" height="6" fill="${RED}"/>
      <path d="M20 47h24" stroke="${CREAM}" stroke-width="1.5"/>`,
  },
  {
    name: "shoes",
    label: "Shoes",
    keywords: ["shoes", "shoe", "boots", "boot", "sneakers", "sneaker", "trainers", "trainer", "slippers", "sandals", "heels", "loafers", "footwear"],
    svg: `
      <path d="M8 46V35c0-4 3-6 6-6h11c4 0 7 2 9 5l10 4c8 2 12 4 12 9v1Z" fill="${RED}"/>
      <rect x="8" y="45" width="48" height="7" rx="2.5" fill="${CREAM}"/>
      <path d="M24 33l-3 4M29 34l-3 4M34 36l-3 4" />
      <path d="M38 41c4 1 8 1 12 0" fill="none" stroke="${CREAM}" stroke-width="1.5"/>`,
  },
  {
    name: "mug",
    label: "Mug",
    keywords: ["mug", "cup", "coffee", "tea", "teapot", "tumbler", "flask", "bottle", "thermos", "espresso"],
    svg: `
      <path d="M44 28h4a6 6 0 0 1 0 12h-4" fill="none" stroke-width="4"/>
      <rect x="14" y="21" width="31" height="32" rx="5" fill="${CREAM}"/>
      <path d="M29.5 43c-6-4-7-7.5-5-9.5s4.5-1 5 1c.5-2 3-3 5-1s1 5.5-5 9.5Z" fill="${RED}"/>
      <path d="M23 15c2-2.5-2-4.5 0-7M31 15c2-2.5-2-4.5 0-7M39 15c2-2.5-2-4.5 0-7" fill="none"/>`,
  },
  {
    name: "toy",
    label: "Toy",
    keywords: ["teddy", "toy", "toys", "plush", "plushie", "stuffed", "doll", "lego", "puzzle", "kids", "baby", "squishmallow", "figure"],
    svg: `
      <ellipse cx="32" cy="51" rx="13" ry="9" fill="${BROWN}"/>
      <circle cx="20" cy="18" r="6" fill="${BROWN}"/>
      <circle cx="44" cy="18" r="6" fill="${BROWN}"/>
      <circle cx="32" cy="30" r="14" fill="${BROWN}"/>
      <ellipse cx="32" cy="35" rx="6.5" ry="5" fill="#f1d3b3"/>
      <ellipse cx="32" cy="33" rx="2.2" ry="1.6" fill="${INK}"/>
      <circle cx="26.5" cy="27" r="1.6" fill="${INK}" stroke="none"/>
      <circle cx="37.5" cy="27" r="1.6" fill="${INK}" stroke="none"/>`,
  },
  {
    name: "games",
    label: "Games",
    keywords: ["game", "games", "gaming", "controller", "console", "playstation", "ps5", "xbox", "nintendo", "switch", "steam", "videogame", "boardgame"],
    svg: `
      <path d="M17 24h30c7 0 10 4 11 11l1 9c.5 7-5 9-9 5l-6-6H20l-6 6c-4 4-9.5 2-9-5l1-9c1-7 4-11 11-11Z" fill="${BLUE}"/>
      <path d="M15 34h10M20 29v10" stroke-width="3"/>
      <circle cx="42" cy="31" r="2.4" fill="${RED}"/>
      <circle cx="48" cy="35" r="2.4" fill="${GOLD}"/>
      <circle cx="42" cy="39" r="2.4" fill="${GREEN}"/>`,
  },
  {
    name: "plant",
    label: "Plant",
    keywords: ["plant", "plants", "succulent", "cactus", "flower", "flowers", "bouquet", "garden", "gardening", "seeds", "planter", "bonsai"],
    svg: `
      <path d="M32 36C32 25 26 17 17 14c0 11 6 19 15 22Z" fill="${GREEN}"/>
      <path d="M32 36c0-12 6-20 16-23 0 12-6 20-16 23Z" fill="${GREEN}"/>
      <path d="M32 36V22" fill="none"/>
      <path d="M20 40h24l-3 15H23Z" fill="#c9714c"/>
      <rect x="18" y="35" width="28" height="6" rx="2" fill="#d9845d"/>`,
  },
  {
    name: "jewellery",
    label: "Jewellery",
    keywords: ["ring", "rings", "necklace", "bracelet", "earrings", "earring", "jewellery", "jewelry", "pendant", "watch", "chain", "gold", "silver", "diamond"],
    svg: `
      <circle cx="32" cy="41" r="14" fill="none" stroke-width="8"/>
      <circle cx="32" cy="41" r="14" fill="none" stroke="${GOLD}" stroke-width="4"/>
      <path d="M23 19l5-7h8l5 7-9 10Z" fill="#8fd6ea"/>
      <path d="M23 19h18M28 12l2 7 2 10M36 12l-2 7" fill="none" stroke-width="1.5"/>`,
  },
  {
    name: "beauty",
    label: "Beauty",
    keywords: ["perfume", "fragrance", "cologne", "makeup", "lipstick", "skincare", "beauty", "serum", "moisturiser", "moisturizer", "lotion", "nail", "bath", "spa"],
    svg: `
      <rect x="23" y="9" width="18" height="9" rx="2" fill="${GOLD}"/>
      <rect x="27" y="18" width="10" height="8" fill="${CREAM}"/>
      <rect x="15" y="26" width="34" height="29" rx="7" fill="${PINK}"/>
      <rect x="24" y="35" width="16" height="11" rx="2" fill="${CREAM}"/>
      <path d="M51 14l1.5 3.5L56 19l-3.5 1.5L51 24l-1.5-3.5L46 19l3.5-1.5Z" fill="${GOLD}" stroke-width="1.5"/>`,
  },
  {
    name: "kitchen",
    label: "Kitchen",
    keywords: ["kitchen", "pan", "pot", "cookware", "knife", "knives", "baking", "bakeware", "blender", "mixer", "airfryer", "cooking", "chef", "utensils", "kettle", "toaster"],
    svg: `
      <rect x="7" y="32" width="8" height="5" rx="2" fill="${INK}"/>
      <rect x="49" y="32" width="8" height="5" rx="2" fill="${INK}"/>
      <path d="M14 28h36v18c0 5-3 8-8 8H22c-5 0-8-3-8-8Z" fill="${RED}"/>
      <path d="M11 28c6-10 36-10 42 0Z" fill="#e8e1da"/>
      <circle cx="32" cy="18" r="3" fill="${INK}"/>`,
  },
  {
    name: "sports",
    label: "Sports",
    keywords: ["ball", "football", "soccer", "basketball", "tennis", "golf", "sports", "sport", "gym", "fitness", "yoga", "running", "bike", "bicycle", "cycling", "dumbbell", "dumbbells", "skateboard", "ski", "hiking", "camping"],
    svg: `
      <circle cx="32" cy="32" r="21" fill="${ORANGE}"/>
      <path d="M11 32h42M32 11v42M17 17c7 8 7 22 0 30M47 17c-7 8-7 22 0 30" fill="none"/>`,
  },
  {
    name: "art",
    label: "Art",
    keywords: ["art", "paint", "paints", "painting", "brush", "brushes", "canvas", "sketchbook", "pencils", "markers", "crafts", "craft", "knitting", "yarn", "sewing", "drawing", "watercolour", "watercolor"],
    svg: `
      <path d="M32 11C18 11 9 21 9 32c0 12 10 21 21 21 4 0 5.5-4 3.5-7s0-7 5-7H45c6 0 10-4 10-10 0-10-10-18-23-18Z" fill="#f0d9b5"/>
      <circle cx="21" cy="24" r="4" fill="${RED}"/>
      <circle cx="32" cy="19" r="4" fill="${GOLD}"/>
      <circle cx="43" cy="24" r="4" fill="${GREEN}"/>
      <circle cx="19" cy="37" r="4" fill="${BLUE}"/>`,
  },
  {
    name: "tech",
    label: "Tech",
    keywords: ["phone", "iphone", "smartphone", "tablet", "ipad", "laptop", "camera", "charger", "kindle", "gadget", "tech", "smartwatch", "drone", "keyboard", "mouse", "monitor", "computer", "electronics"],
    svg: `
      <rect x="19" y="7" width="26" height="50" rx="6" fill="${INK}"/>
      <rect x="23" y="13" width="18" height="36" rx="2" fill="${BLUE}" stroke="none"/>
      <path d="M27 18l8 8M27 25l4 4" stroke="${CREAM}" stroke-width="1.5" opacity="0.7"/>
      <circle cx="32" cy="53" r="1.6" fill="${CREAM}" stroke="none"/>`,
  },
  {
    name: "candle",
    label: "Candle",
    keywords: ["candle", "candles", "diffuser", "lamp", "light", "lights", "home", "decor", "decoration", "blanket", "throw", "cushion", "pillow", "frame", "vase"],
    svg: `
      <ellipse cx="32" cy="53" rx="17" ry="4.5" fill="${GOLD}"/>
      <rect x="22" y="26" width="20" height="27" rx="3" fill="${CREAM}"/>
      <path d="M22 30h20v3c0 2-2 2-2 4s-3 2-3 0v-2c0-1.5-3-1.5-3 0v5c0 2.5-3.5 2.5-3.5 0v-3c0-1.5-3-1.5-3 0 0 2-3.5 2-3.5 0Z" fill="${GOLD}" stroke-width="1.5"/>
      <path d="M32 26v-5" />
      <path d="M32 7c6 7 5 14 0 14s-6-7 0-14Z" fill="${GOLD}"/>
      <path d="M32 13c2.5 3 2 6 0 6s-2.5-3 0-6Z" fill="${RED}" stroke="none"/>`,
  },
  {
    name: "socks",
    label: "Socks",
    keywords: ["socks", "sock", "stockings", "tights", "slipper", "gloves", "mittens", "hat", "beanie"],
    svg: `
      <path d="M23 9h15v26l8 8c4.5 4.5 1.5 11-4 11-2 0-4-1-5.5-2.5L23 38Z" fill="${RED}"/>
      <rect x="23" y="9" width="15" height="8" fill="${CREAM}"/>
      <rect x="23" y="23" width="15" height="4" fill="${GREEN}" stroke="none"/>
      <path d="M23 23h15M23 27h15"/>
      <path d="M41.5 52.5c-2-3-1.5-7 3-9.5" fill="none" stroke="${CREAM}" stroke-width="1.5"/>`,
  },
  {
    name: "experience",
    label: "Experience",
    keywords: ["ticket", "tickets", "concert", "show", "theatre", "theater", "cinema", "movie", "experience", "trip", "travel", "holiday", "vacation", "class", "lesson", "course", "subscription", "membership", "festival"],
    svg: `
      <g transform="rotate(-12 32 32)">
        <path d="M9 21h46v7a4 4 0 0 0 0 8v7H9v-7a4 4 0 0 0 0-8Z" fill="${GOLD}"/>
        <path d="M40 22v20" stroke-dasharray="2.5 3"/>
        <path d="M24 25.5l2 4.2 4.6.6-3.4 3.2.9 4.5-4.1-2.2-4.1 2.2.9-4.5-3.4-3.2 4.6-.6Z" fill="${RED}" stroke-width="1.5"/>
      </g>`,
  },
]

export const DEFAULT_ARTWORK = ARTWORKS[0]

const BY_NAME = new Map(ARTWORKS.map((a) => [a.name, a]))

export function findArtwork(name: string | null | undefined): Artwork | null {
  return (name && BY_NAME.get(name)) || null
}

// The drawing whose keywords match a word in the item's name, checking from the last word.
// "gift" is skipped: it's what an item shows anyway when nothing is picked.
export function suggestArtwork(title: string): string | null {
  const words = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
  // Later words usually name the thing ("Suede Chestnut Boots"), earlier ones the brand
  for (let i = words.length - 1; i >= 0; i--) {
    const word = words[i]
    if (!word) continue
    for (const artwork of ARTWORKS) {
      if (artwork.name !== "gift" && artwork.keywords.includes(word)) return artwork.name
    }
  }
  return null
}

export const ARTWORK_INK = INK
