/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, Users, BookOpen, LogOut, User as UserIcon, Settings as SettingsIcon, CalendarMinus, Info } from 'lucide-react';
import ScheduleView from './pages/ScheduleView';
import EmployeeList from './pages/EmployeeList';
import Guide from './pages/Guide';
import Settings from './pages/Settings';
import LeaveRequests from './pages/LeaveRequests';
import Announcements from './pages/Announcements';
import { io } from 'socket.io-client';

export const socket = io();

export type Role = 'Admin' | 'Tổ trưởng' | 'Nhân viên';

export interface User {
  id: number;
  code: string;
  name: string;
  department: string;
  role: Role;
}


function TetPetalsOverlay() {
  const petals = useMemo(() => {
    const colors = ['#facc15', '#fbbf24', '#fda4af', '#fb7185'];
    return Array.from({ length: 20 }, (_, i) => ({
      left: (i * 53 + 7) % 100,
      size: 10 + ((i * 7) % 11),
      delay: -((i * 1.37) % 14),
      duration: 10 + ((i * 1.9) % 7),
      sway: ((i % 5) - 2) * 36,
      color: colors[i % colors.length],
      opacity: 0.55 + ((i * 13) % 40) / 100
    }));
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes tet-petal-fall {
          0% { transform: translate3d(0, -6vh, 0) rotate(0deg); }
          100% { transform: translate3d(var(--tet-sway), 106vh, 0) rotate(360deg); }
        }
        .tet-petal {
          position: absolute;
          top: 0;
          animation-name: tet-petal-fall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .tet-petal { animation: none; display: none; }
        }
      `}</style>
      {petals.map((petal, i) => (
        <span
          key={i}
          className="tet-petal"
          style={{
            left: `${petal.left}%`,
            opacity: petal.opacity,
            animationDelay: `${petal.delay}s`,
            animationDuration: `${petal.duration}s`,
            ['--tet-sway' as string]: `${petal.sway}px`
          } as React.CSSProperties}
        >
          <svg width={petal.size} height={petal.size} viewBox="0 0 24 24" fill={petal.color}>
            <path d="M12 2C7 7 5 12 12 22C19 12 17 7 12 2Z" />
          </svg>
        </span>
      ))}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [showLogin, setShowLogin] = useState(true);
  const [loginCode, setLoginCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [employees, setEmployees] = useState<any[]>([]);
  const [showPetals, setShowPetals] = useState(() => localStorage.getItem('tet_petals') !== 'false');

  const togglePetals = () => {
    setShowPetals(prev => {
      const next = !prev;
      localStorage.setItem('tet_petals', String(next));
      return next;
    });
  };

  useEffect(() => {
    fetch('/api/employees')
      .then(res => res.json())
      .then(data => setEmployees(data))
      .catch(() => {});

    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setShowLogin(false);
    } else {
      const guest = localStorage.getItem('isGuest');
      if (guest) {
        setIsGuest(true);
        setShowLogin(false);
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!loginCode.trim()) {
      setIsGuest(true);
      setShowLogin(false);
      localStorage.setItem('isGuest', 'true');
      return;
    }

    try {
      const res = await fetch('/api/employees');
      const employees: any[] = await res.json();
      const foundUser = employees.find(emp => emp.code.trim().toLowerCase() === loginCode.trim().toLowerCase());
      
      if (foundUser) {
        // Admin requires password
        if (foundUser.role.toLowerCase() === 'admin') {
          if (!password) {
            setError('Admin yêu cầu mật khẩu!');
            return;
          }
          if (foundUser.password !== password) {
            setError('Mật khẩu không chính xác!');
            return;
          }
        }

        // Ensure role matches the expected Title Case for the UI
        let normalizedRole: Role = 'Nhân viên';
        const roleLower = foundUser.role.toLowerCase();
        if (roleLower === 'admin') normalizedRole = 'Admin';
        else if (roleLower === 'tổ trưởng') normalizedRole = 'Tổ trưởng';
        
        const userWithNormalizedRole = { ...foundUser, role: normalizedRole };
        setUser(userWithNormalizedRole);
        setShowLogin(false);
        localStorage.setItem('user', JSON.stringify(userWithNormalizedRole));
      } else {
        setError(`Mã nhân viên "${loginCode}" không tồn tại trong hệ thống! Hãy kiểm tra lại cột code trong Google Sheet.`);
      }
    } catch (err) {
      setError('Lỗi kết nối máy chủ.');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setIsGuest(false);
    setShowLogin(true);
    setLoginCode('');
    localStorage.removeItem('user');
    localStorage.removeItem('isGuest');
  };

  const currentRole: Role = user ? user.role : 'Nhân viên';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex-1 md:flex-none flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:p-3 rounded-xl transition-colors ${
      isActive
        ? 'bg-red-50 text-red-700 font-semibold border border-red-200/70'
        : 'text-slate-700 border border-transparent hover:bg-amber-50 hover:text-red-700'
    }`;

  if (showLogin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-amber-50/70 to-red-100/60 flex items-center justify-center p-4">
        {showPetals && <TetPetalsOverlay />}
        <div className="relative overflow-hidden bg-white p-8 pt-10 rounded-2xl shadow-xl w-full max-w-md border border-amber-200">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-800 via-amber-500 to-red-800" />
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-red-700 to-red-800 text-amber-200 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-300/60 shadow-sm">
              <Calendar className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-red-800">Lịch Làm Việc</h1>
            <p className="text-amber-700 font-medium mt-2">Xuân Đinh Mùi 2027 • An Khang Thịnh Vượng</p>
            <p className="text-slate-500 text-sm mt-1">Đăng nhập để xem và quản lý lịch</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mã nhân viên</label>
              <input 
                type="text" 
                value={loginCode}
                onChange={(e) => setLoginCode(e.target.value)}
                placeholder="VD: NV001 (Bỏ trống để xem với tư cách Khách)"
                className="w-full p-3 bg-amber-50/50 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition-all"
              />
            </div>

            {loginCode.trim().toLowerCase() === 'admin' || employees?.find(e => e.code.toLowerCase() === loginCode.trim().toLowerCase())?.role.toLowerCase() === 'admin' ? (
              <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu (Chỉ dành cho Admin)</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mật khẩu mặc định: 1234"
                  className="w-full p-3 bg-amber-50/50 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition-all"
                />
              </div>
            ) : null}

            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            
            <button 
              type="submit"
              className="w-full bg-gradient-to-r from-red-700 to-red-800 hover:from-red-800 hover:to-red-900 text-amber-50 font-bold py-3 rounded-xl transition-colors shadow-sm border border-amber-300/50"
            >
              {loginCode.trim() ? 'Đăng nhập' : 'Vào xem (Khách)'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      {showPetals && <TetPetalsOverlay />}
      <div className="min-h-screen bg-amber-50/30 flex flex-col md:flex-row">
        {/* Sidebar / Bottom Nav */}
        <nav className="bg-white border-r border-amber-200/70 w-full md:w-64 flex-shrink-0 flex md:flex-col justify-between md:justify-start fixed bottom-0 md:relative z-50">
          <div className="p-4 hidden md:block border-b border-amber-200/70 bg-gradient-to-r from-red-50 via-amber-50 to-red-50">
            <h1 className="text-xl font-bold text-red-800">🌸 Lịch Làm Việc</h1>
            <p className="text-sm text-amber-700 font-medium">Xuân Đinh Mùi 2027</p>
          </div>
          
          <div className="flex md:flex-col w-full p-2 md:p-4 gap-1 md:gap-2">
            <NavLink to="/" end className={navLinkClass}>
              <Calendar className="w-5 h-5" />
              <span className="text-[10px] md:text-sm font-medium">Lịch / Schedule</span>
            </NavLink>
            {!isGuest && (
              <>
                <NavLink to="/leave" className={navLinkClass}>
                  <CalendarMinus className="w-5 h-5" />
                  <span className="text-[10px] md:text-sm font-medium">Xin nghỉ / OFF</span>
                </NavLink>
                {(currentRole === 'Admin' || currentRole === 'Tổ trưởng') && (
                  <NavLink to="/announcements" className={navLinkClass}>
                    <Info className="w-5 h-5" />
                    <span className="text-[10px] md:text-sm font-medium">Thông báo</span>
                  </NavLink>
                )}
                {currentRole === 'Admin' && (
                  <>
                    <NavLink to="/employees" className={navLinkClass}>
                      <Users className="w-5 h-5" />
                      <span className="text-[10px] md:text-sm font-medium">Nhân sự / Staff</span>
                    </NavLink>
                    <NavLink to="/settings" className={navLinkClass}>
                      <SettingsIcon className="w-5 h-5" />
                      <span className="text-[10px] md:text-sm font-medium">Cài đặt / Settings</span>
                    </NavLink>
                  </>
                )}
                <NavLink to="/guide" className={navLinkClass}>
                  <BookOpen className="w-5 h-5" />
                  <span className="text-[10px] md:text-sm font-medium">HDSD / Guide</span>
                </NavLink>
              </>
            )}
          </div>

          <div className="hidden md:block mt-auto p-4 border-t border-amber-200/70">
            <button
              onClick={togglePetals}
              className="w-full flex items-center justify-center gap-2 text-xs font-medium text-red-700 bg-red-50 hover:bg-amber-50 border border-red-200/70 p-2 rounded-lg transition-colors mb-3"
              title="Bật/tắt hiệu ứng hoa rơi"
            >
              🌸 Hoa xuân: {showPetals ? 'Bật' : 'Tắt'}
            </button>
            <div className="bg-amber-50/80 border border-amber-200/70 p-3 rounded-xl mb-3">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-8 h-8 bg-red-100 text-red-700 rounded-full flex items-center justify-center">
                  <UserIcon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-800">{user ? user.name : 'Khách'}</div>
                  <div className="text-xs text-slate-500">{user ? `${user.role} - ${user.department}` : 'Chỉ xem'}</div>
                </div>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 text-slate-600 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors text-sm font-medium"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </button>
          </div>
        </nav>

        {/* Mobile Header (Top) */}
        <div className="md:hidden bg-white border-b border-amber-200/70 p-3 flex justify-between items-center sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-100 text-red-700 rounded-full flex items-center justify-center">
              <UserIcon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-800 leading-tight">{user ? user.name : 'Khách'}</div>
              <div className="text-[10px] text-slate-500">{user ? user.role : 'Chỉ xem'}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={togglePetals}
              className="px-2.5 py-2 text-[11px] font-medium text-red-700 bg-red-50 border border-red-200/70 rounded-lg"
              title="Bật/tắt hiệu ứng hoa rơi"
            >
              🌸 Hoa xuân: {showPetals ? 'Bật' : 'Tắt'}
            </button>
            <button 
              onClick={handleLogout}
              className="p-2 text-slate-500 hover:text-red-600 bg-slate-50 rounded-lg"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-4 md:p-8 pb-24 md:pb-8">
          <Routes>
            <Route path="/" element={<ScheduleView user={user} />} />
            {!isGuest && (
              <>
                <Route path="/leave" element={<LeaveRequests user={user} />} />
                <Route path="/announcements" element={<Announcements user={user} />} />
                <Route path="/employees" element={<EmployeeList role={currentRole} />} />
                <Route path="/guide" element={<Guide />} />
                <Route path="/settings" element={<Settings role={currentRole} user={user} />} />
              </>
            )}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
