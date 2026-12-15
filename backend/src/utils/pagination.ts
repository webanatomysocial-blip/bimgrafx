export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function makePagination(page: number, limit: number, total: number): Pagination {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export function offsetFor(page: number, limit: number): number {
  return (page - 1) * limit;
}
