import * as packagesService from "./packagesService";
import * as imageService from "./imageService";
import * as mayoristasService from "./mayoristasService";
import * as queueService from "./queueService";
import * as trashService from "./trashService";
import authService from "./authService";

export * from "./packagesService";

const api = {
  packages: { ...packagesService },
  images: { ...imageService },
  mayoristas: { ...mayoristasService },
  queue: { ...queueService },
  trash: { ...trashService },
  users: authService,
};

export default api;
