import React, { useCallback, useEffect, useRef, useState } from 'react';
import BottomNav from './components/shared/BottomNav';
import Toast from './components/shared/Toast';
import VinegarView from './features/vinegar/VinegarView';
import KefirView from './features/kefir/KefirView';
import ReminderView from './features/reminders/ReminderView';
import { copyToClipboard, setThemeStatusBar } from './services/nativeBridge';

export default function App() {
  const [activeTab, setActiveTab] = useState('vinegar');
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [draftReminder, setDraftReminder] = useState(null);
  const toastTimerRef = useRef(null);

  const theme = activeTab === 'kefir' ? 'kefir' : 'vinegar';

  useEffect(() => {
    setThemeStatusBar(theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'kefir' ? '#0c4a6e' : '#78350f');
    }
  }, [theme]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 2400);
  }, []);

  const handleCopy = useCallback(
    async (text) => {
      const ok = await copyToClipboard(text);
      showToast(ok ? 'Đã sao chép công thức vào bộ nhớ tạm!' : 'Không thể sao chép tự động');
    },
    [showToast]
  );

  const handleCreateReminder = useCallback((draft) => {
    setDraftReminder(draft);
    setActiveTab('reminders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-root" data-theme={theme}>
      {activeTab === 'vinegar' && (
        <VinegarView onCopy={handleCopy} onCreateReminder={handleCreateReminder} />
      )}
      {activeTab === 'kefir' && (
        <KefirView onCopy={handleCopy} onCreateReminder={handleCreateReminder} />
      )}
      {activeTab === 'reminders' && (
        <ReminderView
          draftReminder={draftReminder}
          onClearDraft={() => setDraftReminder(null)}
          onNotify={showToast}
        />
      )}

      <BottomNav activeTab={activeTab} onChange={handleTabChange} />
      <Toast message={toastMsg} visible={toastVisible} />
    </div>
  );
}
