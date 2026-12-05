export interface GalleryItem {
  id: number;
  src: string;
  alt: string;
  title: string;
  category: 'houseboats' | 'interiors' | 'backwaters' | 'activities' | 'dining';
  categoryLabel: string;
}

export const galleryItems: GalleryItem[] = [];
