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
    const colors = ['#ef4444', '#fb7185', '#f43f5e', '#facc15', '#fbbf24'];
    return Array.from({ length: 28 }, (_, i) => ({
      left: (i * 53 + 7) % 100,
      size: 12 + ((i * 7) % 11),
      delay: -((i * 1.37) % 14),
      duration: 10 + ((i * 1.9) % 7),
      sway: ((i % 5) - 2) * 36,
      color: colors[i % colors.length],
      opacity: 0.7 + ((i * 13) % 26) / 100
    }));
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden" aria-hidden="true">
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

  useEffect(() => {
    fetch('/api/employees')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setEmployees(data);
      })
      .catch(() => {});

    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        setShowLogin(false);
      } catch {
        localStorage.removeItem('user');
      }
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
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: loginCode.trim(),
          password: password.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Đăng nhập thất bại!');
        return;
      }

      let normalizedRole: Role = 'Nhân viên';
      const roleLower = String(data.role || '').toLowerCase();
      if (roleLower === 'admin') normalizedRole = 'Admin';
      else if (roleLower === 'tổ trưởng') normalizedRole = 'Tổ trưởng';

      const userWithNormalizedRole: User = {
        id: data.id,
        code: data.code,
        name: data.name,
        department: data.department,
        role: normalizedRole
      };

      setUser(userWithNormalizedRole);
      setIsGuest(false);
      setShowLogin(false);
      localStorage.removeItem('isGuest');
      localStorage.setItem('user', JSON.stringify(userWithNormalizedRole));
    } catch (err) {
      setError('Lỗi kết nối máy chủ.');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setIsGuest(false);
    setShowLogin(true);
    setLoginCode('');
    setPassword('');
    setError('');
    localStorage.remove
