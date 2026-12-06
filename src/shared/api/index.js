import * as packagesService from "./packagesService";
import * as imageService from "./imageService";
import * as mayoristasService from "./mayoristasService";
import * as queueService from "./queueService";
import * as trashService from "./trashService";
import * as weatherService from "./weatherService";
import * as pexelsService from "./pexelsService";
import * as testimonialsService from "./testimonialsService";
import authService from "./authService";

export * from "./packagesService";

const api = {
  packages: { ...packagesService },
  images: { ...imageService },
  mayoristas: { ...mayoristasService },
  queue: { ...queueService },
  trash: { ...trashService },
  weather: { ...weatherService },
  pexels: { ...pexelsService },
  testimonials: { ...testimonialsService },
  users: authService,
};

export default api;
