const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface BackendIntervention {
  id: string;
  student_id: string;
  recommendation_id: string | null;
  assigned_coach_id: string | null;
  intervention_type: string;
  reason: string;
  evidence_summary: string | null;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending approval' | 'Approved' | 'In progress' | 'Completed';
  due_date: string | null;
  approved_by: string | null;
  approved_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateInterventionPayload {
  student_id: string;
  intervention_type: string;
  reason: string;
  priority?: 'High' | 'Medium' | 'Low';
  due_date?: string | null;
  evidence_summary?: string | null;
}

export interface UpdateInterventionPayload {
  status?: 'Pending approval' | 'Approved' | 'In progress' | 'Completed';
  priority?: 'High' | 'Medium' | 'Low';
  due_date?: string | null;
  evidence_summary?: string | null;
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

export async function getInterventions(): Promise<BackendIntervention[]> {
  return request<BackendIntervention[]>('/interventions');
}

export async function createIntervention(
  payload: CreateInterventionPayload
): Promise<BackendIntervention> {
  return request<BackendIntervention>('/interventions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateIntervention(
  id: string,
  payload: UpdateInterventionPayload
): Promise<BackendIntervention> {
  return request<BackendIntervention>(`/interventions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
