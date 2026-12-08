const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface AgentResponseData {
  answer: string;
  model: string;
  tools_used: string[];
}

interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });
  const json = (await response.json().catch(() => ({}))) as ApiResponse<T>;
  if (!response.ok || json.status === 'error') {
    throw new Error(json.message || `AI request failed with status ${response.status}`);
  }
  return json.data as T;
}

export async function askSuccessOSAI(
  question: string,
  studentUuid?: string
): Promise<AgentResponseData> {
  return request<AgentResponseData>('/ai/ask', {
    method: 'POST',
    body: JSON.stringify({ question, student_uuid: studentUuid }),
  });
}

export async function getStudentRiskAnalysis(
  studentUuid: string
): Promise<AgentResponseData> {
  return request<AgentResponseData>('/ai/student-risk', {
    method: 'POST',
    body: JSON.stringify({ student_uuid: studentUuid }),
  });
}

export async function getDailyCoachBriefing(): Promise<AgentResponseData> {
  return request<AgentResponseData>('/ai/daily-briefing', {
    method: 'POST',
  });
}

export async function runDailyAIAnalysis(): Promise<AgentResponseData> {
  return request<AgentResponseData>('/ai/daily-analysis', {
    method: 'POST',
  });
}

export async function generateFollowUpPlan(
  studentUuid: string,
  focusTopic?: string
): Promise<AgentResponseData> {
  return request<AgentResponseData>('/ai/follow-up-plan', {
    method: 'POST',
    body: JSON.stringify({ student_uuid: studentUuid, focus_topic: focusTopic }),
  });
}
