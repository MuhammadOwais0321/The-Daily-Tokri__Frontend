/** Paginated API response metadata matching backend `PaginationHelper.buildMeta`. */
export interface IPaginationMeta {
  total: number;
  currentPage: number;
  limit: number;
  pages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/** Standard paginated API collection envelope (`data` + `meta`). */
export interface IPaginatedResponse<T> {
  data: T[];
  meta: IPaginationMeta;
}
