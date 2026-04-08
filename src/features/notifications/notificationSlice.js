import { createSlice } from '@reduxjs/toolkit';

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: { unreadCount: 0, items: [] },
  reducers: {
    setUnreadCount: (s, a) => { s.unreadCount = a.payload; },
    addNotification: (s, a) => { s.items.unshift(a.payload); s.unreadCount += 1; },
    markRead: (s, a) => {
      const n = s.items.find((x) => x.id === a.payload);
      if (n && !n.is_read) { n.is_read = true; s.unreadCount = Math.max(0, s.unreadCount - 1); }
    },
    markAllRead: (s) => { s.items.forEach((n) => (n.is_read = true)); s.unreadCount = 0; },
  },
});

export const { setUnreadCount, addNotification, markRead, markAllRead } = notificationSlice.actions;
export default notificationSlice.reducer;
