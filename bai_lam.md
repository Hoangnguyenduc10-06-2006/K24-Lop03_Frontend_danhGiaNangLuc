# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:** Nguyễn Đức Hoàng
- **Lớp:** K24-Lop03
- **Link repository:** https://github.com/Hoangnguyenduc10-06-2006/K24-Lop03_Frontend_danhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** (Điền mã commit P2 của bạn vào đây, ví dụ: a1b2c3d P2: hoan thanh pha 1)
- **Phiên bản Node.js (gõ `node -v`):** v22.19.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Khởi chạy mock API ở chế độ mạng chậm bằng lệnh: npm run api:cham (chế độ này làm các request GET /api/products có từ khoá q bắt đầu bằng "noi" bị trễ 2,5 giây; các từ khoá khác chỉ trễ 0,1 giây).
2. Mở trang danh sách sản phẩm http://localhost:5173/products đang dùng hook useProductSearch_ai.js.
3. Gõ từ khoá "noi" vào ô tìm kiếm để ứng dụng gửi Request 1 (GET /api/products?q=noi, thời gian phản hồi 2,5 giây).
4. Ngay khi Request 1 vừa được gửi đi (chưa hết 2,5 giây), xoá nhanh và gõ từ khoá "dao" để ứng dụng gửi tiếp Request 2 (GET /api/products?q=dao, thời gian phản hồi 0,1 giây).
5. Đợi khoảng 3 giây để cả hai request hoàn tất và quan sát bảng sản phẩm.
```

Kết quả hiển thị:

```text
Sau khoảng 0,1 giây, bảng hiển thị danh sách sản phẩm khớp với từ khoá "dao". Tuy nhiên, sau khoảng 2,5 giây khi Request 1 (q=noi) trả kết quả về muộn, bảng sản phẩm bị ghi đè lại thành danh sách các sản phẩm "Nồi..." mặc dù ô tìm kiếm và URL hiện tại đang là "dao".
```

Kết quả đúng:

```text
Bảng sản phẩm phải luôn hiển thị danh sách sản phẩm khớp với từ khoá mới nhất trong ô tìm kiếm ("dao"). Request cũ (q=noi) phải bị huỷ bỏ ngay khi người dùng thay đổi tham số tìm kiếm sang "dao".
```

#### b) Vì sao hook hiển thị sai

Hook trong `useProductSearch_ai.js` gặp lỗi Race Condition (điều kiện tranh chấp giữa các request bất đồng bộ) do không huỷ request cũ bằng `AbortController` trong hàm cleanup của `useEffect`. Khi tham số thay đổi liên tiếp, request cũ (`q=noi`, trễ 2,5 giây) trả về muộn hơn request mới (`q=dao`, trễ 0,1 giây) nhưng vẫn chạy `setData(res.data.data)` và `setTotal(res.data.total)`, làm dữ liệu cũ ghi đè lên dữ liệu mới trên giao diện.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook `useDebounce` (450ms) và sửa hook `useProductSearch` dùng `AbortController` để huỷ request cũ khi tham số `q, category, status, page` thay đổi, có hỗ trợ hàm `reload`. | Mã nguồn `src/hooks/useDebounce.js` và `src/hooks/useProductSearch.js` khởi tạo `new AbortController()`, truyền `signal` vào `api.get('/products')` và gọi `controller.abort()` trong cleanup của `useEffect`. | Sửa (giữ cấu trúc `AbortController`, sửa khối `catch` và `finally`) | Bản đầu của AI gọi `setLoading(false)` trong `finally` kể cả khi request đã bị abort (làm tắt trạng thái loading sớm khi request mới vẫn đang chờ) và chỉ lấy `err.message` thay vì thông báo lỗi từ server. Em sửa lại chỉ gọi `setLoading(false)` khi `!controller.signal.aborted`, bỏ qua lỗi `CanceledError`/`ERR_CANCELED`, và lấy `err.response?.data?.message`. | Chạy `npm run api:cham`, tìm `"noi"` rồi đổi nhanh sang `"dao"`: trong tab Network thấy request `q=noi` bị `(canceled)`, bảng luôn hiển thị đúng kết quả của `"dao"`. Chạy `npm run api:loi` hiển thị đúng thông báo lỗi của server và bấm nút "Thử lại" gọi lại được API. |
| 2 | Viết logic đồng bộ 2 chiều giữa ô tìm kiếm (`search-input`), bộ lọc danh mục (`category-filter`), trạng thái (`status-filter`), phân trang 15 sản phẩm/trang với URL bằng `useSearchParams`. | Mã nguồn trang danh sách sản phẩm đọc/ghi `q, category, status, page` qua `useSearchParams` và tính tổng số trang `Math.ceil(total / 15)`. | Sửa (giữ cách đọc/ghi `useSearchParams`, sửa điều kiện reset `page` về 1 và đồng bộ state khi Back/Forward) | AI dùng `useEffect` theo dõi `debouncedSearch` để luôn gán `page=1`, khiến khi mở trực tiếp URL `/products?q=dao&page=2` hoặc bấm Back/Forward của trình duyệt bị nhảy về trang 1. Em sửa lại chỉ reset `page=1` khi giá trị tìm kiếm sau khi `.trim()` thực sự khác với tham số `q` hiện có trên URL, đồng thời đồng bộ lại state của ô input khi URL thay đổi. | Mở thẳng URL `/products?q=dao&category=knife&status=active&page=2`, kiểm tra các ô tìm kiếm, bộ lọc và nhãn `page-current` hiển thị đúng. Thực hiện lọc rồi bấm nút Back/Forward trên trình duyệt, dữ liệu và giao diện cập nhật khớp hoàn toàn với URL. |

## Ghi chú (không tính điểm)

1. Từ khoá chỉ có khoảng trắng (ví dụ `"   "`): Trước khi cập nhật lên URL và gửi vào `useProductSearch`, ứng dụng đều gọi `.trim()`. Nếu chuỗi sau khi `.trim()` rỗng thì bỏ qua tham số `q` (không đưa lên URL và không gửi `q=""` lên API) để tránh gửi request dư thừa.
2. Số trang trên URL không hợp lệ (ví dụ `page=-3`, `page=0`, `page=abc`): Khi đọc `page` từ `useSearchParams`, ép kiểu bằng `parseInt(searchParams.get('page'), 10)`. Nếu kết quả là `NaN` hoặc `< 1` thì tự động chuẩn hoá về `page = 1`.
3. Số trang trên URL vượt quá tổng số trang thực tế (ví dụ `page=999`): Sau khi API trả về `total`,
