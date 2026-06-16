import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <div className="sidebar">
      <div className="logo">NP</div>

      <h2>Timetable</h2>

      <nav>
        <Link to="/">Dashboard</Link>
        <Link to="/teachers">Teachers</Link>
        <Link to="/classes">Classes</Link>
        <Link to="/subjects">Subjects</Link>
        <Link to="/timetable">Timetable</Link>
      </nav>
    </div>
  );
}

export default Sidebar;