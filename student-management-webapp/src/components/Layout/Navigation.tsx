import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navigation: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <nav className="nav">
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          학생 관리 시스템
        </Link>
        
        <button className="mobile-nav-toggle" onClick={toggleMenu}>
          ☰
        </button>
        
        <ul className={`nav-links ${isOpen ? 'open' : ''}`}>
          <li>
            <Link
              to="/"
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              학생 목록
            </Link>
          </li>
          <li>
            <Link
              to="/calendar"
              className={`nav-link ${isActive('/calendar') ? 'active' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              수업 캘린더
            </Link>
          </li>
          <li>
            <Link
              to="/student/new"
              className={`nav-link ${isActive('/student/new') ? 'active' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              학생 등록
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;