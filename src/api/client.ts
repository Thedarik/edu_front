import type { TestInput, TestItem, Topic, TopicInput } from "../types";

const API_BASE = import.meta.env.VITE_API_URL ?? "/api";
const TOKEN_KEY = "edu_admin_token";
const USERNAME_KEY = "edu_admin_username";

export interface LoginResponse {
  access_token: string;
  token_type: string;
  username: string;
}

export interface AdminInfo {
  id: number;
  username: string;
}

export interface ChangePasswordInput {
  current_password: string;
  new_password: string;
}

function getAuthHeaders(token?: string | null): Record<string, string> {
  const authToken = token ?? localStorage.getItem(TOKEN_KEY);
  if (!authToken) return {};
  return { Authorization: `Bearer ${authToken}` };
}

async function request<T>(path: string, options?: RequestInit, token?: string | null): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(token),
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (response.status === 401 && !path.includes("/admin/auth/login")) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    if (!window.location.pathname.startsWith("/login")) {
      window.location.href = "/login";
    }
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string | { msg: string }[] };
      if (typeof data.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data.detail) && data.detail[0]?.msg) {
        message = data.detail[0].msg;
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  login: (username: string, password: string) =>
    request<LoginResponse>("/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  getMe: (token?: string) => request<AdminInfo>("/admin/auth/me", undefined, token),

  changePassword: (token: string, payload: ChangePasswordInput) =>
    request<{ message: string }>(
      "/admin/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token,
    ),

  getTopics: () => request<Topic[]>("/topics"),

  getTopic: (id: number) => request<Topic>(`/topics/${id}`),

  createTopic: (payload: TopicInput) =>
    request<Topic>("/topics", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateTopic: (id: number, payload: Partial<TopicInput>) =>
    request<Topic>(`/topics/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteTopic: (id: number) =>
    request<void>(`/topics/${id}`, { method: "DELETE" }),

  getTopicTestsAdmin: (topicId: number) =>
    request<TestItem[]>(`/admin/topics/${topicId}/tests`),

  createTest: (topicId: number, payload: TestInput) =>
    request<TestItem>(`/admin/topics/${topicId}/tests`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateTest: (testId: number, payload: Partial<TestInput>) =>
    request<TestItem>(`/admin/tests/${testId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteTest: (testId: number) =>
    request<void>(`/admin/tests/${testId}`, { method: "DELETE" }),
};
