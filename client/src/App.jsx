import { useEffect, useState } from 'react';
import { api, setToken } from './api.js';
import Login from './pages/Login.jsx';
import Products from './pages/Products.jsx';
import Customers from './pages/Customers.jsx';
import Stock from './pages/Stock.jsx';
import Billing from './pages/Billing.jsx';
import Reports from './pages/Reports.jsx';

// To add a module: create a page and add one line here.
const PAGES = [
  { name: 'Products', Page: Products },
  { name: 'Customers', Page: Customers },
  { name: 'Stock', Page: Stock },
  { name: 'Billing', Page: Billing },
  { name: 'Reports', Page: Reports, adminOnly: true },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [active, setActive] = useState('Products');

  const leave = () => { setToken(null); setUser(null); setActive('Products'); };
  useEffect(() => {
    window.addEventListener('session-expired', leave);
    return () => window.removeEventListener('session-expired', leave);
  }, []);

  if (!user) return <Login onLogin={(u) => { setToken(u.token); setUser(u); }} />;

  const pages = PAGES.filter((p) => !p.adminOnly || user.role === 'admin');
  const { Page } = pages.find((p) => p.name === active) || pages[0];
  const logout = () => api('/auth/logout', { method: 'POST' }).catch(() => {}).finally(leave);

  return (
    <>
      <header>
        <strong>Shop Inventory &amp; Billing Manager</strong>
        <nav>{pages.map((p) => <button key={p.name} id={`nav-${p.name}`} className={p.name === active ? 'active' : ''} onClick={() => setActive(p.name)}>{p.name}</button>)}</nav>
        <span><span id="who">{`${user.username} (${user.role})`}</span> <button id="logout" onClick={logout}>Log out</button></span>
      </header>
      <main><Page user={user} /></main>
    </>
  );
}
