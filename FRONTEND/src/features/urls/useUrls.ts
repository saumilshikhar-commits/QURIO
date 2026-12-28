import { useCallback, useEffect, useState } from "react";
import {
  createShortUrl,
  deleteShortUrl,
  getMyUrls,
  type CreateUrlPayload,
  type ShortUrl,
  type UrlPagination,
} from "./urlService";

export function useUrls() {
  const [urls, setUrls] = useState<ShortUrl[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [pagination, setPagination] = useState<UrlPagination>({
    totalUrls: 0,
    currentPage: 1,
    totalPages: 0,
    limit: 10,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUrls = useCallback(async (page = 1, search = "") => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyUrls(page, 10, search);

      setUrls(data.urls);
      setPagination(data.pagination);
    } catch (err) {
      console.error("Failed to fetch URLs:", err);
      setError("Unable to load your links. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUrls(1, "");
  }, [fetchUrls]);

  const createUrl = async (payload: CreateUrlPayload) => {
    return await createShortUrl(payload);
  };

  const deleteUrl = async (shortCode: string) => {
    await deleteShortUrl(shortCode);

    const nextPage =
      urls.length === 1 && pagination.currentPage > 1
        ? pagination.currentPage - 1
        : pagination.currentPage;

    await fetchUrls(nextPage, searchTerm);
  };

  const searchUrls = useCallback(async (search: string) => {
    setSearchTerm(search);
    await fetchUrls(1, search);
  }, [fetchUrls]);

  const changePage = useCallback(async (page: number) => {
    await fetchUrls(page, searchTerm);
  }, [fetchUrls, searchTerm]);

  const refreshUrls = useCallback(async () => {
    await fetchUrls(pagination.currentPage, searchTerm);
  }, [fetchUrls, pagination.currentPage, searchTerm]);

  return {
    urls,
    pagination,
    loading,
    error,
    createUrl,
    deleteUrl,
    searchUrls,
    changePage,
    refreshUrls,
  };
}