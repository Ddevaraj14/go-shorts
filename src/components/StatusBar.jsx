export default function StatusBar() {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
  return (
    <div className="status-bar">
      <span className="status-time">{time}</span>
      <div className="status-icons">
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
          <rect x="0" y="4" width="3" height="8" rx="0.5" fill="white"/>
          <rect x="4.5" y="2.5" width="3" height="9.5" rx="0.5" fill="white"/>
          <rect x="9" y="0.5" width="3" height="11.5" rx="0.5" fill="white"/>
          <rect x="13.5" y="0" width="2.5" height="12" rx="0.5" fill="white" opacity="0.3"/>
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="white">
          <path d="M8 2C10.7 2 13.1 3.2 14.7 5.1L16 3.8C14 1.5 11.1 0 8 0C4.9 0 2 1.5 0 3.8L1.3 5.1C2.9 3.2 5.3 2 8 2Z" fill="white"/>
          <path d="M8 5.5C9.9 5.5 11.6 6.3 12.8 7.6L14.1 6.3C12.5 4.7 10.4 3.7 8 3.7C5.6 3.7 3.5 4.7 1.9 6.3L3.2 7.6C4.4 6.3 6.1 5.5 8 5.5Z" fill="white"/>
          <circle cx="8" cy="10.5" r="1.5" fill="white"/>
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
          <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="white" strokeOpacity="0.35"/>
          <rect x="2" y="2" width="16" height="8" rx="2" fill="white"/>
          <path d="M23 4V8C23.8 7.5 24.5 6.8 24.5 6C24.5 5.2 23.8 4.5 23 4Z" fill="white" fillOpacity="0.4"/>
        </svg>
      </div>
    </div>
  );
}
