export interface ActivityVideoItem {
  _key?: string;
  title?: string;
  videoFile?: {
    asset?: {
      url?: string;
      mimeType?: string;
    };
  };
  videoUrl?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  posterImage?: any;
}

export interface Activity {
  id: number;
  slug: string;
  title: string;
  tag: string;
  duration: string;
  capacity: string;
  price: number;
  unit: string;
  image: string;
  gallery: string[];
  videos?: ActivityVideoItem[];
  desc: string;
  longDesc: string;
  chips: string[];
  inclusions: string[];
  highlights: string[];
  safety: string[];
}

export const activities: Activity[] = [];
