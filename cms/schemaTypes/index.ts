import homePage from './homePage';
import about from './about';
import services from './services';
import products from './products';
import gallery from './gallery';
import banners from './banners';
import contact from './contact';
import websiteSettings from './websiteSettings';
import testimonials from './testimonials';
import faq from './faq';

import cruisePackage from './objects/cruisePackage';
import routeStop from './objects/routeStop';
import foodCourse from './objects/foodCourse';
import houseboatFaq from './objects/houseboatFaq';
import videoItem from './objects/videoItem';
import optionalActivityItem from './objects/optionalActivityItem';
import facilityItem from './objects/facilityItem';

export const schemaTypes = [
  // Documents
  websiteSettings,
  homePage,
  products,
  services,
  gallery,
  testimonials,
  faq,
  about,
  banners,
  contact,
  // Reusable Object Types
  cruisePackage,
  routeStop,
  foodCourse,
  facilityItem,
  houseboatFaq,
  videoItem,
  optionalActivityItem,
];
