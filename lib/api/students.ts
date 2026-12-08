const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface BackendStudent {
  id: string;
  student_code: string;
  full_name: string;
  initials: string;
  program: string;
  enrollment_status: string;
  attendance_pct: number | null;
  academic_pct: number | null;
  engagement_level: 'High' | 'Medium' | 'Low' | null;
  status: 'Critical' | 'Needs attention' | 'On track' | 'Improving';
  focus_area: string | null;
  avatar_color: string | null;
  assigned_coach_id: string | null;
  last_interaction_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateStudentPayload {
  student_code: string;
  full_name: string;
  program: string;
  initials?: string;
  enrollment_status?: string;
  attendance_pct?: number | null;
  academic_pct?: number | null;
  engagement_level?: 'High' | 'Medium' | 'Low' | null;
  status?: 'Critical' | 'Needs attention' | 'On track' | 'Improving';
  focus_area?: string | null;
  avatar_color?: string | null;
}

export interface UpdateStudentPayload {
  student_code?: string;
  full_name?: string;
  initials?: string;
  program?: string;
  enrollment_status?: string;
  attendance_pct?: number | null;
  academic_pct?: number | null;
  engagement_level?: 'High' | 'Medium' | 'Low' | null;
  status?: 'Critical' | 'Needs attention' | 'On track' | 'Improving';
  focus_area?: string | null;
  avatar_color?: string | null;
  last_interaction_at?: string | null;
}

interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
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

export async function getStudents(params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<BackendStudent[]> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set('page', String(params.page));
  if (params?.limit) searchParams.set('limit', String(params.limit));
  if (params?.search) searchParams.set('search', params.search);

  const query = searchParams.toString();
  return request<BackendStudent[]>(`/students${query ? `?${query}` : ''}`);
}

export async function getStudentById(id: string): Promise<BackendStudent> {
  return request<BackendStudent>(`/students/${id}`);
}

export async function createStudent(
  payload: CreateStudentPayload
): Promise<BackendStudent> {
  return request<BackendStudent>('/students', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateStudent(
  id: string,
  payload: UpdateStudentPayload
): Promise<BackendStudent> {
  return request<BackendStudent>(`/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
