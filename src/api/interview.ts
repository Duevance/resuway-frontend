import { request } from "./client"; import { endpoints as E } from "./endpoints";
import type { GeneratePrepRequest, InterviewPrep, MockFeedback, MockSession, PrepQuestion, StartMockRequest } from "../types";
export const interviewApi = {
  listPreps: (signal?: AbortSignal) => request<InterviewPrep[]>("GET", E.interviewPreps, { signal }),
  getPrep: (id: string, signal?: AbortSignal) => request<InterviewPrep>("GET", E.interviewPrep(id), { signal }),
  generatePrep: (b: GeneratePrepRequest, signal?: AbortSignal) => request<InterviewPrep>("POST", E.interviewPrepGenerate, { body: b, signal }),
  updatePrep: (id: string, b: { questions: PrepQuestion[] }) => request<InterviewPrep>("PATCH", E.interviewPrep(id), { body: b }),
  removePrep: (id: string) => request<void>("DELETE", E.interviewPrep(id)),
  listSessions: (signal?: AbortSignal) => request<MockSession[]>("GET", E.mockSessions, { signal }),
  getSession: (id: string, signal?: AbortSignal) => request<MockSession>("GET", E.mockSession(id), { signal }),
  startSession: (b: StartMockRequest) => request<MockSession>("POST", E.mockSessions, { body: b }),
  answer: (id: string, b: { questionId: string; answer: string; seconds: number }) => request<{ session: MockSession; feedback: MockFeedback }>("POST", E.mockAnswer(id), { body: b }),
  skip: (id: string, questionId: string) => request<MockSession>("POST", E.mockSkip(id), { body: { questionId } }),
  complete: (id: string) => request<MockSession>("POST", E.mockComplete(id)),
  removeSession: (id: string) => request<void>("DELETE", E.mockSession(id)),
};
