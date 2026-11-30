import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch(params = {}) {
  const { q = '', category = '', status = '', page = 1, limit = 15 } = params;

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  function reload() {
    setReloadKey((prev) => prev + 1);
  }

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      const cleanParams = {
        page,
        limit,
      };

      const trimmedQ = String(q ?? '').trim();
      if (trimmedQ !== '') {
        cleanParams.q = trimmedQ;
      }
      if (category) {
        cleanParams.category = category;
      }
      if (status) {
        cleanParams.status = status;
      }

      try {
        const res = await api.get('/products', {
          params: cleanParams,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        const items = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
            ? res.data
            : [];
        const totalCount =
          typeof res.data?.total === 'number' ? res.data.total : items.length;

        setData(items);
        setTotal(totalCount);
      } catch (err) {
        if (
          controller.signal.aborted ||
          err?.name === 'CanceledError' ||
          err?.name === 'AbortError' ||
          err?.code === 'ERR_CANCELED'
        ) {
          return;
        }
        setError(
          err.response?.data?.message || err.message || 'Đã có lỗi xảy ra',
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey]);

  return { data, total, loading, error, reload };
}
