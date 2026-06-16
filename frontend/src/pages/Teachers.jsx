import { useEffect, useState } from "react";
import axios from "axios";

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [newTeacher, setNewTeacher] = useState({
    name: "",
    subject: "",
    classes: "",
  });

  const API_URL =
    "http://54.153.225.50:5000/api/teachers";

  // Load Teachers
  const fetchTeachers = async () => {
    try {
      const response =
        await axios.get(API_URL);

      const formattedTeachers =
        response.data.map((teacher) => ({
          id: teacher.id,
          name: teacher.name,
          subject: teacher.subject,
          classes:
            teacher.assigned_classes,
        }));

      setTeachers(formattedTeachers);
    } catch (error) {
      console.error(error);
      alert("Failed to load teachers");
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // Add or Update Teacher
  const saveTeacher = async () => {
    if (
      !newTeacher.name ||
      !newTeacher.subject ||
      !newTeacher.classes
    ) {
      alert("Please fill all fields");
      return;
    }

    try {
      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          newTeacher
        );
      } else {
        await axios.post(
          API_URL,
          newTeacher
        );
      }

      await fetchTeachers();

      setNewTeacher({
        name: "",
        subject: "",
        classes: "",
      });

      setEditingId(null);
      setShowForm(false);
    } catch (error) {
      console.error(error);
      alert("Failed to save teacher");
    }
  };

  // Delete Teacher
  const deleteTeacher = async (id) => {
    const confirmed = window.confirm(
      "Delete this teacher?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/${id}`
      );

      await fetchTeachers();
    } catch (error) {
      console.error(error);
      alert("Failed to delete teacher");
    }
  };

  const handleEdit = (teacher) => {
    setEditingId(teacher.id);

    setNewTeacher({
      name: teacher.name,
      subject: teacher.subject,
      classes: teacher.classes,
    });

    setShowForm(true);
  };

  const filteredTeachers =
    teachers.filter((teacher) =>
      teacher.name
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  return (
    <div>
      <div className="page-header">
        <h2>Teachers</h2>

        <button
          className="primary-btn"
          onClick={() => {
            setEditingId(null);

            setNewTeacher({
              name: "",
              subject: "",
              classes: "",
            });

            setShowForm(true);
          }}
        >
          + Add Teacher
        </button>
      </div>

      <input
        type="text"
        placeholder="Search teacher..."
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
                ? "Edit Teacher"
                : "Add Teacher"}
            </h3>

            <input
              type="text"
              placeholder="Teacher Name"
              value={newTeacher.name}
              onChange={(e) =>
                setNewTeacher({
                  ...newTeacher,
                  name: e.target.value,
                })
              }
            />

            <input
              type="text"
              placeholder="Subject"
              value={newTeacher.subject}
              onChange={(e) =>
                setNewTeacher({
                  ...newTeacher,
                  subject: e.target.value,
                })
              }
            />

            <input
              type="text"
              placeholder="Assigned Classes"
              value={newTeacher.classes}
              onChange={(e) =>
                setNewTeacher({
                  ...newTeacher,
                  classes: e.target.value,
                })
              }
            />

            <div className="form-actions">
              <button
                className="primary-btn"
                onClick={saveTeacher}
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
              <th>Teacher Name</th>
              <th>Subject</th>
              <th>Assigned Classes</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredTeachers.map(
              (teacher) => (
                <tr key={teacher.id}>
                  <td>{teacher.id}</td>
                  <td>{teacher.name}</td>
                  <td>{teacher.subject}</td>
                  <td>{teacher.classes}</td>

                  <td>
                    <button
                      className="edit-btn"
                      onClick={() =>
                        handleEdit(
                          teacher
                        )
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() =>
                        deleteTeacher(
                          teacher.id
                        )
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Teachers;