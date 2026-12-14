# Chia tiền ăn chơi – Vượt Mức Pickleball

Trang web một file (`index.html`) để chia tiền sau mỗi buổi đi chơi giữa các gia đình: chia theo đầu người hoặc theo gia đình, gợi ý ai chuyển cho ai, mã QR VietQR, ảnh báo cáo.

- Mở trang: bật GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root) rồi dùng đường link GitHub đưa.
- Dữ liệu sự kiện lưu trên trình duyệt của từng người.
- Trên trang web, mọi người ở chế độ xem danh bạ; muốn đổi danh bạ hoặc tài khoản thì sửa `defaultRoster()` / `BANK_PRESET` trong `index.html` rồi đăng lại.
- Nhập bằng giọng nói có thể nhờ AI miễn phí (Gemini qua Cloudflare Worker, khoá không nằm trong trang). Cách bật: [ai-worker/HUONG-DAN.md](ai-worker/HUONG-DAN.md). Chưa bật thì dùng bộ đọc trên máy.
