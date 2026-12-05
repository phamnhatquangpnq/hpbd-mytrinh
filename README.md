# Happy Birthday Mỹ Trinh 🎂

Trang web chúc mừng sinh nhật (HTML/CSS/JS thuần, không cần build).

## Cấu trúc
- `index.html` — nội dung trang
- `style.css` — giao diện, hiệu ứng
- `script.js` — hiệu ứng, nhạc, **lá thư** (sửa trong `CONFIG` đầu file)
- `music/happy-birthday.mp3` — nhạc nền (tự chép vào)

## Chỉnh nhạc
Trong `script.js`, mục `CONFIG`:
- `music`: đường dẫn file nhạc
- `musicStart`: giây bắt đầu phát

## Deploy lên GitHub Pages
1. Tạo repo mới trên GitHub (Public), ví dụ `hpbd-mytrinh`.
2. Đẩy code lên:
   ```
   git init
   git add .
   git commit -m "Happy birthday"
   git branch -M main
   git remote add origin https://github.com/<user>/hpbd-mytrinh.git
   git push -u origin main
   ```
3. Vào repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main` / `(root)` → Save.
4. Đợi 1–2 phút, link sẽ là `https://<user>.github.io/hpbd-mytrinh/`.

## Chạy thử trên máy
```
python -m http.server 5500
```
rồi mở http://localhost:5500

Lưu ý: server của Python không hỗ trợ tua nhạc nên khi chạy thử, nhạc có thể phát từ giây 0. Lên GitHub Pages sẽ phát đúng từ `musicStart`.
