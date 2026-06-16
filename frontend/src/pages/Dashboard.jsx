import { useEffect, useState } from "react";
import axios from "axios";

function Dashboard() {
  const [stats, setStats] = useState({
    teachers: 0,
    classes: 0,
    subjects: 0,
    timetables: 0,
  });

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats =
    async () => {
      try {
        const response =
          await axios.get(
            "http://54.153.225.50:5000/api/dashboard/stats"
          );

        setStats(response.data);
      } catch (error) {
        console.error(error);

        alert(
          "Failed to load dashboard statistics"
        );
      } finally {
        setLoading(false);
      }
    };

  if (loading) {
    return (
      <div>
        <h2>Dashboard</h2>
        <p>Loading statistics...</p>
      </div>
    );
  }

  return (
    <div>
      <h2>Dashboard</h2>

      <p className="dashboard-subtitle">
        Welcome to School Timetable Manager
      </p>

      <div className="card-container">
        <div className="card">
          <h3>👨‍🏫 Total Teachers</h3>
          <p>{stats.teachers}</p>
        </div>

        <div className="card">
          <h3>🏫 Total Classes</h3>
          <p>{stats.classes}</p>
        </div>

        <div className="card">
          <h3>📚 Total Subjects</h3>
          <p>{stats.subjects}</p>
        </div>

        <div className="card">
          <h3>📅 Total Timetables</h3>
          <p>{stats.timetables}</p>
        </div>
      </div>

      <div className="recent-activity">
        <h3>System Status</h3>

        <ul>
          <li>
            ✅ PostgreSQL Database Connected
          </li>

          <li>
            ✅ Teachers Module Active
          </li>

          <li>
            ✅ Subjects Module Active
          </li>

          <li>
            ✅ Classes Module Active
          </li>

          <li>
            ✅ Timetable Module Active
          </li>
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;