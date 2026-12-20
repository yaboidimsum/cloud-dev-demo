// The memories on /kaleidoscope, newest first, from the site's own projects, posts and certificates.

export type Memory = { title: string; month: string; img: string; href?: string };
export type Year = { year: number; title: string; memories: Memory[] };

const P = "/portfolio/projects";

export const YEARS: Year[] = [
  {
    year: 2026,
    title: "The Academy year",
    memories: [
      { title: "SpaceSheep in detikINET and Tempo", month: "Dec", img: `${P}/spacesheep/postcard.webp`, href: "/projects/spacesheep" },
      { title: "Challenge 5: Trail", month: "Nov", img: `${P}/challenge-5/image-1.jpg`, href: "/projects/challenge-5-trail" },
      {
        title: "SpaceSheep! An Accessible Co-op Game You Can Play With Your Hands or Your Head",
        month: "Nov",
        img: `${P}/spacesheep/hero.webp`,
        href: "/projects/spacesheep",
      },
      { title: "Once Upon a Trench, #12 of 42", month: "Sep", img: `${P}/once-upon-a-trench/cover.jpg`, href: "/projects/once-upon-a-trench" },
      { title: "All Points South, #9 of 16", month: "Jun", img: `${P}/all-points-south/image-1.jpg`, href: "/projects/all-points-south" },
      { title: "Forest Patrol wins Very Disco Game Jam", month: "Jun", img: `${P}/forest-patrol/image-1.jpg`, href: "/projects/forest-patrol" },
      { title: "Bisindo sign language, on device", month: "Feb", img: `${P}/bisindo-coreml/image-1.jpg`, href: "/projects/bisindo-sign-language-coreml" },
      { title: "Hitch: ride proposals over iMessage", month: "Feb", img: `${P}/hitch/image-1.jpg`, href: "/projects/hitch-ride-proposal" },
      { title: "First weeks at the Apple Developer Academy", month: "Feb", img: `${P}/challenge-0/image-1.jpg`, href: "/projects/challenge-0" },
    ],
  },
  {
    year: 2025,
    title: "Graduated, then Avalon",
    memories: [
      { title: "Vite + Gin + Gorm TODO List", month: "Dec", img: `${P}/vite-gorm-gin-todolist/header.png`, href: "/projects/vite-gorm-gin-todolist" },
      { title: "Eternity Chain at Solana's Colosseum", month: "Oct", img: `${P}/eternity-chain/header.png`, href: "/projects/eternity-chain" },
      { title: "Axen Software House", month: "Oct", img: `${P}/axen-software/header.png`, href: "/projects/axen-software" },
      { title: "Graduated from ITS", month: "Aug", img: "/portfolio/blog/2025.png", href: "/blogs/2025" },
      { title: "Aura Intelligence at Avalon AI", month: "May", img: "/portfolio/aura/image-1.png", href: "/projects/aura-intelligence" },
      { title: "NijiGAN research", month: "May", img: "/portfolio/nijigan/team-photo-1.jpg", href: "/projects/nijigan" },
      { title: "The Joy of React", month: "Mar", img: "/portfolio/certificate/joshcomeau-react/header.jpg", href: "/certificate" },
    ],
  },
  {
    year: 2024,
    title: "Bluest year I've ever been",
    memories: [
      { title: "Retrospective of 2024", month: "Dec", img: "/portfolio/blog/2024.png", href: "/blogs/2024" },
      { title: "Alpha Academy", month: "Apr", img: `${P}/alpha-academy/header.png`, href: "/projects/alpha-academy" },
    ],
  },
  {
    year: 2023,
    title: "Every campus event",
    memories: [
      { title: "Schematics 2023", month: "Nov", img: `${P}/schematics-2023/header.png`, href: "/projects/schematics-2023" },
      { title: "Ruangguru AI Mastery Bootcamp", month: "Oct", img: "/portfolio/certificate/ruangguru-ai-academy/header.png", href: "/certificate" },
      { title: "3D Modern House in Blender", month: "Sep", img: `${P}/3d-model-house/header.png`, href: "/projects/3d-modern-house" },
      { title: "UKM EXPO 2023", month: "Aug", img: `${P}/ukm-expo-2023/header.png`, href: "/projects/ukex-2023" },
      { title: "ITS EXPO 2023", month: "Jul", img: `${P}/its-expo-2023/header.png`, href: "/projects/itsexpo-2023" },
    ],
  },
  {
    year: 2022,
    title: "Finding UX",
    memories: [
      { title: "Retrospective of 2022", month: "Dec", img: "/portfolio/blog/2022.png", href: "/blogs/2022" },
      { title: "COMPFEST 14: User Experience Academy", month: "Aug", img: `${P}/compfest-2022/team.png`, href: "/projects/compfest-14" },
    ],
  },
  {
    year: 2021,
    title: "Starting at ITS",
    memories: [{ title: "Retrospective of my 2021", month: "Dec", img: "/portfolio/blog/2021.png", href: "/blogs/2021" }],
  },
];

/** Up to three more photos from the same project, shown behind the cover. */
export const MORE: Record<string, string[]> = {
  "/portfolio/projects/spacesheep/postcard.webp": ["/portfolio/projects/spacesheep/bees.webp", "/portfolio/projects/spacesheep/captions.webp", "/portfolio/projects/spacesheep/class-guide.webp"],
  "/portfolio/projects/challenge-5/image-1.jpg": ["/portfolio/projects/challenge-5/image-2.jpg", "/portfolio/projects/challenge-5/image-3.jpg", "/portfolio/projects/challenge-5/image-4.jpg"],
  "/portfolio/projects/spacesheep/hero.webp": ["/portfolio/projects/spacesheep/bees.webp", "/portfolio/projects/spacesheep/captions.webp", "/portfolio/projects/spacesheep/class-guide.webp"],
  "/portfolio/projects/once-upon-a-trench/cover.jpg": ["/portfolio/projects/once-upon-a-trench/image-1.jpg", "/portfolio/projects/once-upon-a-trench/image-2.jpg", "/portfolio/projects/once-upon-a-trench/image-3.jpg"],
  "/portfolio/projects/all-points-south/image-1.jpg": ["/portfolio/projects/all-points-south/image-2.jpg", "/portfolio/projects/all-points-south/image-3.jpg", "/portfolio/projects/all-points-south/image-4.jpg"],
  "/portfolio/projects/forest-patrol/image-1.jpg": ["/portfolio/projects/forest-patrol/image-2.jpg", "/portfolio/projects/forest-patrol/image-3.jpg"],
  "/portfolio/projects/bisindo-coreml/image-1.jpg": ["/portfolio/projects/bisindo-coreml/image-2.jpg", "/portfolio/projects/bisindo-coreml/image-3.jpg", "/portfolio/projects/bisindo-coreml/image-4.jpg"],
  "/portfolio/projects/hitch/image-1.jpg": ["/portfolio/projects/hitch/image-2.jpg", "/portfolio/projects/hitch/image-3.jpg", "/portfolio/projects/hitch/image-4.jpg"],
  "/portfolio/projects/challenge-0/image-1.jpg": ["/portfolio/projects/challenge-0/image-2.jpg", "/portfolio/projects/challenge-0/image-3.jpg", "/portfolio/projects/challenge-0/image-4.jpg"],
  "/portfolio/aura/image-1.png": ["/portfolio/aura/banner.jpg", "/portfolio/aura/image-2.png", "/portfolio/aura/image-3.jpg"],
  "/portfolio/nijigan/team-photo-1.jpg": ["/portfolio/nijigan/ablation-study.png", "/portfolio/nijigan/development-mos.jpg", "/portfolio/nijigan/new-loss-function.jpg"],
  "/portfolio/projects/schematics-2023/header.png": ["/portfolio/projects/schematics-2023/content.png"],
  "/portfolio/projects/compfest-2022/team.png": ["/portfolio/projects/compfest-2022/content.png", "/portfolio/projects/compfest-2022/header.png"],
};
