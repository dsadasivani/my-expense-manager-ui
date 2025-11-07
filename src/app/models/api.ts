export interface PagedResponse<T> {
  data: T[];
  total: number;
}

export interface ApiError {
  timestamp: string; // ISO string
  path: string; // request path
  code: string; // e.g. VALIDATION_ERROR, NOT_FOUND
  message: string; // human-friendly
  details?: string[]; // optional field-level issues
}
