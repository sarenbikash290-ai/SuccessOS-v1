const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface BackendAttendanceObservation {
  id: string;
  student_id: string;
  import_batch_id: string | null;
  source_page: string;
  data_origin: string;
  attendance_pct: number;
  captured_at: string;
  verification_status: 'verified' | 'unverified';
  verified_by: string | null;
  verified_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface CreateAttendancePayload {
  student_id: string;
  source_page: string;
  attendance_pct: number;
  captured_at?: string;
  data_origin?: string;
  verification_status?: 'verified' | 'unverified';
  notes?: string;
}

export interface UpdateAttendancePayload {
  source_page?: string;
  attendance_pct?: number;
  verification_status?: 'verified' | 'unverified';
  notes?: string | null;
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

export async function getAttendanceObservations(params?: {
  student_id?: string;
  verification_status?: string;
  limit?: number;
}): Promise<BackendAttendanceObservation[]> {
  const sp = new URLSearchParams();
  if (params?.student_id) sp.set('student_id', params.student_id);
  if (params?.verification_status) sp.set('verification_status', params.verification_status);
  if (params?.limit) sp.set('limit', String(params.limit));
  const q = sp.toString();
  return request<BackendAttendanceObservation[]>(`/attendance${q ? `?${q}` : ''}`);
}

export async function createAttendanceObservation(
  payload: CreateAttendancePayload
): Promise<BackendAttendanceObservation> {
  return request<BackendAttendanceObservation>('/attendance', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAttendanceObservation(
  id: string,
  payload: UpdateAttendancePayload
): Promise<BackendAttendanceObservation> {
  return request<BackendAttendanceObservation>(`/attendance/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
