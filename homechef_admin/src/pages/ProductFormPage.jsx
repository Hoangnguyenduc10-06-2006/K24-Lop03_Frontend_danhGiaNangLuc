import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient';

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', sku: '', category: '', price: '', stock: '', status: 'active' });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data || [])).catch(() => {});
    if (!id) return;
    api.get(`/products/${id}`)
      .then((res) => setForm(res.data))
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true);
      });
  }, [id]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  }

  function validate() {
    const e = {};
    const name = form.name.trim();
    if (name.length < 3 || name.length > 100) e.name = 'Tên phải từ 3 đến 100 ký tự';
    if (!/^[A-Z]{3}\d{5}$/.test(form.sku.trim())) e.sku = 'SKU phải đúng dạng ABC12345';
    if (!form.category) e.category = 'Vui lòng chọn danh mục';
    if (form.price === '' || Number(form.price) <= 0) e.price = 'Giá phải lớn hơn 0';
    const stock = Number(form.stock);
    if (form.stock === '' || !Number.isInteger(stock) || stock < 0) e.stock = 'Tồn kho là số nguyên >= 0';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSaving(true);
    const payload = {
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      if (id) {
        await api.put(`/products/${id}`, payload);
        navigate('/products', { state: { toast: 'Đã cập nhật sản phẩm' } });
      } else {
        await api.post('/products', payload);
        navigate('/products', { state: { toast: 'Đã thêm sản phẩm' } });
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setErrors({ ...errors, sku: err.response.data?.message || 'SKU đã tồn tại' });
      }
    } finally {
      setSaving(false);
    }
  }

  if (notFound) return <p>Không tìm thấy sản phẩm</p>;

  return (
    <form data-testid="product-form" onSubmit={handleSubmit}>
      <h1>{id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>

      <label htmlFor="name">Tên</label>
      <input id="name" name="name" value={form.name} onChange={handleChange} />
      {errors.name && <p data-testid="field-error-name" className="err">{errors.name}</p>}

      <label htmlFor="sku">SKU</label>
      <input id="sku" name="sku" value={form.sku} onChange={handleChange} placeholder="VD: NOI12345" />
      {errors.sku && <p data-testid="field-error-sku" className="err">{errors.sku}</p>}

      <label htmlFor="category">Danh mục</label>
      <select id="category" name="category" value={form.category} onChange={handleChange}>
        <option value="">-- Chọn danh mục --</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      {errors.category && <p data-testid="field-error-category" className="err">{errors.category}</p>}

      <label htmlFor="price">Giá</label>
      <input id="price" name="price" type="number" value={form.price} onChange={handleChange} />
      {errors.price && <p data-testid="field-error-price" className="err">{errors.price}</p>}

      <label htmlFor="stock">Tồn kho</label>
      <input id="stock" name="stock" type="number" value={form.stock} onChange={handleChange} />
      {errors.stock && <p data-testid="field-error-stock" className="err">{errors.stock}</p>}

      <label htmlFor="status">Trạng thái</label>
      <select id="status" name="status" value={form.status} onChange={handleChange}>
        <option value="active">Đang bày bán</option>
        <option value="inactive">Tạm ngưng bán</option>
      </select>

      <div className="form-actions">
        <button type="button" onClick={() => navigate('/products')}>Huỷ</button>
        <button type="submit" data-testid="submit-button" disabled={saving}>
          {saving ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </form>
  );
}
