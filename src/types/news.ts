export type Article = {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string; // unique per article
  urlToImage: string | null;
  publishedAt: string; // ISO string
  content: string | null;
};

export type NewsApiResponse = {
  status: 'ok' | 'error';
  totalResults: number;
  articles: Article[];
};
