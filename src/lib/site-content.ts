// ─────────────────────────────────────────────────────────────────────
// ORVELLA CARES — SITE CONTENT CONFIG
// Change text, numbers, stories, FAQs, team, updates, socials and media
// here. Layout files read from this file, so you never need to touch
// component code to update content.
// ─────────────────────────────────────────────────────────────────────

export const org = {
  name: "Orvella Cares",
  domain: "https://orvellacares.org",
  email: "hello@orvellacares.org",
  whatsapp: { display: "(404) 465-3805", url: "https://wa.me/14044653805" },
  phone: { display: "(404) 465-3805", url: "tel:+14044653805" },
  address: "General Delivery, Washington, DC 20001, USA",
  tagline: "A nonprofit fighting for children, patients, families and elders.",
  // Default Open Graph / Twitter image for link previews (1200×630 works best).
  ogImage: "https://orvellacares.org/don1.JPG",
};

export const socials = [
  { name: "Facebook", url: "https://www.facebook.com/orvellacares" },
  { name: "Instagram", url: "https://www.instagram.com/orvellacares" },
  { name: "X (Twitter)", url: "https://x.com/orvellacares" },
  { name: "LinkedIn", url: "https://www.linkedin.com/company/orvellacares" },
  { name: "TikTok", url: "https://www.tiktok.com/@orvellacares" },
  { name: "YouTube", url: "https://www.youtube.com/@orvellacares" },
];

// Optional tracking. Leave empty to disable. Edit and redeploy to turn on.
export const analytics = {
  ga4Id: "", // e.g. "G-XXXXXXXXXX"
  plausibleDomain: "", // e.g. "orvellacares.org"
  metaPixelId: "", // e.g. "1234567890"
};

// ── Homepage impact stats (headline numbers) ─────────────────────────
export const impactStats = {
  raisedThisYear: "$12.8M",
  raisedLabel: "raised this year",
  donorsThisYear: "48,200",
  donorsLabel: "donors this year",
  causesSupported: "8",
  causesLabel: "causes supported",
  percentToCause: "100%",
  percentLabel: "goes to the cause",
};

// ── Recent supporters ticker (replaces the old top-givers list) ──────
export const recentSupporters = [
  { name: "Sarah M.", place: "United Kingdom", amount: "$50", cause: "Clean Water" },
  { name: "Anonymous", place: "Canada", amount: "$25", cause: "Education for All" },
  { name: "Daniel K.", place: "United States", amount: "$100", cause: "Hunger Relief" },
  { name: "Mei L.", place: "Singapore", amount: "$40", cause: "Mothers & Newborns" },
  { name: "Anonymous", place: "Germany", amount: "$15", cause: "Elderly Care" },
  { name: "Chloe D.", place: "Australia", amount: "$75", cause: "Cancer Patients" },
  { name: "Ahmed R.", place: "UAE", amount: "$200", cause: "Children in the Slums" },
  { name: "Anonymous", place: "United States", amount: "$30", cause: "Education for All" },
];

// ── Transparency: allocation breakdown (must total 100) ──────────────
export const allocation = [
  { label: "Programs", percent: 85, color: "bg-primary", note: "Direct to schools, clinics, suppliers and field partners." },
  { label: "Operations", percent: 10, color: "bg-sky-500", note: "Verification, transfer fees and field follow-up." },
  { label: "Fundraising", percent: 5, color: "bg-amber-500", note: "Keeping the site, mailbox and updates running." },
];

// ── Transparency: sample receipt / proof placeholder cards ───────────
export const sampleReceipts = [
  {
    title: "School fees — 11 children",
    amount: "$540",
    date: "January 2026",
    note: "Paid directly to the school office. Stamped receipt and attendance report on file.",
    image: "/education.JPG",
  },
  {
    title: "Borehole drilling — 40 metres",
    amount: "$3,200",
    date: "November 2025",
    note: "Drilling, pump, apron and committee training. Includes spare-parts fund.",
    image: "/cleanwater.JPG",
  },
  {
    title: "Food parcels — 80 families",
    amount: "$960",
    date: "December 2025",
    note: "Rice, beans, oil, salt and soap delivered door to door before the cold weeks.",
    image: "/hungerrelief.JPG",
  },
];

// ── Photo gallery grid (transparency page) ───────────────────────────
export const photoGallery = [
  { src: "/education.JPG", caption: "Saturday bag packing, the week before term starts." },
  { src: "/cleanwater.JPG", caption: "The pump after the drilling truck left." },
  { src: "/hungerrelief.JPG", caption: "Food parcels stacked and ready for delivery." },
  { src: "/mothersandnewborns.JPG", caption: "A young mother at her first checkup." },
  { src: "/eldercare.JPG", caption: "A volunteer on the Saturday elder round." },
  { src: "/cancer.JPG", caption: "Ride to the clinic for a treatment day." },
  { src: "/childreninslums.JPG", caption: "Kids from the community centre we fund." },
  { src: "/don2.JPG", caption: "From our field work." },
];

// ── Stories (/stories): 6 editable story cards ───────────────────────
export const stories = [
  {
    id: "ama",
    name: "Ama",
    age: 11,
    need: "School fees, uniform and books for a full year",
    cost: 60,
    causeId: "education",
    image: "/education.JPG",
    story:
      "Ama is top of her class in reading. Last year the fees were two months late and she almost dropped out. One gift of $60 covers her fees, uniforms, shoes and a full school bag for the year — and she is already back in class.",
  },
  {
    id: "kofi",
    name: "Kofi",
    age: 7,
    need: "A week of food for his whole family",
    cost: 35,
    causeId: "hunger-relief",
    image: "/hungerrelief.JPG",
    story:
      "Kofi lives with his grandmother and three cousins. The parcel his family receives each month is rice, beans, oil, salt and porridge flour — enough for seven dinners and one less hungry night for a seven-year-old.",
  },
  {
    id: "zainab",
    name: "Zainab",
    age: 6,
    need: "Her village needs a clean water point",
    cost: 45,
    causeId: "clean-water",
    image: "/cleanwater.JPG",
    story:
      "Zainab used to walk with her mother to the river before dawn. Now the pump stands in the middle of the village and she walks to school instead. $45 buys 20 metres of drilling for the next community in line.",
  },
  {
    id: "chidi",
    name: "Chidi",
    age: 9,
    need: "Cancer treatment support for one month",
    cost: 120,
    causeId: "cancer-care",
    image: "/cancer.JPG",
    story:
      "Chidi's treatment means hours of travel and a hospital bill his family cannot cover alone. $120 covers a month of transport, medication top-ups and warm meals during his hospital stays.",
  },
  {
    id: "grace",
    name: "Grace",
    age: 24,
    need: "Safe delivery support for her first baby",
    cost: 40,
    causeId: "mothers-babies",
    image: "/mothersandnewborns.JPG",
    story:
      "Grace is expecting her first baby and has no family nearby. $40 covers her antenatal checkups, a delivery kit and a bundle of blankets and soap for the baby — plus a place in the weekly mothers' group.",
  },
  {
    id: "samuel",
    name: "Samuel",
    age: 72,
    need: "A month of groceries and weekly visits",
    cost: 25,
    causeId: "elderly-care",
    image: "/eldercare.JPG",
    story:
      "Samuel lives alone in a one-room home and had not had a visitor in weeks. $25 covers a month of groceries and a weekly Saturday visit from a volunteer pair with tea and time.",
  },
];

// ── Impact page: regions + configurable counters ─────────────────────
export const impactRegions = [
  {
    name: "Africa",
    image: "/don1.JPG",
    countries: "Ghana · Kenya · Nigeria · Uganda",
    stats: {
      childrenHelped: "12,400",
      mealsServed: "186,000",
      schoolKits: "9,800",
      waterPoints: "74",
    },
  },
  {
    name: "Asia",
    image: "/cleanwater.JPG",
    countries: "Philippines · Indonesia · Vietnam · Cambodia",
    stats: {
      childrenHelped: "8,100",
      mealsServed: "121,500",
      schoolKits: "5,400",
      waterPoints: "38",
    },
  },
  {
    name: "India",
    image: "/education.JPG",
    countries: "Bihar · Uttar Pradesh · West Bengal · Tamil Nadu",
    stats: {
      childrenHelped: "15,200",
      mealsServed: "94,300",
      schoolKits: "13,100",
      waterPoints: "22",
    },
  },
];

export const impactStatLabels = {
  childrenHelped: "children helped",
  mealsServed: "meals served",
  schoolKits: "school kits given",
  waterPoints: "water points built",
};

// ── Homepage: "What your $10 did" timeline proof cards ───────────────
export const tenDollarTimeline = [
  {
    step: "Day 1",
    title: "Your $10 arrives",
    text: "It joins the cause you picked, and a receipt is sent to your email.",
    image: "/don2.JPG",
  },
  {
    step: "Week 1",
    title: "It becomes school meals",
    text: "Ten dollars buys hot meals for four school days, or part of a family food parcel.",
    image: "/hungerrelief.JPG",
  },
  {
    step: "Month 1",
    title: "It is packed and delivered",
    text: "Volunteers pack supplies and pay the supplier directly. Photos are taken with consent.",
    image: "/don3.JPG",
  },
  {
    step: "Month 3",
    title: "You get the photo proof",
    text: "Our update list sends you the picture of what your gift did, with names and numbers.",
    image: "/don4.JPG",
  },
];

// ── Team / trust & accountability ────────────────────────────────────
export const teamMembers = [
  {
    name: "John",
    role: "Founder & Executive Director",
    photo: "/john.PNG",
    email: "john@orvellacares.org",
  },
  {
    name: "Sarah Whitfield",
    role: "Operations Lead",
    photo: "/sarah.PNG",
    email: "sarah@orvellacares.org",
  },
  {
    name: "Patrick",
    role: "Community Partnerships",
    photo: "/patrick.PNG",
    email: "patrick@orvellacares.org",
  },
  {
    name: "Chloe",
    role: "Verification & Donor Care",
    photo: "/chloe.PNG",
    email: "chloe@orvellacares.org",
  },
];

// ── Help / FAQ (used on homepage FAQ and /faq) ───────────────────────
export const faqs = [
  {
    q: "Is Orvella Cares registered?",
    a: "Yes. Orvella Cares is registered as a nonprofit. Our registered address is General Delivery, Washington, DC 20001, USA, and our registration details are available on request by emailing hello@orvellacares.org.",
  },
  {
    q: "How do I know my money reaches the child?",
    a: "Every gift is tracked from donation to delivery. We pay schools, clinics and suppliers directly, then publish what was raised and what it bought — with receipts and photos the families have agreed to share. You can watch each campaign's updates on the updates page or in our newsletter.",
  },
  {
    q: "How much of my donation goes to programs?",
    a: "85% goes directly to programs, 10% covers operations such as verification and transfer fees, and 5% supports fundraising and keeping the site running. The full breakdown is on our transparency page.",
  },
  {
    q: "Why crypto only?",
    a: "Crypto is our main rail because it is borderless, fast and verifiable on a public ledger. You can also give with a gift card, and card payments are rolling out through Cryptomus. Crypto donations are checked against the blockchain before they count.",
  },
  {
    q: "Can I cancel monthly donations?",
    a: "Yes. Monthly donations can be cancelled at any time by emailing hello@orvellacares.org. We will stop future gifts and confirm by email. You keep access to all the updates from the months you gave.",
  },
  {
    q: "Will I get a receipt?",
    a: "Yes. Every donation receives a confirmation and a receipt by email. If you need an official copy for your records, write to hello@orvellacares.org with your donation date and we will send it the same day.",
  },
  {
    q: "How can I volunteer?",
    a: "Volunteers pack food parcels on Thursdays, visit elders on Saturdays, help translate documents and support our field partners. Write to hello@orvellacares.org with the word \"volunteer\" and tell us how many hours a month you can give — we will match you to a cause.",
  },
];

// ── Updates blog (/updates): 3 editable field updates ────────────────
export type UpdatePost = {
  slug: string;
  title: string;
  date: string;
  cover: string;
  excerpt: string;
  body: string[];
};

export const updates: UpdatePost[] = [
  {
    slug: "spring-term-school-bags",
    title: "Spring term: 41 school bags packed and delivered",
    date: "March 2026",
    cover: "/education.JPG",
    excerpt:
      "Forty-one children started the new term with a full bag, a uniform that fits and their fees paid straight to the school office.",
    body: [
      "The list had been growing for months. Forty-one children between six and fourteen, most in their second or third year of school. Our volunteers met their families at the community hall on a Saturday and sorted uniforms by size, packed exercise books, pencils and rulers into new school bags.",
      "The fees were paid directly to the school office against a stamped receipt, so no child could be turned away at the gate. By the end of the first week, attendance was up and two children who had dropped out were back in class.",
      "Thank you to everyone who gave to Education for All this term. Your receipts and the head teacher's attendance note are in the campaign file, and the next update will show the term-end report.",
    ],
  },
  {
    slug: "new-well-committee",
    title: "A new well, and a committee that keeps it running",
    date: "February 2026",
    cover: "/cleanwater.JPG",
    excerpt:
      "The drilling truck has left, the pump is running, and a locally elected committee already has a logbook and a spare-parts fund.",
    body: [
      "Clean water came to another community this month. The drillers found a strong source at thirty-eight metres, and the pump went up in three days.",
      "Before we drilled, the village elected a committee of six — three women and three men — and trained them on the pump's parts, the spare-parts costs and a simple logbook. That committee is the real project: it is what keeps water running after the photo is taken.",
      "Fever cases at the clinic downstream have already dropped, and the youngest pupils are back in Tuesday classes instead of walking to the river. Thank you for funding clean water.",
    ],
  },
  {
    slug: "winter-food-parcels",
    title: "Winter food parcels reached 80 families",
    date: "January 2026",
    cover: "/hungerrelief.JPG",
    excerpt:
      "Eighty food parcels were packed at the community hall and delivered door to door before the coldest weeks of the year.",
    body: [
      "Each parcel held rice, beans, oil, salt, sugar, porridge flour and soap — enough to feed a household for a week without improvising.",
      "Volunteers packed on a Thursday and drove out on the Friday, prioritising homes with babies, elders and anyone on medication. Those are the households where a missing meal turns into a missing dose.",
      "Our next parcel packing day is open to anyone who wants to join: write to hello@orvellacares.org and we will add you to the list.",
    ],
  },
];

// ── Fundraise page ───────────────────────────────────────────────────
export const fundraiseKit = {
  whatsappMessage:
    "I'm raising money for Orvella Cares — a nonprofit bringing clean water, school fees, meals and medicine to families in Africa, Asia and India. Every gift is receipted. Would you join me? https://orvellacares.org/donate",
  facebookMessage:
    "I'm fundraising for Orvella Cares. They show you exactly what your money bought — school kits, clean water and food parcels, with receipts. Please give what you can: https://orvellacares.org/donate",
  shareUrl: "https://orvellacares.org/donate",
  flyerUrl: "/orvella-fundraise-flyer.svg",
  facebookFundraiserUrl: "https://www.facebook.com/fundraisers/create",
};

// ── Homepage appeal video ────────────────────────────────────────────
// Paste a YouTube embed URL (https://www.youtube.com/embed/ID), a Vimeo
// embed URL (https://player.vimeo.com/video/ID), or a direct .mp4 URL.
// Leave both empty to show the "coming soon" placeholder card.
export const appealVideo = {
  title: "Watch our 60-second appeal",
  description:
    "A quick look at where your gift goes in the communities we serve. Captions available on the video.",
  embedUrl: "",
  mp4Url: "",
};

export const legalLinks = [
  { label: "Privacy Policy", to: "/privacy-policy" },
  { label: "Terms", to: "/terms" },
  { label: "Refund Policy", to: "/refund-policy" },
] as const;
