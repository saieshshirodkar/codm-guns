import { ARSENAL } from './data.js';
import { buildGallery } from './gallery.js';

buildGallery({
  stage: document.getElementById('stage'),
  arsenal: ARSENAL,
});
