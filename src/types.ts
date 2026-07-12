export interface Game {
  id: string;
  title: string;
  description: string;
  releaseDate: string;
  platforms: string[];
  genre: string[];
  price: string;
  rating: number; // Out of 10 or 100, e.g. 9.4 or 94
  developer: string;
  imageUrl: string;
  officialUrl?: string;
  backgroundClass?: string; // Tailwind background gradient/styles for gaming theme
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  groundingMetadata?: { title: string; uri: string }[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface GameSearchResponse {
  summary: string;
  sources: GroundingSource[];
  lastUpdated: string;
}
