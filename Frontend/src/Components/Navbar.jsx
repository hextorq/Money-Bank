import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import AddTransaction from "../Components/AddNewTrans";
import { logout } from "../api/auth";

function Navbar() {
  const navigate = useNavigate();
  const [showEdit, setShowEdit] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Collapse 5 seconds after the mouse leaves
  useEffect(() => {
    if (hovered || showEdit) return;
    const timer = setTimeout(() => setCollapsed(true), 5000);
    return () => clearTimeout(timer);
  }, [hovered, showEdit]);

  const open = () => {
    setHovered(true);
    setCollapsed(false);
  };

  return (
    <nav
      className={`navbar ${collapsed ? "navbar--collapsed" : ""}`}
      onMouseEnter={open}
      onMouseLeave={() => setHovered(false)}
    >
      {collapsed && (
        <button type="button" className="nav-toggle" onClick={open}
          aria-label="Open sidebar">
          ☰
        </button>
      )}

      <Link to="/home" className="logo">
        Money & Monkey
      </Link>

      <button
        className="nav-add-button"
        type="button"
        onClick={() => setShowEdit(true)}
      >
        + Add Transaction
      </button>

      {showEdit && (
        <AddTransaction mode="add" onClose={() => setShowEdit(false)} />
      )}

      <ul className="nav-links">
        <li><NavLink to="/home">Home</NavLink></li>
        <li><NavLink to="/workspace">WorkSpace</NavLink></li>
        <li>
          <button
            type="button"
            className="nav-add-button"
            onClick={() => {
              logout();
              navigate("/signin", { replace: true });
            }}
          >
            Log out
          </button>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;