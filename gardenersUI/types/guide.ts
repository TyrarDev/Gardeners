export interface GuideItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  source: string;
  imageUrl: string;
  readMinutes: number;
  difficulty: string;
  tags: string[];
  isActive: boolean;
}

