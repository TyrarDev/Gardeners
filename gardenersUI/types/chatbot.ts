export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  imageUrl?: string;
  createdAt: string;
  sources?: ChatSource[];
  recommendedProducts?: RecommendedProduct[];
  usedInternalKnowledge?: boolean;
  usedGoogleSearch?: boolean;
  suggestedFollowUps?: string[];
  isStreaming?: boolean;
}

export interface ChatSource {
  type: "document" | "web";
  title: string;
  snippet?: string;
  url?: string;
}

export interface RecommendedProduct {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  categoryName?: string;
  description?: string;
}

export interface ChatBotResponse {
  reply: string;
  sources: ChatSource[];
  recommendedProducts: RecommendedProduct[];
  usedInternalKnowledge: boolean;
  usedGoogleSearch: boolean;
  suggestedFollowUps: string[];
}

export interface QuickPrompt {
  text: string;
  category: string;
}
