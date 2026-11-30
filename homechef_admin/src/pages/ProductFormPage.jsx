import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient';
import { categoryNames } from '../data/sample';

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

const DEFAULT_CATEGORIES = Object.entries(categoryNames).map(([id, name]) => ({ id, name }));

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;

    api.get('/categories')
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {});

    if (!id) {
      setForm(INITIAL_FORM);
      setErrors({});
      setNotFound(false);
      return () => { active = false; };
    }

    setNotFound(false);
    api.get(`/products/${id}`)
      .then((res) => {
        if (!active || !res.data) return;
        const p = res.data;
        setForm({
          name: p.name ?? '',
          sku: p.sku ?? '',
          category: p.category ?? '',
          price: p.price ?? '',
          stock: p.stock ?? '',
          status: p.status ?? 'active',
        });
      })
      .catch((err) => {
        if (active && err.response?.status === 404) {
          setNotFound(true);
        }
      });

    return () => { active = false; };
  }, [id]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  }

  function validate() {
    const e = {};
    const name = String(form.name ?? '').trim();
    if (name.length < 3 || name.length > 100) {
      e.name = 'Tên phải từ 3 đến 100 ký tự';
    }

    const sku = String(form.sku ?? '');
    if (!/^[A-Z]{3}\d{5}$/.test(sku)) {
      e.sku = 'SKU phải đúng dạng ABC12345';
    }

    if (!form.category) {
      e.category = 'Vui lòng chọn danh mục';
    }

    const priceStr = String(form.price ?? '').trim();
    const priceNum = Number(priceStr);
    if (priceStr === '' || !Number.isFinite(priceNum) || priceNum <= 0) {
      e.price = 'Giá phải lớn hơn 0';
    }

    const stockStr = String(form.stock ?? '').trim();
    const stockNum = Number(stockStr);
    if (stockStr === '' || !Number.isInteger(stockNum) || stockNum < 0) {
      e.stock = 'Tồn kho là số nguyên >= 0';
    }

    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setSaving(true);
    const payload = {
      name: String(form.name).trim(),
      sku: String(form.sku),
      category: form.category,
      price: Number(String(form.price).trim()),
      stock: Number(String(form.stock).trim()),
      status: form.status || 'active',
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
        setErrors((prev) => ({
          ...prev,
          sku: err.response.data?.message || 'SKU đã tồn tại',
        }));
      }
    } finally {
      setSaving(false);
    }
  }

  if (notFound) return <p>Không tìm thấy sản phẩm</p>;

  return (
    <form data-testid="product-form" onSubmit={handleSubmit} noValidate>
      <h1>{id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>

      <label htmlFor="name">Tên</label>
      <input id="name" name="name" value={form.name} onChange={handleChange} />
      {errors.name && <p data-testid="field-error-name" className="err">{errors.name}</p>}

      <label htmlFor="sku">SKU</label>
      <input id="sku" name="sku" value={form.sku} onChange={handleChange} placeholder="VD: NOC00001" />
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
