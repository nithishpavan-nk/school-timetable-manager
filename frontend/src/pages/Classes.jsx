import { useEffect, useState } from "react";
import axios from "axios";

function Classes() {
  const [classes, setClasses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [newClass, setNewClass] = useState({
    grade: "",
    section: "",
    strength: "",
  });

  const API_URL =
    "http://54.153.225.50:5000/api/classes";

  // Load Classes
  const fetchClasses = async () => {
    try {
      const response =
        await axios.get(API_URL);

      setClasses(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load classes");
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // Add or Update Class
  const saveClass = async () => {
    if (
      !newClass.grade ||
      !newClass.section ||
      !newClass.strength
    ) {
      alert("Please fill all fields");
      return;
    }

    try {
      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          newClass
        );
      } else {
        await axios.post(
          API_URL,
          newClass
        );
      }

      await fetchClasses();

      setNewClass({
        grade: "",
        section: "",
        strength: "",
      });

      setEditingId(null);
      setShowForm(false);
    } catch (error) {
      console.error(error);
      alert("Failed to save class");
    }
  };

  // Delete Class
  const deleteClass = async (id) => {
    const confirmed = window.confirm(
      "Delete this class?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/${id}`
      );

      await fetchClasses();
    } catch (error) {
      console.error(error);
      alert("Failed to delete class");
    }
  };

  const handleEdit = (cls) => {
    setEditingId(cls.id);

    setNewClass({
      grade: cls.grade,
      section: cls.section,
      strength: cls.strength,
    });

    setShowForm(true);
  };

  const filteredClasses =
    classes.filter((cls) =>
      `${cls.grade} ${cls.section}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  return (
    <div>
      <div className="page-header">
        <h2>Classes</h2>

        <button
          className="primary-btn"
          onClick={() => {
            setEditingId(null);

            setNewClass({
              grade: "",
              section: "",
              strength: "",
            });

            setShowForm(true);
          }}
        >
          + Add Class
        </button>
      </div>

      <input
        type="text"
        placeholder="Search class..."
        className="search-box"
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
      />

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>
              {editingId
                ? "Edit Class"
                : "Add Class"}
            </h3>

            <input
              type="text"
              placeholder="Grade"
              value={newClass.grade}
              onChange={(e) =>
                setNewClass({
                  ...newClass,
                  grade: e.target.value,
                })
              }
            />

            <input
              type="text"
              placeholder="Section"
              value={newClass.section}
              onChange={(e) =>
                setNewClass({
                  ...newClass,
                  section: e.target.value,
                })
              }
            />

            <input
              type="number"
              placeholder="Student Strength"
              value={newClass.strength}
              onChange={(e) =>
                setNewClass({
                  ...newClass,
                  strength: e.target.value,
                })
              }
            />

            <div className="form-actions">
              <button
                className="primary-btn"
                onClick={saveClass}
              >
                Save
              </button>

              <button
                className="cancel-btn"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Grade</th>
              <th>Section</th>
              <th>Strength</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredClasses.map((cls) => (
              <tr key={cls.id}>
                <td>{cls.id}</td>
                <td>{cls.grade}</td>
                <td>{cls.section}</td>
                <td>{cls.strength}</td>

                <td>
                  <button
                    className="edit-btn"
                    onClick={() =>
                      handleEdit(cls)
                    }
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      deleteClass(cls.id)
                    }
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Classes;