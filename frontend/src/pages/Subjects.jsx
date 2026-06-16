import { useEffect, useState } from "react";
import axios from "axios";

function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [newSubject, setNewSubject] = useState({
    name: "",
    periodsPerWeek: "",
  });

  const API_URL =
    "http://54.153.225.50:5000/api/subjects";

  // Load Subjects
  const fetchSubjects = async () => {
    try {
      const response =
        await axios.get(API_URL);

      const formattedSubjects =
        response.data.map((subject) => ({
          id: subject.id,
          name: subject.name,
          periodsPerWeek:
            subject.periods_per_week,
        }));

      setSubjects(formattedSubjects);
    } catch (error) {
      console.error(error);
      alert("Failed to load subjects");
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // Add or Update Subject
  const saveSubject = async () => {
    if (
      !newSubject.name ||
      !newSubject.periodsPerWeek
    ) {
      alert("Please fill all fields");
      return;
    }

    try {
      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          newSubject
        );
      } else {
        await axios.post(
          API_URL,
          newSubject
        );
      }

      await fetchSubjects();

      setNewSubject({
        name: "",
        periodsPerWeek: "",
      });

      setEditingId(null);
      setShowForm(false);
    } catch (error) {
      console.error(error);
      alert("Failed to save subject");
    }
  };

  // Delete Subject
  const deleteSubject = async (id) => {
    const confirmed = window.confirm(
      "Delete this subject?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/${id}`
      );

      await fetchSubjects();
    } catch (error) {
      console.error(error);
      alert("Failed to delete subject");
    }
  };

  const handleEdit = (subject) => {
    setEditingId(subject.id);

    setNewSubject({
      name: subject.name,
      periodsPerWeek:
        subject.periodsPerWeek,
    });

    setShowForm(true);
  };

  const filteredSubjects =
    subjects.filter((subject) =>
      subject.name
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  return (
    <div>
      <div className="page-header">
        <h2>Subjects</h2>

        <button
          className="primary-btn"
          onClick={() => {
            setEditingId(null);

            setNewSubject({
              name: "",
              periodsPerWeek: "",
            });

            setShowForm(true);
          }}
        >
          + Add Subject
        </button>
      </div>

      <input
        type="text"
        placeholder="Search subject..."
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
                ? "Edit Subject"
                : "Add Subject"}
            </h3>

            <input
              type="text"
              placeholder="Subject Name"
              value={newSubject.name}
              onChange={(e) =>
                setNewSubject({
                  ...newSubject,
                  name: e.target.value,
                })
              }
            />

            <input
              type="number"
              placeholder="Periods Per Week"
              value={newSubject.periodsPerWeek}
              onChange={(e) =>
                setNewSubject({
                  ...newSubject,
                  periodsPerWeek:
                    e.target.value,
                })
              }
            />

            <div className="form-actions">
              <button
                className="primary-btn"
                onClick={saveSubject}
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
              <th>Subject Name</th>
              <th>Periods / Week</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredSubjects.map(
              (subject) => (
                <tr key={subject.id}>
                  <td>{subject.id}</td>
                  <td>{subject.name}</td>
                  <td>
                    {
                      subject.periodsPerWeek
                    }
                  </td>

                  <td>
                    <button
                      className="edit-btn"
                      onClick={() =>
                        handleEdit(subject)
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() =>
                        deleteSubject(
                          subject.id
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

export default Subjects;