import type { marks } from "@/components/fx/marks";

interface Kind {
  id: keyof typeof marks;
  word: string;
  /** The archive's category, and how many events it holds. Counted here so Home does not load the archive; a test checks it. */
  type: string;
  count: number;
  plural: string;
  text: string;
  more: string;
  to: string;
}

const PAST = "/events/completed/";

export const kinds: Kind[] = [
  {
    id: "build", word: "Build", type: "Hackathon", count: 4, plural: "hackathons",
    text: "Bring a team and an idea, and build it in 24 hours. For Hackerrupt'24, about 90 abstracts came in and 15 teams made the cut.",
    more: "Read about Hackerrupt'24", to: `${PAST}2023-24-hackerrupt-24`,
  },
  {
    id: "learn", word: "Learn", type: "Workshop", count: 9, plural: "workshops",
    text: "Get your hands on something new, with someone who knows it well. In March 2025 that was augmented reality in Unity.",
    more: "Read about the AR workshop", to: `${PAST}2024-25-a-hands-on-workshop-on-exploring-augmented-reality`,
  },
  {
    id: "compete", word: "Compete", type: "Competition", count: 24, plural: "competitions",
    text: "Code, design, debate or pitch against other teams. The 2024 Virtual Ideathon drew over 200 entries from colleges across India.",
    more: "Read about the ideathon", to: `${PAST}2023-24-virtual-ideathon`,
  },
  {
    id: "listen", word: "Listen", type: "Guest Lecture", count: 18, plural: "guest lectures",
    text: "Hear it from people who do the work. In May 2024, a GenAI scientist explained what large language models can and cannot do.",
    more: "Read about the AI lecture", to: `${PAST}2023-24-valedictory-guest-lecture-decoding-the-potential`,
  },
];
