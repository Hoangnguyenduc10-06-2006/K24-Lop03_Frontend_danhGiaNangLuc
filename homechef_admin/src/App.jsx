import { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import api from './api/axiosClient';
import ProductTable from './components/ProductTable';
import { categoryNames } from './data/sample';
import useDebounce from './hooks/useDebounce';
import useProductSearch from './hooks/useProductSearch';
import ProductFormPage from './pages/ProductFormPage';

const LIMIT = 15;
const DEFAULT_CATEGORIES = Object.entries(categoryNames).map(([id, name]) => ({
  id,
  name,
}));

function parsePageParam(raw) {
  if (raw === null || raw === undefined || String(raw).trim() === '') return 1;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) return 1;
  return parsed;
}

function buildSearchParams({ q, category, status, page }) {
  const params = {};
  const trimmedQ = String(q ?? '').trim();
  if (trimmedQ) params.q = trimmedQ;
  if (category) params.category = category;
  if (status) params.status = status;
  if (page && Number(page) >= 1) params.page = String(page);
  return params;
}

function ProductsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQ = searchParams.get('q') || '';
  const urlCategory = searchParams.get('category') || '';
  const urlStatus = searchParams.get('status') || '';
  const rawPage = searchParams.get('page');
  const page = parsePageParam(rawPage);

  const [searchInput, setSearchInput] = useState(urlQ);
  const debouncedSearch = useDebounce(searchInput, 450);

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [deleting, setDeleting] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [toast, setToast] = useState(location.state?.toast || '');

  const {
    data: products,
    total,
    loading,
    error: fetchError,
    reload,
  } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page,
    limit: LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  // Fetch danh sách danh mục từ API
  useEffect(() => {
    let active = true;
    api
      .get('/categories')
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Đồng bộ URL -> ô input khi điều hướng Back/Forward hoặc mở thẳng link
  useEffect(() => {
    setSearchInput((prev) => (prev.trim() === urlQ.trim() ? prev : urlQ));
  }, [urlQ]);

  // Chuẩn hoá page trên URL nếu người dùng nhập page âm hoặc không hợp lệ (VD: page=-3, page=abc)
  useEffect(() => {
    if (rawPage !== null && String(page) !== rawPage.trim()) {
      setSearchParams(
        buildSearchParams({
          q: urlQ,
          category: urlCategory,
          status: urlStatus,
          page: 1,
        }),
        { replace: true },
      );
    }
  }, [rawPage, page, urlQ, urlCategory, urlStatus, setSearchParams]);

  // Đồng bộ giá trị tìm kiếm đã debounce -> URL (reset page về 1 khi từ khoá thay đổi)
  useEffect(() => {
    const trimmedDebounced = debouncedSearch.trim();
    const trimmedInput = searchInput.trim();
    const trimmedUrlQ = urlQ.trim();

    if (trimmedDebounced === trimmedInput && trimmedDebounced !== trimmedUrlQ) {
      setSearchParams(
        buildSearchParams({
          q: trimmedDebounced,
          category: urlCategory,
          status: urlStatus,
          page: 1,
        }),
      );
    }
  }, [debouncedSearch, searchInput, urlQ, urlCategory, urlStatus, setSearchParams]);

  // Xử lý trường hợp biên khi page vượt quá totalPages (ví dụ: page=999 hoặc sau khi xoá hết phần tử ở trang cuối)
  useEffect(() => {
    if (!loading && !fetchError && total > 0 && page > totalPages) {
      setSearchParams(
        buildSearchParams({
          q: urlQ,
          category: urlCategory,
          status: urlStatus,
          page: totalPages,
        }),
        { replace: true },
      );
    }
  }, [loading, fetchError, total, page, totalPages, urlQ, urlCategory, urlStatus, setSearchParams]);

  // Đồng bộ toast khi điều hướng từ trang Thêm/Sửa về
  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
    }
  }, [location.state]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(id);
  }, [toast]);

  function handleCategoryChange(e) {
    const nextCategory = e.target.value;
    setSearchParams(
      buildSearchParams({
        q: searchInput.trim(),
        category: nextCategory,
        status: urlStatus,
        page: 1,
      }),
    );
  }

  function handleStatusChange(e) {
    const nextStatus = e.target.value;
    setSearchParams(
      buildSearchParams({
        q: searchInput.trim(),
        category: urlCategory,
        status: nextStatus,
        page: 1,
      }),
    );
  }

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    setSearchParams(
      buildSearchParams({
        q: urlQ,
        category: urlCategory,
        status: urlStatus,
        page: nextPage,
      }),
    );
  }

  async function handleConfirmDelete() {
    if (!deleting || isDeleting) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${deleting.id}`);
      setDeleting(null);
      setToast('Đã xoá sản phẩm');
      reload();
    } catch (err) {
      setDeleting(null);
      setDeleteError(err.response?.data?.message || 'Xoá thất bại');
    } finally {
      setIsDeleting(false);
    }
  }

  const displayError = fetchError || deleteError;

  return (
    <>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          data-testid="search-input"
          className="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          data-testid="category-filter"
          className="filter-select"
          value={urlCategory}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          className="filter-select"
          value={urlStatus}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang bày bán</option>
          <option value="inactive">Tạm ngưng bán</option>
        </select>
      </div>

      {toast && (
        <div data-testid="toast" className="toast">
          {toast}
        </div>
      )}

      {loading && <div data-testid="loading">Đang tải...</div>}

      {!loading && displayError && (
        <div data-testid="error-message">
          <p>{displayError}</p>
          <button
            type="button"
            data-testid="retry-button"
            onClick={() => {
              setDeleteError('');
              reload();
            }}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !displayError && products.length === 0 && (
        <div data-testid="empty-state">Không có sản phẩm nào.</div>
      )}

      {!loading && !displayError && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            onEdit={(p) => navigate(`/products/${p.id}/edit`)}
            onDelete={(p) => setDeleting(p)}
          />

          <div data-testid="pagination" className="pagination">
            <button
              type="button"
              data-testid="page-prev"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
            >
              Trang trước
            </button>
            <span data-testid="page-current">{`${page} / ${totalPages}`}</span>
            <button
              type="button"
              data-testid="page-next"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
            >
              Trang sau
            </button>
          </div>
        </>
      )}

      {deleting && (
        <div className="modal-backdrop">
          <div data-testid="confirm-dialog" className="confirm-dialog">
            <p>
              Bạn có chắc muốn xoá <strong>{deleting.name}</strong>?
            </p>
            <div className="form-actions">
              <button
                type="button"
                data-testid="confirm-no"
                disabled={isDeleting}
                onClick={() => setDeleting(null)}
              >
                Huỷ
              </button>
              <button
                type="button"
                data-testid="confirm-yes"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
              >
                Đồng ý
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <div>
      <header className="app-header">HomeChef Admin</header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/new" element={<ProductFormPage />} />
          <Route path="/products/:id/edit" element={<ProductFormPage />} />
        </Routes>
      </main>
    </div>
  );
}
