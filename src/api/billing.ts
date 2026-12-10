import { request } from "./client"; import { endpoints as E } from "./endpoints";
import type { CheckoutRequest, Invoice, RedirectResponse, Subscription } from "../types";
export const billingApi = {
  subscription: (signal?: AbortSignal) => request<Subscription>("GET", E.subscription, { signal }),
  invoices: (signal?: AbortSignal) => request<Invoice[]>("GET", E.invoices, { signal }),
  /** Returns a payment-provider-hosted checkout URL. Card details never touch this frontend. */
  checkout: (b: CheckoutRequest) => request<RedirectResponse>("POST", E.checkout, { body: b }),
  portal: () => request<RedirectResponse>("POST", E.billingPortal),
  cancel: () => request<Subscription>("POST", E.cancelSubscription),
  resume: () => request<Subscription>("POST", E.resumeSubscription),
};
