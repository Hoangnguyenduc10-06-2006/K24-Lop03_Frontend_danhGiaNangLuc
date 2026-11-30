# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:** Nguyễn Đức Hoàng
- **Lớp:** K24-Lop03
- **Link repository:** https://github.com/Hoangnguyenduc10-06-2006/K24-Lop03_Frontend_danhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** (Điền mã commit P2 của bạn vào đây)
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
| 1 | Tôi đang làm trang quản lý sản phẩm React dùng axios instance tại `src/api/axiosClient.js` (baseURL là `/api`). Hiện tại tôi có một hook `useProductSearch(params)` gọi `GET /products` với `{ params }` nhưng bị lỗi race condition khi mạng chậm và chưa hỗ trợ retry/reload.<br>Hãy giúp tôi viết 2 custom hook (chỉ dùng `useState` và `useEffect` của React, không dùng thư viện ngoài):<br>1. File `src/hooks/useDebounce.js`: Nhận vào `(value, delay = 450)` và trả về giá trị đã debounce sau `delay` ms.<br>2. File `src/hooks/useProductSearch.js`:<br>- Nhận vào object `params` gồm `{ q, category, status, page, limit = 15 }`.<br>- Trong `useEffect`, tạo `const controller = new AbortController()` và truyền `signal: controller.signal` vào `api.get('/products', { params: cleanParams, signal: controller.signal })`.<br>- Trước khi gửi request, loại bỏ các tham số rỗng (ví dụ `q`, `category`, `status` bằng `""` hoặc `q.trim() === ""`) để URL query gọn gàng, nếu `q` có giá trị thì gửi `q.trim()`.<br>- Trong cleanup function của `useEffect`, gọi `controller.abort()` để huỷ request cũ khi tham số thay đổi.<br>- Khi bắt lỗi trong `catch (err)`: nếu request bị huỷ (`err.name === 'CanceledError'` hoặc `err.code === 'ERR_CANCELED'` hoặc `controller.signal.aborted`) thì return luôn, không cập nhật state `error` hay `loading`.<br>- Lưu ý quan trọng: chỉ tắt `loading` (`setLoading(false)`) khi `!controller.signal.aborted`.<br>- Nếu lỗi thật từ server: lấy `err.response?.data?.message || err.message || 'Đã có lỗi xảy ra'` gán vào `error`.<br>- Cung cấp thêm hàm `reload()` (ví dụ dùng state `reloadKey`) để component bên ngoài có thể gọi lại API khi bấm nút "Thử lại" hoặc sau khi xoá sản phẩm.<br>- Trả về `{ data, total, loading, error, reload }`. | Mã nguồn 2 file `src/hooks/useDebounce.js` (dùng `setTimeout` và `clearTimeout` sau 450ms) và `src/hooks/useProductSearch.js` (dùng `AbortController`, lọc tham số rỗng, bỏ qua `CanceledError`, hỗ trợ `reloadKey`). | Giữ và chỉnh sửa nhỏ ở mảng dependencies của `useEffect` trong `src/hooks/useProductSearch.js` | Mã AI sinh ra đã xử lý đúng `AbortController`, chỉ tắt `loading` khi `!controller.signal.aborted` và đọc đúng `err.response?.data?.message`. Em kiểm tra và truyền tường minh `[params.q, params.category, params.status, params.page, params.limit, reloadKey]` vào dependency array của `useEffect` để tránh chạy lại effect không cần thiết khi object `params` tạo tham chiếu mới mỗi lần render. | Chạy `npm run api:cham`, gõ tìm `"noi"` rồi đổi nhanh sang `"dao"`: kiểm tra tab Network trong DevTools thấy request `q=noi` có trạng thái `(canceled)`, danh sách trên màn hình luôn khớp với từ khoá `"dao"`. Chạy `npm run api:loi` hiển thị đúng message lỗi của server và bấm nút "Thử lại" gọi lại được API. |
| 2 | Từ 2 hook `useDebounce` và `useProductSearch` vừa tạo, hãy viết code cập nhật trang danh sách sản phẩm (`/products`) sử dụng `useSearchParams` của `react-router-dom` để đáp ứng các yêu cầu sau:<br>1. Đồng bộ URL 2 chiều (`useSearchParams`):<br>- Đọc các tham số `q`, `category`, `status`, `page` từ URL (ví dụ: `/products?q=dao&category=knife&status=active&page=2`).<br>- Xử lý trường hợp biên cho `page` trên URL: ép kiểu số nguyên, nếu không hợp lệ hoặc `<= 0` (ví dụ `page=-3` hoặc `page=abc`) thì mặc định về trang `1`.<br>- Khi mở thẳng URL có sẵn tham số hoặc khi bấm nút Back/Forward của trình duyệt, state của ô tìm kiếm (`searchInput`), ô lọc danh mục, ô lọc trạng thái, số trang hiện tại và danh sách sản phẩm phải tự động đồng bộ đúng theo URL.<br>2. Tìm kiếm và Lọc (`limit = 15`):<br>- Ô tìm kiếm: `<input data-testid="search-input" ... />`. Người dùng gõ thì cập nhật `searchInput` ngay trên giao diện, nhưng dùng `useDebounce(searchInput, 450)` để chỉ sau khi ngừng gõ 450ms mới cập nhật tham số `q` lên URL và gọi API. Khi `q` sau khi `.trim()` thay đổi so với URL hiện tại thì reset `page` về `1`.<br>- Ô lọc danh mục: `<select data-testid="category-filter" ... />`. Lấy danh sách từ `GET /api/categories`, có lựa chọn đầu tiên là `"Tất cả"` (`value=""`). Khi đổi danh mục thì cập nhật URL và reset `page` về `1`.<br>- Ô lọc trạng thái: `<select data-testid="status-filter" ... />` gồm 3 lựa chọn: `"Tất cả"` (`value=""`), `"Đang bày bán"` (`value="active"`), `"Tạm ngưng bán"` (`value="inactive"`). Khi đổi trạng thái thì cập nhật URL và reset `page` về `1`.<br>- Khi ghi lên URL, chỉ đưa các tham số có giá trị vào `searchParams` (hoặc giữ URL rõ ràng).<br>3. Phân trang (`15` sản phẩm/trang):<br>- Tính `totalPages = Math.max(1, Math.ceil(total / 15))`.<br>- Xử lý trường hợp biên: nếu `total > 0` mà `page > totalPages` (ví dụ `page=999`), tự động điều chỉnh hoặc hiển thị hợp lý.<br>- Khối phân trang có `data-testid="pagination"`, chứa: Nút trang trước (`data-testid="page-prev"`, bị `disabled` khi `page <= 1`), Hiển thị trang hiện tại (`data-testid="page-current"`, nội dung đúng định dạng `"${page} / ${totalPages}"`), Nút trang sau (`data-testid="page-next"`, bị `disabled` khi `page >= totalPages`).<br>4. Giữ nguyên các trạng thái của Pha 1: `loading`, `error-message`, `retry-button`, `empty-state`, `confirm-dialog` và `toast`. | Mã nguồn trang danh sách sản phẩm kết nối `useSearchParams`, `useDebounce`, `useProductSearch`, render thanh tìm kiếm, bộ lọc, bảng sản phẩm và phân trang. | Sửa (giữ cấu trúc đồng bộ `useSearchParams`, sửa điều kiện đồng bộ giữa `searchInput` và `q` trên URL khi bấm Back/Forward) | Trong bản AI đưa ra, khi bấm Back/Forward trên trình duyệt làm `q` trên URL thay đổi, `debouncedSearch` cũ có thể kích hoạt lại `useEffect` ghi đè URL. Em sửa lại điều kiện trong `useEffect` để đồng bộ `setSearchInput(urlQ)` khi URL đổi từ lịch sử trình duyệt và chỉ cập nhật `searchParams` (kèm reset `page=1`) khi `debouncedSearch.trim() !== urlQ`. | Gõ liền `"noi"` vào `search-input`: chỉ gửi 1 request sau 450ms. Mở trực tiếp `/products?q=dao&category=knife&status=active&page=2`, các ô tìm kiếm, bộ lọc và `page-current` hiển thị đúng. Đổi bộ lọc rồi bấm Back/Forward của trình duyệt, giao diện và danh sách sản phẩm cập nhật khớp 100% với URL. |

## Ghi chú (không tính điểm)

1. Từ khoá chỉ có khoảng trắng (ví dụ `"   "`): Trước khi cập nhật lên URL và gửi vào `useProductSearch`, ứng dụng đều gọi `.trim()`. Nếu chuỗi sau khi `.trim()` rỗng thì bỏ qua tham số `q` (không đưa lên URL và không gửi `q=""` lên API) để tránh gửi request dư thừa.
2. Số trang trên URL không hợp lệ (ví dụ `page=-3`, `page=0`, `page=abc`): Khi đọc `page` từ `useSearchParams`, ép kiểu bằng `parseInt(searchParams.get('page'), 10)`. Nếu kết quả là `NaN` hoặc `< 1` thì tự động chuẩn hoá về `page = 1`.
3. Số trang trên URL vượt quá tổng số trang thực tế (ví dụ `page=999`): Sau khi API trả về `total`, tính `totalPages = Math.max(1, Math.ceil(total / 15))`. Nếu `total > 0` và `page > totalPages`, ứng dụng tự động điều chỉnh `page` trên URL về `totalPages` để hiển thị trang cuối hợp lệ.
