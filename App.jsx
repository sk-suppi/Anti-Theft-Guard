import React, { useState } from 'react';
import { useBluetooth } from './hooks/useBluetooth.js';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './components/Dashboard.jsx';
import BluetoothConnection from './components/BluetoothConnection.jsx';
import AlertHistory from './components/AlertHistory.jsx';
import Settings from './components/Settings.jsx';
import AlertPopup from './components/AlertPopup.jsx';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const bluetooth = useBluetooth();

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard bluetooth={bluetooth} />;
      case 'bluetooth':
        return <BluetoothConnection bluetooth={bluetooth} />;
      case 'history':
        return <AlertHistory bluetooth={bluetooth} />;
      case 'settings':
        return <Settings bluetooth={bluetooth} />;
      default:
        return <Dashboard bluetooth={bluetooth} />;
    }
  };

  return (
    <div className="app-wrapper">
      {/* Mobile top bar */}
      <header className="mobile-topbar">
        <button
          className="hamburger-btn"
          onClick={() => setSidebarOpen(prev => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={sidebarOpen}
        >
          <span />
          <span />
          <span />
        </button>
        <div className="mobile-title">
          <span className="mobile-title-icon">🛡️</span>
          <span>Anti-Theft Guard</span>
        </div>
        {/* Status pill */}
        <div className={`status-pill ${bluetooth.isProtectionOn ? 'active' : bluetooth.isConnected ? 'connected' : 'idle'}`}>
          {bluetooth.isProtectionOn ? '🔒 ON' : bluetooth.isConnected ? '🔵 BT' : '⚫ OFF'}
        </div>
      </header>

      <div className="layout">
        {/* Sidebar overlay for mobile */}
        {sidebarOpen && (
          <div
            className="sidebar-overlay"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        <Sidebar
          activePage={activePage}
          onNavigate={(page) => {
            setActivePage(page);
            setSidebarOpen(false);
          }}
          isOpen={sidebarOpen}
          isConnected={bluetooth.isConnected}
          isProtectionOn={bluetooth.isProtectionOn}
          alertCount={bluetooth.alertHistory.length}
        />

        <main className="main-content">
          {renderPage()}
        </main>
      </div>

      {/* Global alert popup */}
      {bluetooth.alertVisible && bluetooth.currentAlert && (
        <AlertPopup
          alert={bluetooth.currentAlert}
          isAlarmPlaying={bluetooth.isAlarmPlaying}
          onDismiss={bluetooth.dismissAlert}
          onStopAlarm={bluetooth.stopAlarm}
        />
      )}
    </div>
  );
}
