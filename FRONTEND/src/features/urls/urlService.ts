
import api from "../../services/api";

// URL data returned by the backend
export interface ShortUrl {
  _id: string;
  originalUrl: string;
  shortCode: string;
  clicks: number;
  createdAt: string;
  expiresAt?: string | null;
}

// Pagination information
export interface UrlPagination {
  totalUrls: number;
  currentPage: number;
  totalPages: number;
  limit: number;
}

// Dashboard statistics
export interface DashboardStats {
  totalUrls: number;
  totalClicks: number;
  topUrls: ShortUrl[];
  recentUrls: ShortUrl[];
}

// Click analytics
export interface ClickAnalytics {
  shortCode: string;
  totalClicks: number;
  dateRange: {
    from: string;
    to: string;
  };
  dailyClicks: {
    _id: string;
    clicks: number;
  }[];
}

// Create URL request
export interface CreateUrlPayload {
  url: string;
  customCode?: string;
  expiresAt?: string;
}

// Fetch URLs response
export interface MyUrlsResponse {
  urls: ShortUrl[];
  pagination: UrlPagination;
}

// Create a short URL
export const createShortUrl = async (payload: CreateUrlPayload) => {
  const response = await api.post("/urls/create", payload);
  return response.data.data;
};

// Get all URLs with pagination and search
export const getMyUrls = async (
  page = 1,
  limit = 10,
  search = ""
): Promise<MyUrlsResponse> => {
  const response = await api.get("/urls/my-urls", {
    params: { page, limit, search },
  });

  return response.data.data;
};

// Get dashboard statistics
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get("/urls/dashboard");
  return response.data.data;
};

// Delete a short URL
export const deleteShortUrl = async (shortCode: string) => {
  const response = await api.delete(
    `/urls/urls/${encodeURIComponent(shortCode)}`
  );

  return response.data;
};

// Get individual URL analytics
export const getUrlAnalytics = async (shortCode: string) => {
  const response = await api.get(
    `/urls/urls/${encodeURIComponent(shortCode)}`
  );

  return response.data.data;
};

// Get click analytics
export const getClickAnalytics = async (
  shortCode: string,
  from?: string,
  to?: string
): Promise<ClickAnalytics> => {
  const response = await api.get(
    `/urls/urls/${encodeURIComponent(shortCode)}/clicks`,
    { params: { from, to } }
  );

  return response.data.data;
};
