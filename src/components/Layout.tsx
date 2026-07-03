import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Layout() {
  const { username, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <h1>Edu English</h1>
          <p>Admin Panel</p>
        </div>
        <nav className="nav">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/topics">Topics</NavLink>
          <NavLink to="/change-password">Parolni o'zgartirish</NavLink>
        </nav>
        <div className="sidebar-footer">
          <p className="sidebar-user">{username}</p>
          <button className="btn btn-secondary sidebar-logout" type="button" onClick={logout}>
            Chiqish
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
