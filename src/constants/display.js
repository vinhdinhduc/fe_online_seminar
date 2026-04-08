export const statusLabels = {
  draft: "Nháp",
  published: "Đã xuất bản",
  ongoing: "Đang diễn ra",
  completed: "Đã kết thúc",
  cancelled: "Đã hủy",
};

export const roleLabels = {
  admin: "Quản trị viên",
  organizer: "Ban tổ chức",
  speaker: "Diễn giả",
  attendee: "Người tham dự",
};

export const registrationStatusLabels = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  cancelled: "Đã hủy",
  attended: "Đã tham dự",
  refunded: "Đã hoàn tiền",
  waitlisted: "Danh sách chờ",
};

export const sessionTypeLabels = {
  talk: "Thuyết trình",
  workshop: "Workshop",
  panel: "Tọa đàm",
  keynote: "Phát biểu chính",
  break: "Nghỉ giải lao",
};

export const sessionStatusLabels = {
  scheduled: "Đã lên lịch",
  live: "Đang diễn ra",
  completed: "Đã kết thúc",
  cancelled: "Đã hủy",
};

export const platformLabels = {
  zoom: "Zoom",
  google_meet: "Google Meet",
  jitsi: "Jitsi",
  other: "Khác",
};

export const getLabel = (map, key, fallback = "Không xác định") => {
  if (!key) return fallback;
  return map[key] || fallback;
};

export const toVietnameseSessionType = (value) =>
  getLabel(sessionTypeLabels, value, value || "Không xác định");

export const toVietnameseSessionStatus = (value) =>
  getLabel(sessionStatusLabels, value, value || "Không xác định");

export const toVietnamesePlatform = (value) =>
  getLabel(
    platformLabels,
    value,
    (value || "Không xác định").replace(/_/g, " "),
  );
