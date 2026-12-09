import api from "./axiosConfig";
import { aTexto } from "@/shared/utils/aTexto";
import { esRegistro } from "@/shared/utils/esRegistro";

const CONTACT_FIELDS = [
  "telefono",
  "email",
  "whatsapp",
  "direccion",
  "horario",
  "facebook",
  "instagram",
  "tiktok",
  "youtube",
] as const;

export type ContactFieldKey = (typeof CONTACT_FIELDS)[number];
export type ContactoNullable = Record<ContactFieldKey, string | null>;

let contactoCache: ContactoNullable | null = null;
let contactoInFlight: Promise<ContactoNullable> | null = null;

const normalize = (data: Record<string, unknown> = {}): ContactoNullable => {
  const result = {} as ContactoNullable;
  CONTACT_FIELDS.forEach((k) => {
    const val = Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null;
    result[k] = typeof val === "string" ? val : null;
  });
  return result;
};

const pickAllowed = (
  data: Record<string, unknown> = {},
): Partial<Record<ContactFieldKey, unknown>> => {
  const result: Partial<Record<ContactFieldKey, unknown>> = {};
  CONTACT_FIELDS.forEach((k) => {
    if (Object.prototype.hasOwnProperty.call(data, k)) {
      result[k] = data[k];
    }
  });
  return result;
};

const toNullIfEmpty = (v: unknown): string | null => {
  if (v === undefined || v === null) return null;
  if (typeof v === "string") {
    const t = v.trim();
    return t === "" ? null : t;
  }
  return aTexto(v) || null;
};

const contactService = {
  async getContacto(force = false): Promise<ContactoNullable> {
    if (contactoCache && !force) {
      return contactoCache;
    }

    if (contactoInFlight && !force) {
      return contactoInFlight;
    }

    contactoInFlight = api
      .get<unknown>("/contacto", { params: { _ts: Date.now() } })
      .then((res) => normalize(esRegistro(res.data) ? res.data : {}))
      .then((data) => {
        contactoCache = data;
        return data;
      })
      .finally(() => {
        contactoInFlight = null;
      });

    return contactoInFlight;
  },

  async createOrReplaceContacto(
    contacto: Record<string, unknown>,
  ): Promise<ContactoNullable> {
    const payload = CONTACT_FIELDS.reduce<Record<string, string | null>>(
      (acc, k) => {
        acc[k] = toNullIfEmpty(contacto?.[k]);
        return acc;
      },
      {},
    );
    const res = await api.post<unknown>("/contacto", payload);
    contactoCache = normalize(esRegistro(res.data) ? res.data : {});
    return contactoCache;
  },

  async updateContacto(
    partialContacto: Record<string, unknown>,
  ): Promise<ContactoNullable> {
    const provided = pickAllowed(partialContacto);
    const payload = Object.fromEntries(
      Object.entries(provided).map(([k, v]) => [k, toNullIfEmpty(v)]),
    );
    const res = await api.patch<unknown>("/contacto", payload);
    contactoCache = normalize(esRegistro(res.data) ? res.data : {});
    return contactoCache;
  },

  async clearContacto(): Promise<ContactoNullable> {
    const res = await api.delete<unknown>("/contacto");
    contactoCache = normalize(esRegistro(res.data) ? res.data : {});
    return contactoCache;
  },

  async hardDeleteContacto(): Promise<unknown> {
    const res = await api.delete<unknown>("/contacto", {
      params: { hard: true },
    });
    contactoCache = null;
    return res.data;
  },
};

export default contactService;
