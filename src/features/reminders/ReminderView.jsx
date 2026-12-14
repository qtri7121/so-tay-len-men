import React, { useEffect, useState } from 'react';
import AppHeader from '../../components/shared/AppHeader';
import {
  scheduleReminderNotification,
  cancelReminderNotification,
  isNativePlatform
} from '../../services/nativeBridge';

const STORAGE_KEY = 'so_tay_len_men_reminders_v1';

const QUICK_PRESETS = [
  { title: 'Lọc nấm Kefir F1', hours: 14, note: 'Đổ qua rây lọc ngay khi sữa vừa đông sánh' },
  { title: 'Kiểm tra sữa chua F2', hours: 5, note: 'Đông đặc úp ngược thì cho vào ngăn mát tủ lạnh' },
  { title: 'Châm cồn giấm nhịp 2', hours: 72, note: 'Ngày 3–4: châm nốt phần Ethanol 96% còn lại' },
  { title: 'Thu hoạch giấm nhanh', hours: 168, note: 'Kiểm tra hết mùi cồn, rút 50–70% để gối đầu' }
];

function formatRemaining(targetMs, nowMs) {
  const diff = targetMs - nowMs;
  if (diff <= 0) return 'Đã đến giờ kiểm tra!';
  const totalMin = Math.floor(diff / 60000);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  if (days > 0) return `Còn ${days} ngày ${hours} giờ`;
  if (hours > 0) return `Còn ${hours} giờ ${mins} phút`;
  return `Còn ${mins} phút`;
}

export default function ReminderView({ draftReminder, onClearDraft, onNotify }) {
  const [reminders, setReminders] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  });
  const [title, setTitle] = useState('');
  const [hours, setHours] = useState('14');
  const [note, setNote] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
    } catch (_) {
      // Ignore storage quota errors
    }
  }, [reminders]);

  useEffect(() => {
    if (!draftReminder) return;
    setTitle(draftReminder.title || '');
    setHours(String(draftReminder.hours || 12));
    setNote(draftReminder.note || '');
    onClearDraft();
  }, [draftReminder, onClearDraft]);

  const addReminder = async (customTitle, customHours, customNote) => {
    const cleanTitle = (customTitle ?? title).trim() || 'Kiểm tra mẻ lên men';
    const numHours = Math.max(0.1, parseFloat(customHours ?? hours) || 12);
    const cleanNote = (customNote ?? note).trim();
    const id = Math.floor(Date.now() % 2147483000);
    const triggerAtMs = Date.now() + numHours * 3600 * 1000;

    const res = await scheduleReminderNotification({
      id,
      title: `⏰ ${cleanTitle}`,
      body: cleanNote || 'Đã đến lúc kiểm tra mẻ lên men của bạn!',
      triggerAtMs
    });

    setReminders((prev) => [
      { id, title: cleanTitle, hours: numHours, note: cleanNote, triggerAtMs },
      ...prev
    ]);

    if (!customTitle) {
      setTitle('');
      setNote('');
    }

    if (res.denied) {
      onNotify('Đã lưu hẹn giờ (chưa cấp quyền thông báo hệ thống)');
    } else if (res.native) {
      onNotify(`Đã đặt thông báo sau ${numHours} giờ!`);
    } else {
      onNotify(`Đã lưu lịch nhắc sau ${numHours} giờ!`);
    }
  };

  const removeReminder = async (id) => {
    await cancelReminderNotification(id);
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="container">
      <AppHeader
        title="Hẹn Giờ Lên Men & Nhắc Thu Hoạch"
        subtitle="Nhắc đúng mốc thời gian vàng để lọc nấm Kefir, ủ đông F2 hoặc châm cồn giấm"
        pill={isNativePlatform() ? 'Thông báo cục bộ Android (Offline)' : 'Lưu lịch nhắc cục bộ trên trình duyệt'}
      />

      <div className="main-grid">
        <div className="card">
          <h2>1. Tạo lịch nhắc mới</h2>

          <div className="form-group">
            <div className="form-label">
              <span>Mẫu hẹn giờ nhanh (1 chạm)</span>
            </div>
            <div className="preset-row">
              {QUICK_PRESETS.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  className="preset-btn"
                  onClick={() => addReminder(p.title, p.hours, p.note)}
                >
                  + {p.title} ({p.hours}h)
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <div className="form-label">
              <span>Tên mẻ lên men</span>
            </div>
            <input
              type="text"
              placeholder="Ví dụ: Lọc nấm Kefir F1 hũ 500mL"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="inline-2">
            <div className="form-group">
              <div className="form-label">
                <span>Nhắc sau (Giờ)</span>
              </div>
              <input
                type="number"
                min="0.5"
                max="1500"
                step="0.5"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
              />
            </div>
            <div className="form-group">
              <div className="form-label">
                <span>Ghi chú thao tác</span>
              </div>
              <input
                type="text"
                placeholder="VD: Châm cồn nhịp 2, bỏ vỏ cam..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          <button type="button" className="btn btn-primary" onClick={() => addReminder()}>
            ⏰ Lưu &amp; Bật Hẹn Giờ
          </button>
        </div>

        <div className="card">
          <h2>2. Danh sách hẹn giờ ({reminders.length})</h2>
          {reminders.length === 0 ? (
            <div className="alert alert-info">
              Chưa có lịch hẹn nào. Bạn có thể bấm mẫu nhanh bên trái hoặc bấm nút <strong>⏰ Đặt hẹn giờ</strong> ngay trong công thức Giấm / Kefir.
            </div>
          ) : (
            <div className="reminder-list">
              {reminders.map((r) => {
                const isDue = r.triggerAtMs <= nowMs;
                const dueDateStr = new Date(r.triggerAtMs).toLocaleString('vi-VN', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit'
                });
                return (
                  <div key={r.id} className="reminder-item">
                    <div>
                      <strong>{r.title}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {isDue ? '🔔 Đã đến giờ!' : formatRemaining(r.triggerAtMs, nowMs)} • Lúc {dueDateStr}
                      </div>
                      {r.note && (
                        <div style={{ fontSize: '0.82rem', marginTop: '4px' }}>{r.note}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger"
                      style={{ padding: '8px 12px', flexShrink: 0 }}
                      onClick={() => removeReminder(r.id)}
                    >
                      Xóa
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
