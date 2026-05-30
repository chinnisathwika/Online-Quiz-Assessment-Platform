import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const DashboardLayout = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Dynamic Floating Glass Navbar */}
      <Navbar />

      {/* Main Core Content Container */}
      <main style={{
        flex: 1,
        width: '95%',
        maxWidth: '1200px',
        margin: '0 auto 3rem auto',
        padding: '0 1rem',
        animation: 'floatUp 0.5s ease-out'
      }}>
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
