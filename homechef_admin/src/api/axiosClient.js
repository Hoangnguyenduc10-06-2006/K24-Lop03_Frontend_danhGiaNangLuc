// Mock API chạy trong trình duyệt cho HomeChef Admin (giống axios).
// Để test trạng thái lỗi 500 + nút "Thử lại": mở Console (F12) gõ window.FORCE_HOMECHEF_ERROR = true
import sampleProducts, { categoryNames } from '../data/sample';

let productsDb = sampleProducts.map((p) => ({ ...p }));
let nextId = 9;

const categoriesList = Object.entries(categoryNames).map(([id, name]) => ({ id, name }));

function delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeError(status, message, field) {
  const err = new Error(message);
  err.response = {
    status,
    data: field ? { message, field } : { message },
  };
  return err;
}

const api = {
  async get(url, config = {}) {
    await delay();
    if (window.FORCE_HOMECHEF_ERROR) {
      throw makeError(500, 'Lỗi máy chủ giả lập (tắt bằng window.FORCE_HOMECHEF_ERROR = false)');
    }
    if (url === '/categories') {
      return { status: 200, data: categoriesList };
    }
    if (url === '/products') {
      const limit = config?.params?.limit || 15;
      return { status: 200, data: { data: productsDb.slice(0, limit), total: productsDb.length } };
    }
    const match = url.match(/^\/products\/(\d+)$/);
    if (match) {
      const id = Number(match[1]);
      const found = productsDb.find((p) => p.id === id);
      if (!found) throw makeError(404, 'Không tìm thấy sản phẩm');
      return { status: 200, data: { ...found } };
    }
    throw makeError(404, 'Đường dẫn API không tồn tại');
  },

  async post(url, body) {
    await delay();
    if (url !== '/products') throw makeError(404, 'Đường dẫn API không tồn tại');
    if (productsDb.some((p) => p.sku === body.sku)) {
      throw makeError(409, 'SKU đã tồn tại', 'sku');
    }
    const created = { ...body, id: nextId++ };
    productsDb = [created, ...productsDb];
    return { status: 201, data: created };
  },

  async put(url, body) {
    await delay();
    const match = url.match(/^\/products\/(\d+)$/);
    if (!match) throw makeError(404, 'Đường dẫn API không tồn tại');
    const id = Number(match[1]);
    const idx = productsDb.findIndex((p) => p.id === id);
    if (idx === -1) throw makeError(404, 'Không tìm thấy sản phẩm');
    if (productsDb.some((p) => p.sku === body.sku && p.id !== id)) {
      throw makeError(409, 'SKU đã tồn tại', 'sku');
    }
    productsDb[idx] = { ...productsDb[idx], ...body, id };
    return { status: 200, data: productsDb[idx] };
  },

  async delete(url) {
    await delay();
    const match = url.match(/^\/products\/(\d+)$/);
    if (!match) throw makeError(404, 'Đường dẫn API không tồn tại');
    const id = Number(match[1]);
    const exists = productsDb.some((p) => p.id === id);
    if (!exists) throw makeError(404, 'Không tìm thấy sản phẩm');
    productsDb = productsDb.filter((p) => p.id !== id);
    return { status: 204, data: null };
  },
};

export default api;
