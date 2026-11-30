import { useNavigate } from 'react-router-dom';
import { categoryNames } from '../data/sample';

export default function ProductRow({ product, onEdit, onDelete }) {
  const navigate = useNavigate();
  const gia = new Intl.NumberFormat('vi-VN').format(Number(product.price) || 0) + ' ₫';
  const isActive = product.status === 'active';

  function handleEdit() {
    if (onEdit) {
      onEdit(product);
    } else if (product?.id !== undefined) {
      navigate(`/products/${product.id}/edit`);
    }
  }

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">
        {categoryNames[product.category] || product.category}
      </td>
      <td data-label="Giá">{gia}</td>
      <td data-label="Tồn kho">
        {Number(product.stock) === 0 ? (
          <span className="out-of-stock">Cháy hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={isActive ? 'badge-active' : 'badge-inactive'}
        >
          {isActive ? 'Đang bày bán' : 'Tạm ngưng bán'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="actions">
          <button
            type="button"
            data-testid="edit-button"
            className="edit-button"
            onClick={handleEdit}
          >
            Sửa
          </button>
          <button
            type="button"
            data-testid="delete-button"
            className="delete-button"
            onClick={() => onDelete?.(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
