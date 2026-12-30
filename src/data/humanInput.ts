const packages = [
  {
    name: "humanhands",
    language: "Python / TypeScript",
    summary: "An MCP server and library that lets AI agents move, click, scroll, and type in Chrome like a particular person.",
  },
  {
    name: "humanpath",
    language: "Python",
    summary: "Adapts recorded pointer movements and scrolls to new targets. Pure Python, zero dependencies, and about 1 ms per pointer movement.",
  },
  {
    name: "humankeys",
    language: "Python",
    summary: "Pieces together recordings of real typing, including overlapping key presses, fast letter pairs, and corrected typos.",
  },
] as const;

export const HUMAN_INPUT_PACKAGES = packages.map((pkg) => ({
  ...pkg,
  url: `https://github.com/gsscala/${pkg.name}`,
  website: `https://${pkg.name}.gsscala.com`,
}));

export const HUMAN_INPUT_INSTALL = ["pip install humanhands", "npm install humanhands"];

export const HUMAN_INPUT_RECORDINGS = [
  { label: "Pointer movement", people: 131 },
  { label: "Typing", people: 74 },
  { label: "Scrolling", people: 34 },
  { label: "Clicks", people: 45 },
];

export const HUMAN_INPUT_BENCHMARK = [
  {
    label: "Mouse movement",
    task: "Web browsing",
    figure: "paths",
    figureHeight: 302,
    description: "Pointer traces and speed profiles for recorded movements, humanpath, and other generators.",
    source: "https://humanpath.gsscala.com/#comparison",
    scores: [0.81, 0.86, 0.60],
    tools: 12,
  },
  {
    label: "Scrolling",
    task: "Product search",
    figure: "scrolling",
    figureHeight: 187,
    description: "Scroll progress over time for recorded scrolls, humanpath, and other generators.",
    source: "https://humanpath.gsscala.com/#scrolling-comparison",
    scores: [0.66, 0.95, 0.63],
    tools: 35,
  },
  {
    label: "Typing",
    task: "Aalto",
    figure: "typing",
    figureHeight: 331,
    description: "Key-hold timelines for recorded typing, humankeys, and other generators.",
    source: "https://humankeys.gsscala.com/#comparison",
    scores: [0.84, 0.98, 0.50],
    tools: 21,
  },
];

export const HUMAN_INPUT_SERIES = ["humanpath / humankeys", "Best other tool", "Another real person"];

export const HUMAN_INPUT_FORM_RESULT =
  "In a live test on three sites protected by Google reCAPTCHA, agents used humanhands to fill in and submit forms. All three submissions were accepted without a challenge.";
