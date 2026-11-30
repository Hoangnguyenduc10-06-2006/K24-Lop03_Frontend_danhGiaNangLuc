import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import api from './api/axiosClient';
import ProductTable from './components/ProductTable';
import ProductFormPage from './pages/ProductFormPage';

function ProductsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(location.state?.toast || '');

  async function loadProducts() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/products', { params: { page: 1, limit: 15 } });
      setProducts(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Lỗi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadProducts(); }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(id);
  }, [toast]);

  async function handleConfirmDelete() {
    if (!deleting) return;
    try {
      await api.delete(`/products/${deleting.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== deleting.id));
      setDeleting(null);
      setToast('Đã xoá sản phẩm');
    } catch (err) {
      setDeleting(null);
      setError(err.response?.data?.message || 'Xoá thất bại');
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button type="button" data-testid="add-button" className="add-button" onClick={() => navigate('/products/new')}>
          Thêm sản phẩm
        </button>
      </div>

      {toast && <div data-testid="toast" className="toast">{toast}</div>}
      {loading && <div data-testid="loading">Đang tải...</div>}

      {!loading && error && (
        <div data-testid="error-message">
          <p>{error}</p>
          <button type="button" data-testid="retry-button" onClick={loadProducts}>Thử lại</button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div data-testid="empty-state">Không có sản phẩm nào.</div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          onEdit={(p) => navigate(`/products/${p.id}/edit`)}
          onDelete={(p) => setDeleting(p)}
        />
      )}

      {deleting && (
        <div className="modal-backdrop">
          <div data-testid="confirm-dialog" className="confirm-dialog">
            <p>Bạn có chắc muốn xoá <strong>{deleting.name}</strong>?</p>
            <button type="button" data-testid="confirm-no" onClick={() => setDeleting(null)}>Huỷ</button>
            <button type="button" data-testid="confirm-yes" onClick={handleConfirmDelete}>Đồng ý</button>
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
