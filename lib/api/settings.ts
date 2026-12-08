const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface BackendCoachSettings {
  id: string;
  coach_id: string;
  attendance_alert_threshold: number;
  academic_alert_threshold: number;
  notifications: Record<string, unknown>;
  monitoring_preferences: Record<string, unknown>;
  import_preferences: Record<string, unknown>;
  updated_at: string;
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

export async function getCoachSettings(): Promise<BackendCoachSettings | null> {
  return request<BackendCoachSettings | null>('/settings');
}

export async function updateCoachSettings(payload: {
  attendance_alert_threshold?: number;
  academic_alert_threshold?: number;
  notifications?: Record<string, unknown>;
  monitoring_preferences?: Record<string, unknown>;
}): Promise<BackendCoachSettings> {
  return request<BackendCoachSettings>('/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
