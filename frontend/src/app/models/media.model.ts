export type MediaType = 'movie' | 'series';
export type MediaStatus = 'to_watch' | 'watching' | 'watched';

export interface Media {
  id: number;
  title: string;
  type: MediaType;
  genre: string | null;
  year: number | null;
  synopsis: string | null;
  status: MediaStatus | null;
}

export type MediaInput = Omit<Media, 'id' | 'status'>;