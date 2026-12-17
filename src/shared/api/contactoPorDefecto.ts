export type Contacto = {
  telefono: string;
  email: string;
  whatsapp: string;
  direccion: string;
  horario: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
};

/** Lo que se muestra si la API no responde en absoluto. */
export const CONTACTO_POR_DEFECTO: Contacto = {
  telefono: "+52 618 453 7278",
  email: "viadca@zafirotours.mx",
  whatsapp: "5216181098565",
  direccion: "Mascareñas #803, Durango Dgo, México. 34000, Durango, Mexico",
  horario: "L-V 9:00-18:00",
  facebook: "https://www.facebook.com/viajes.viadca/",
  instagram: "https://www.instagram.com/viajesviadca",
  tiktok: "https://www.tiktok.com/@viajes.viadca.age",
  youtube: "",
};
