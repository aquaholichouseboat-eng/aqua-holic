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
  desc: string;
  longDesc: string;
  chips: string[];
  inclusions: string[];
  highlights: string[];
  safety: string[];
}

export const activities: Activity[] = [];
