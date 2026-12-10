# HỒ SƠ DỰ ÁN: ỨNG DỤNG LỊCH LÀM VIỆC - BÌNH THẠNH (XUÂN ĐINH MÙI 2027)

## 1. Quy tắc làm việc BẮT BUỘC (Tuân thủ 100%)
1. **Không tự suy diễn:** Nếu có bất kỳ điểm nào chưa rõ hoặc mâu thuẫn trong code, PHẢI hỏi lại xác minh trước khi viết code.
2. **Chỉ làm khi có lệnh:** Chỉ chỉnh sửa đúng file được yêu cầu ở từng bước. Không tự ý sửa lan sang file khác.
3. **Làm từ đơn giản trước:** Ưu tiên giải pháp gọn nhẹ, ít phụ thuộc, dễ bảo trì.
4. **Trả lời ngắn gọn, đi thẳng vào trọng tâm:** Không giải thích dài dòng.
5. **Xuất file hoàn chỉnh:** Khi sửa file nào, BẮT BUỘC trả về **100% mã nguồn hoàn chỉnh** của file đó, tuyệt đối không viết tắt (`// ... giữ nguyên`).

---

## 2. Tổng quan & Kiến trúc hệ thống
- **Tên ứng dụng:** Lịch Làm Việc - Bình Thạnh (Real-time Schedule)
- **Chủ đề giao diện mục tiêu:** Tết Nguyên Đán — **Xuân Đinh Mùi 2027** (Tông Đỏ Tết `#B91C1C`, Vàng Kim `#F59E0B`, Nền kem ấm `#FFFBEB`, hiệu ứng cánh hoa mai/đào rơi nhẹ bằng CSS thuần, ẩn hiệu ứng khi chụp ảnh lịch `toPng`).
- **Tech Stack:**
  - **Frontend:** React, TypeScript, Vite, Tailwind CSS (`@import "tailwindcss";`), Lucide Icons, React Router DOM, Socket.io-client, `date-fns`, `html-to-image`.
  - **Backend:** Node.js, Express, Socket.io, `better-sqlite3` (`schedule.db`), hosted trên Render (`lichlamviec-eamt.onrender.com`).
  - **Database đồng bộ vĩnh viễn:** Google Sheets thông qua Google Apps Script Web App (`doGet` đọc toàn bộ, `doPost` với `action: 'sync_all'` ghi toàn bộ).

---

## 3. Cấu trúc 8 Sheets trên Google Sheets
1. `Nhan_Vien`: `id`, `code`, `name`, `department`, `role`, `phone`, `password`, `start_date`, `end_date`, `is_hidden`
2. `DanhMuc_Ca`: `id`, `name`, `start_time`, `end_time`, `color`, `text_color`
3. `Lich_Lam_Viec`: `id`, `date`, `employee_id`, `shift_id`, `task`, `status`, `note`
4. `Thang_Chot`: `month`
5. `Thong_Bao`: `id`, `type`, `target_type`, `target_value`, `message`, `start_time`, `end_time`, `created_by`, `created_at`
6. `Xac_Nhan_Thong_Bao`: `announcement_id`, `employee_id`, `viewed_at`
7. `Don_Xin_Nghi`: `id`, `employee_id`, `date`, `shift_id`, `reason`, `status`, `created_at`
8. `DanhMuc_NhiemVu`: `id`, `department`, `name`, `color`, `text_color`

---

## 4. Quy tắc nghiệp vụ cốt lõi (Đã chốt)
1. **Hiển thị nhân viên mới (`start_date`):** Nhân viên vào làm ngày nào trong tuần thì **hiện tên ngay từ Thứ Hai của tuần đó** để xếp lịch cho các ngày làm việc. Trước tuần đó thì ẩn khỏi bảng lịch.
2. **Ẩn nhân viên nghỉ việc (`end_date`):** Nhân viên nghỉ việc ngày nào trong tuần thì **vẫn hiện hết Chủ Nhật của tuần đó**, sang **Thứ Hai của tuần kế tiếp mới tự động ẩn**. Nếu người dùng quay lại xem các tuần cũ trước đó thì tên nhân viên vẫn hiển thị bình thường.
3. **Quản lý ngày nghỉ việc & Thâm niên (`EmployeeList.tsx`):**
   - Khi Admin xóa trống `end_date`, hệ thống lưu `""` và đồng bộ ngay lập tức lên Google Sheets, tuyệt đối không tự điền lại ngày cũ.
   - Bổ sung nút xóa nhanh `end_date` trong form sửa nhân viên.
   - Nút `"Kho lưu trữ ngày"` mở Popup thống kê: Danh sách nhân viên **đã nghỉ việc** (tính thời gian đã nghỉ bao lâu) và nhân viên **đang làm việc** (tính thâm niên đã làm được bao lâu từ `start_date`).
4. **Nhóm Quản lý & Admin:** Luôn luôn hiển thị trên lịch (`is_hidden = 0`), không bao giờ bị ẩn.
5. **Bảo mật & Đồng bộ:**
   - Xác thực đăng nhập qua API `POST /api/login`, không trả trường `password` trong `GET /api/employees`.
   - Chặn Apps Script `sheet.clear()` nếu mảng dữ liệu chính (`Nhan_Vien`, `Lich_Lam_Viec`) gửi lên bị rỗng.

---

## 5. Lộ trình thực hiện tuần tự (Từng bước 1 file)
- **Bước 1 (Hiện tại):** Xác nhận đã đọc và hiểu toàn bộ hồ sơ dự án trên. Chưa sửa code.
- **Bước 2:** Sửa `server.ts` + cập nhật mẫu Apps Script trong `src/pages/Settings.tsx`.
- **Bước 3:** Sửa `src/pages/EmployeeList.tsx`.
- **Bước 4:** Sửa `src/pages/ScheduleView.tsx` (Logic tuần `start_date`/`end_date` + giao diện Tết + hoa rơi).
- **Bước 5:** Cập nhật giao diện Tết đồng bộ cho `src/index.css`, `src/App.tsx`, `src/pages/LeaveRequests.tsx`, `src/pages/Announcements.tsx`, `src/pages/Guide.tsx`.

---
**YÊU CẦU HIỆN TẠI (BƯỚC 1):** Hãy xác nhận ngắn gọn rằng bạn đã nắm rõ toàn bộ kiến trúc, 5 quy tắc làm việc và lộ trình 5 bước trên. Hỏi lại nếu có điểm nào chưa rõ và chờ lệnh để sang Bước 2.
