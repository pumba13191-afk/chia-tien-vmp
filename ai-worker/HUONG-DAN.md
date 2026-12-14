# Bật AI miễn phí cho nút "🎤 Nói để tạo" (trang GitHub)

Mất khoảng 10 phút, làm một lần. Không tốn tiền, không dùng hạn mức Claude.
Khoá AI được cất trong Cloudflare, **không** nằm trong trang web công khai.
Nếu AI lỗi hoặc hết lượt trong ngày, trang tự quay về cách hiểu trên máy như cũ.

## Bước 1. Lấy khoá Gemini (miễn phí)
1. Mở https://aistudio.google.com/apikey , đăng nhập bằng tài khoản Google.
2. Bấm **Create API key** (Tạo khoá API). Nếu được hỏi dự án, chọn dự án mặc định hoặc tạo mới.
3. Bấm sao chép khoá (dạng `AIza...`). Giữ riêng, đừng gửi cho ai và đừng dán vào `index.html`.

## Bước 2. Tạo Worker trên Cloudflare (miễn phí)
1. Mở https://dash.cloudflare.com/sign-up , tạo tài khoản (hoặc đăng nhập).
2. Menu bên trái: **Compute (Workers)** → **Workers & Pages** → **Create** → **Create Worker** (chọn mẫu "Hello World").
3. Đặt tên, ví dụ `chia-tien-ai`, bấm **Deploy**.
4. Bấm **Edit code**. Xoá hết code mẫu, dán toàn bộ nội dung file [`worker.js`](worker.js) trong thư mục này vào, bấm **Deploy**.

## Bước 3. Cất khoá vào Worker
1. Quay lại trang Worker `chia-tien-ai` → **Settings** → **Variables and Secrets** → **Add**.
2. Type: **Secret**, Name: `GEMINI_API_KEY`, Value: dán khoá ở Bước 1 → **Deploy**.
3. (Tuỳ chọn, để có dự phòng khi Gemini hết lượt) lấy khoá Groq miễn phí ở https://console.groq.com/keys , thêm Secret tên `GROQ_API_KEY`.

Kiểm tra: mở đường link Worker (dạng `https://chia-tien-ai.<tên-bạn>.workers.dev`) trên trình duyệt. Thấy `{"ok":true,"gemini":true,...}` là xong.

## Bước 4. Dán link Worker vào trang
1. Trên GitHub, mở `index.html` → bấm cây bút (Edit).
2. Tìm dòng `const AI_WORKER_URL = '';`
3. Sửa thành link Worker, ví dụ: `const AI_WORKER_URL = 'https://chia-tien-ai.ten-ban.workers.dev';`
4. Bấm **Commit changes**. Đợi 1–2 phút cho GitHub Pages cập nhật.

Từ giờ bấm "🎤 Nói để tạo" → nói → **Hiểu câu này** sẽ nhờ AI. Nút **Hiểu nhanh (không AI)** vẫn dùng cách cũ.

## Ghi chú
- Worker chỉ nhận yêu cầu từ trang `https://pumba13191-afk.github.io`. Nếu đổi địa chỉ trang, thêm biến Text `ALLOWED_ORIGINS` (nhiều địa chỉ cách nhau dấu phẩy).
- Gói miễn phí của Gemini (mẫu Flash-Lite) khoảng vài trăm lượt/ngày, đủ cho nhóm. Google có thể đổi con số này.
- Muốn đổi mẫu AI: thêm biến Text `GEMINI_MODELS`, ví dụ `gemini-3.1-flash-lite,gemini-2.5-flash-lite` (thử lần lượt).
- Muốn tắt AI: đặt lại `const AI_WORKER_URL = '';` trong `index.html`.
- Câu nói và danh bạ (tên các nhà, tên người) được gửi sang Google để AI đọc. Không gửi số tài khoản ngân hàng.
