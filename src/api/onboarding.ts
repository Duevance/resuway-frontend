import { request } from "./client"; import { endpoints as E } from "./endpoints"; import type { OnboardingAnswers, OnboardingState, User } from "../types";
export const onboardingApi = {
  get: (signal?: AbortSignal) => request<OnboardingState>("GET", E.onboarding, { signal }),
  save: (step: number, answers: Partial<OnboardingAnswers>) => request<OnboardingState>("PUT", E.onboarding, { body: { step, answers } }),
  /** Backend applies the answers to the career profile (target role, location, skills) and marks onboarding complete. */
  complete: (answers: OnboardingAnswers) => request<User>("POST", E.onboardingComplete, { body: { answers } }),
};
