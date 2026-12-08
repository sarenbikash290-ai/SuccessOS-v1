const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface BackendAcademicRecord {
  id: string;
  student_id: string;
  import_batch_id: string | null;
  course_name: string;
  record_type: string;
  score_pct: number;
  modules_completed: number | null;
  modules_total: number | null;
  source_name: string | null;
  recorded_at: string;
  verification_status: 'verified' | 'unverified';
  created_at: string;
}

export interface CreateAcademicPayload {
  student_id: string;
  course_name: string;
  record_type: string;
  score_pct: number;
  source_name?: string;
  recorded_at?: string;
  verification_status?: 'verified' | 'unverified';
}

export interface UpdateAcademicPayload {
  course_name?: string;
  record_type?: string;
  score_pct?: number;
  source_name?: string | null;
  verification_status?: 'verified' | 'unverified';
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

export async function getAcademicRecords(params?: {
  student_id?: string;
  record_type?: string;
  limit?: number;
}): Promise<BackendAcademicRecord[]> {
  const sp = new URLSearchParams();
  if (params?.student_id) sp.set('student_id', params.student_id);
  if (params?.record_type) sp.set('record_type', params.record_type);
  if (params?.limit) sp.set('limit', String(params.limit));
  const q = sp.toString();
  return request<BackendAcademicRecord[]>(`/academics${q ? `?${q}` : ''}`);
}

export async function createAcademicRecord(
  payload: CreateAcademicPayload
): Promise<BackendAcademicRecord> {
  return request<BackendAcademicRecord>('/academics', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAcademicRecord(
  id: string,
  payload: UpdateAcademicPayload
): Promise<BackendAcademicRecord> {
  return request<BackendAcademicRecord>(`/academics/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
