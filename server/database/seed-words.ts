export interface SeedWord {
  id: number;
  text: string;
  category: string;
  sort_order: number;
  enabled: number;
}

export const SEED_WORDS: SeedWord[] = [
  // Category 1: Courage & Action (1-10)
  { id: 1, text: "COURAGE", category: "Courage & Action", sort_order: 1, enabled: 1 },
  { id: 2, text: "FEARLESS", category: "Courage & Action", sort_order: 2, enabled: 1 },
  { id: 3, text: "BOLD", category: "Courage & Action", sort_order: 3, enabled: 1 },
  { id: 4, text: "RESILIENT", category: "Courage & Action", sort_order: 4, enabled: 1 },
  { id: 5, text: "POWERFUL", category: "Courage & Action", sort_order: 5, enabled: 1 },
  { id: 6, text: "BERANI", category: "Courage & Action", sort_order: 6, enabled: 1 },
  { id: 7, text: "TANGGUH", category: "Courage & Action", sort_order: 7, enabled: 1 },
  { id: 8, text: "GIGIH", category: "Courage & Action", sort_order: 8, enabled: 1 },
  { id: 9, text: "BERAKSI", category: "Courage & Action", sort_order: 9, enabled: 1 },
  { id: 10, text: "SEMANGAT", category: "Courage & Action", sort_order: 10, enabled: 1 },

  // Category 2: Growth & Momentum (11-20)
  { id: 11, text: "DRIVEN", category: "Growth & Momentum", sort_order: 11, enabled: 1 },
  { id: 12, text: "DYNAMIC", category: "Growth & Momentum", sort_order: 12, enabled: 1 },
  { id: 13, text: "MOMENTUM", category: "Growth & Momentum", sort_order: 13, enabled: 1 },
  { id: 14, text: "RISING", category: "Growth & Momentum", sort_order: 14, enabled: 1 },
  { id: 15, text: "LIMITLESS", category: "Growth & Momentum", sort_order: 15, enabled: 1 },
  { id: 16, text: "MELAJU", category: "Growth & Momentum", sort_order: 16, enabled: 1 },
  { id: 17, text: "MAJU", category: "Growth & Momentum", sort_order: 17, enabled: 1 },
  { id: 18, text: "MELANGKAH", category: "Growth & Momentum", sort_order: 18, enabled: 1 },
  { id: 19, text: "TUMBUH", category: "Growth & Momentum", sort_order: 19, enabled: 1 },
  { id: 20, text: "BERKEMBANG", category: "Growth & Momentum", sort_order: 20, enabled: 1 },

  // Category 3: Unity & Synergy (21-30)
  { id: 21, text: "UNITED", category: "Unity & Synergy", sort_order: 21, enabled: 1 },
  { id: 22, text: "COMMITTED", category: "Unity & Synergy", sort_order: 22, enabled: 1 },
  { id: 23, text: "PASSIONATE", category: "Unity & Synergy", sort_order: 23, enabled: 1 },
  { id: 24, text: "IMPACT", category: "Unity & Synergy", sort_order: 24, enabled: 1 },
  { id: 25, text: "INSPIRED", category: "Unity & Synergy", sort_order: 25, enabled: 1 },
  { id: 26, text: "BERSATU", category: "Unity & Synergy", sort_order: 26, enabled: 1 },
  { id: 27, text: "KOMPAK", category: "Unity & Synergy", sort_order: 27, enabled: 1 },
  { id: 28, text: "SINERGI", category: "Unity & Synergy", sort_order: 28, enabled: 1 },
  { id: 29, text: "KOLABORASI", category: "Unity & Synergy", sort_order: 29, enabled: 1 },
  { id: 30, text: "BERDAYA", category: "Unity & Synergy", sort_order: 30, enabled: 1 },

  // Category 4: Innovation & Vision (31-40)
  { id: 31, text: "VISIONARY", category: "Innovation & Vision", sort_order: 31, enabled: 1 },
  { id: 32, text: "INNOVATIVE", category: "Innovation & Vision", sort_order: 32, enabled: 1 },
  { id: 33, text: "BREAKTHROUGH", category: "Innovation & Vision", sort_order: 33, enabled: 1 },
  { id: 34, text: "AGILE", category: "Innovation & Vision", sort_order: 34, enabled: 1 },
  { id: 35, text: "FOCUSED", category: "Innovation & Vision", sort_order: 35, enabled: 1 },
  { id: 36, text: "KREATIF", category: "Innovation & Vision", sort_order: 36, enabled: 1 },
  { id: 37, text: "INOVATIF", category: "Innovation & Vision", sort_order: 37, enabled: 1 },
  { id: 38, text: "ADAPTIF", category: "Innovation & Vision", sort_order: 38, enabled: 1 },
  { id: 39, text: "TERDEPAN", category: "Innovation & Vision", sort_order: 39, enabled: 1 },
  { id: 40, text: "OPTIMIS", category: "Innovation & Vision", sort_order: 40, enabled: 1 },

  // Category 5: Excellence & Victory (41-50)
  { id: 41, text: "WINNING", category: "Excellence & Victory", sort_order: 41, enabled: 1 },
  { id: 42, text: "EXCELLENCE", category: "Excellence & Victory", sort_order: 42, enabled: 1 },
  { id: 43, text: "AMBITIOUS", category: "Excellence & Victory", sort_order: 43, enabled: 1 },
  { id: 44, text: "THRIVING", category: "Excellence & Victory", sort_order: 44, enabled: 1 },
  { id: 45, text: "CONFIDENT", category: "Excellence & Victory", sort_order: 45, enabled: 1 },
  { id: 46, text: "JUARA", category: "Excellence & Victory", sort_order: 46, enabled: 1 },
  { id: 47, text: "MENANG", category: "Excellence & Victory", sort_order: 47, enabled: 1 },
  { id: 48, text: "UNGGUL", category: "Excellence & Victory", sort_order: 48, enabled: 1 },
  { id: 49, text: "HEBAT", category: "Excellence & Victory", sort_order: 49, enabled: 1 },
  { id: 50, text: "PRODUKTIF", category: "Excellence & Victory", sort_order: 50, enabled: 1 },
];
