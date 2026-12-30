import type { TakshEvent } from "@/lib/events";

/** Hosts of earlier Shark Sphere masterclasses. Source: ecosystem.shark-sphere.com */
/** `focus` is the horizontal crop point, for photos where the face is off centre. */
export const PAST_SPEAKERS = [
  {
    name: "Udit Goyal",
    role: "COO",
    org: "Google Cloud India",
    photo: "/speakers/past/udit_goyal.webp",
    focus: "96%",
    linkedin: "https://www.linkedin.com/in/uditgoyal/",
  },
  {
    name: "Dr. Anil K. Khandelwal",
    role: "Chairman & Managing Director",
    org: "Bank of Baroda",
    photo: "/speakers/past/anil_khandelwal.webp",
    linkedin: "https://www.linkedin.com/in/dr-anil-k-khandelwal-19b54334/",
  },
  {
    name: "Shashank Tomar",
    role: "Scientist, URSC",
    org: "ISRO",
    photo: "/speakers/past/shashank_tomar.webp",
    linkedin: "https://www.linkedin.com/in/shashank-tomar-1a4b6a248/",
  },
  {
    name: "Onkar Inamdar",
    role: "VP Engineering",
    org: "Mastercard",
    photo: "/speakers/past/onkar_inamdar.webp",
    linkedin: "https://www.linkedin.com/in/onkarinamdar/",
  },
  {
    name: "Amol Dhondse",
    role: "Chief Architect",
    org: "IBM",
    photo: "/speakers/past/amol_dhondse.webp",
    focus: "62%",
    linkedin: "https://www.linkedin.com/in/amoldhondse",
  },
  {
    name: "Himani Apte",
    role: "Senior Engineering Leader",
    org: "Google",
    photo: "/speakers/past/himani_apte.webp",
    linkedin: "https://www.linkedin.com/in/himaniapte/",
  },
  {
    name: "Rakshit Suri",
    role: "Director of Product",
    org: "Walmart",
    photo: "/speakers/past/rakshit_suri.webp",
    linkedin: "https://www.linkedin.com/in/rakshitsuri",
  },
  {
    name: "Akhil Chugh",
    role: "Director of Product",
    org: "Adobe",
    photo: "/speakers/past/akhil_chugh.webp",
    linkedin: "https://www.linkedin.com/in/akhilchugh/",
  },
  {
    name: "Murali Krishna",
    role: "Director of Engineering",
    org: "Visa",
    photo: "/speakers/past/murali_krishna.webp",
    focus: "43%",
    linkedin: "https://www.linkedin.com/in/murali-krishna-923b7326/",
  },
  {
    name: "Shyam Musuvathi",
    role: "Director of Product Management",
    org: "Freshworks",
    photo: "/speakers/past/shyam_musuvathi.webp",
    linkedin: "https://www.linkedin.com/in/shyam-musuvathi/",
  },
  {
    name: "Anil Gorti",
    role: "Head of Product",
    org: "Upwork",
    photo: "/speakers/past/anil_gorti.webp",
    linkedin: "https://www.linkedin.com/in/anilgorti/",
  },
  {
    name: "Dr. Abhishek Gupta",
    role: "Associate Professor",
    org: "The Ohio State University",
    photo: "/speakers/past/abhishek_gupta.webp",
    linkedin: "https://www.linkedin.com/in/abhishek-gupta-profile/",
  },
];

/** Sponsors and partners of earlier Shark Sphere events. */
export const PARTNERS = [
  { name: "GeeksforGeeks", logo: "/assets/logos/gfg.webp", width: 328, height: 180 },
  { name: "Blinkit", logo: "/assets/logos/blinkit.webp", width: 182, height: 180 },
  { name: "Pizza Hut", logo: "/assets/logos/pizza.webp", width: 193, height: 180 },
  { name: "Monster Energy", logo: "/assets/logos/monster.webp", width: 206, height: 180 },
  { name: "InterviewBuddy", logo: "/assets/logos/ib.webp", width: 576, height: 178 },
  { name: "Burger Mines", logo: "/assets/logos/burger.webp", width: 608, height: 180 },
];

export interface Sponsor {
  name: string;
  /** For example "Title Sponsor" or "Community Partner". */
  tier: string;
  /** Path in /public, for example "/sponsors/acme.svg". */
  logo: string;
  url: string;
}

/** Add confirmed sponsors here. The sponsors page hides the logo grid while this list is empty. */
export const SPONSORS: Sponsor[] = [];

const EVENT_DEFAULTS = {
  about: "",
  unstop_url: null,
  prizes: [],
  announcements: [],
  contacts: [],
  faqs: [],
  published: true,
};

/** Shown only when Supabase is not configured. The live events are in the Supabase `events` table. */
export const FALLBACK_EVENTS: TakshEvent[] = [
  {
    ...EVENT_DEFAULTS,
    id: "karobaar",
    slug: "karobaar",
    name: "Karobaar: The CEO Challenge",
    category: "Startup Pitch",
    tagline: "Think Like a Founder. Pitch Like a CEO.",
    details: "Teams of 1–5 · ₹399 per team · Hybrid",
    prize: "Up to ₹50,000",
    summary:
      "The flagship startup pitch competition of Taksh'27. Submit your pitch deck and video online, then pitch live to founders and investors at the finale.",
    poster_url: "/posters/venture-forge.webp",
    schedule: [
      { title: "Round 1 opens", detail: "30 Dec 2026 · Online" },
      { title: "Round 1 closes", detail: "17 Jan 2027, 11:59 PM IST" },
      { title: "Finalists announced", detail: "20 Jan 2027 · Up to 8–10 teams" },
      { title: "Grand Finale", detail: "29 Jan 2027 · NST Pune" },
    ],
    rules: [
      "Open to current school, UG and PG students.",
      "₹399 per team, strictly non-refundable. Covers Round 1 only.",
      "All members of a finalist team attend the finale in person.",
    ],
    sort_order: 1,
  },
];
