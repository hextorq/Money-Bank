import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import AddTransaction from "../Components/AddNewTrans";
import { logout } from "../api/auth";
import ExportPdf from "./Exportpdf";

function Navbar() {
  const navigate = useNavigate();
  const [showEdit, setShowEdit] = useState(false);
  // Remembered, so it stays the same when you change pages
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("sidebar-collapsed") === "true"
  );

  const toggle = () => {
    localStorage.setItem("sidebar-collapsed", String(!collapsed));
    setCollapsed(!collapsed);
  };

  return (
    <nav className={`navbar ${collapsed ? "navbar--collapsed" : ""}`}>
      <button
        type="button"
        className="nav-arrow"
        onClick={toggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? "›" : "‹"}
      </button>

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
        <li><Exportpdf /></li>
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