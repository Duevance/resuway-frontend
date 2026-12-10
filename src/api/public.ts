import { request } from "./client"; import { endpoints as E } from "./endpoints"; import type { ContactRequest } from "../types";
export const publicApi = { contact: (b: ContactRequest) => request<void>("POST", E.contact, { body: b }) };
