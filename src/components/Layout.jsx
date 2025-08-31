import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logout } from '../services/auth';
import './Layout.css';

const Layout = ({ children, title, breadcrumbs = [] }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const navigation = [
    { name: 'Centers', path: '/centers', icon: '🏫' },
    { name: 'Payments', path: '/payments', icon: '💰' },
    { name: 'Analytics', path: '/analytics', icon: '📈' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
        </div>
        <ul className="nav-list">
          {navigation.map((item) => (
            <li key={item.path}>
              <Link 
                to={item.path} 
                className={location.pathname === item.path ? 'nav-link active' : 'nav-link'}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </nav>

      <main className="main-content">
        <header className="header">
          <h1>{title}</h1>
          {breadcrumbs.length > 0 && (
            <nav className="breadcrumbs">
              {breadcrumbs.map((crumb, index) => (
                <span key={index}>
                  {crumb.href ? (
                    <Link to={crumb.href}>{crumb.name}</Link>
                  ) : (
                    crumb.name
                  )}
                  {index < breadcrumbs.length - 1 && ' / '}
                </span>
              ))}
            </nav>
          )}
        </header>
        <div className="content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;