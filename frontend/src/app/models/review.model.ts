export interface Review {
  id: number;
  mediaId: number;
  author: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export type ReviewInput = Omit<Review, 'id' | 'createdAt'>;