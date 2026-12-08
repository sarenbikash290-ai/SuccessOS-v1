const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface BackendActivityLog {
  id: string;
  actor_type: string;
  actor_id: string | null;
  actor_label: string;
  action: string;
  student_id: string | null;
  source: string | null;
  result_status: string | null;
  details: Record<string, unknown>;
  created_at: string;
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
    throw new Error(json.message || `Request failed with status ${response.status}`);
  }
  return json.data as T;
}

export async function getActivityLogs(limit = 50): Promise<BackendActivityLog[]> {
  return request<BackendActivityLog[]>(`/activity?limit=${limit}`);
}

export async function createActivityLog(payload: {
  action: string;
  source?: string;
  actor_label?: string;
  student_id?: string;
  result_status?: string;
}): Promise<BackendActivityLog> {
  return request<BackendActivityLog>('/activity', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
