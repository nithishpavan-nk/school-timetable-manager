import { useEffect, useState } from "react";
import axios from "axios";

function Timetable() {
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ];

  const periods = [1, 2, 3, 4, 5, 6, 7, 8];

  const [selectedClass, setSelectedClass] =
    useState("");

  const [timetables, setTimetables] =
    useState({});

  // Load Subjects, Teachers, Classes
  useEffect(() => {
    loadMasterData();
  }, []);

  const loadMasterData = async () => {
    try {
      const [
        subjectsRes,
        teachersRes,
        classesRes,
      ] = await Promise.all([
        axios.get(
          "http://54.153.225.50:5000/api/subjects"
        ),
        axios.get(
          "http://54.153.225.50:5000/api/teachers"
        ),
        axios.get(
          "http://54.153.225.50:5000/api/classes"
        ),
      ]);

      setSubjects(
        subjectsRes.data.map((subject) => ({
          id: subject.id,
          name: subject.name,
          periodsPerWeek:
            subject.periods_per_week,
        }))
      );

      setTeachers(
        teachersRes.data.map(
          (teacher) => teacher.name
        )
      );

      setClasses(
        classesRes.data.map(
          (cls) =>
            `${cls.grade}-${cls.section}`
        )
      );
    } catch (error) {
      console.error(error);
      alert(
        "Failed to load timetable data"
      );
    }
  };

  // Set first class automatically
  useEffect(() => {
    if (
      !selectedClass &&
      classes.length > 0
    ) {
      setSelectedClass(classes[0]);
    }
  }, [classes, selectedClass]);

  // Load timetable when class changes
  useEffect(() => {
    if (selectedClass) {
      loadTimetable(selectedClass);
    }
  }, [selectedClass]);

  const loadTimetable = async (
    className
  ) => {
    try {
      const response =
        await axios.get(
          `http://54.153.225.50:5000/api/timetable/${encodeURIComponent(
            className
          )}`
        );

      const timetable = {};

      response.data.forEach((slot) => {
        const key =
          `${slot.day}-${slot.period}`;

        timetable[key] = {
          subject: slot.subject,
          teacher: slot.teacher,
        };
      });

      setTimetables((prev) => ({
        ...prev,
        [className]: timetable,
      }));
    } catch (error) {
      console.error(error);
    }
  };

  const getSubjectLimit = (
    subjectName
  ) => {
    const subject = subjects.find(
      (s) => s.name === subjectName
    );

    return subject?.periodsPerWeek || 0;
  };

  const handleChange = (
    day,
    period,
    field,
    value
  ) => {
    const key = `${day}-${period}`;

    // Teacher Conflict Detection
    if (field === "teacher" && value) {
      for (const className in timetables) {
        if (className === selectedClass)
          continue;

        const slot =
          timetables[className]?.[key];

        if (slot?.teacher === value) {
          alert(
            `⚠ ${value} is already assigned to ${className} on ${day} Period ${period}`
          );
          return;
        }
      }
    }

    // Subject Weekly Limit Validation
    if (field === "subject" && value) {
      const currentClassTable =
        timetables[selectedClass] || {};

      let count = 0;

      Object.values(
        currentClassTable
      ).forEach((slot) => {
        if (slot?.subject === value) {
          count++;
        }
      });

      const limit =
        getSubjectLimit(value);

      if (count >= limit) {
        alert(
          `⚠ ${value} already reached its weekly limit (${limit})`
        );

        return;
      }
    }

    setTimetables((prev) => ({
      ...prev,

      [selectedClass]: {
        ...prev[selectedClass],

        [key]: {
          ...prev[selectedClass]?.[key],
          [field]: value,
        },
      },
    }));
  };

  const currentTimetable =
    timetables[selectedClass] || {};

  const saveTimetable = async () => {
    try {
      await axios.post(
        "http://54.153.225.50:5000/api/timetable/save",
        {
          className: selectedClass,
          timetable:
            timetables[selectedClass] ||
            {},
        }
      );

      alert(
        "✅ Timetable saved successfully"
      );
    } catch (error) {
      console.error(error);

      alert(
        "Failed to save timetable"
      );
    }
  };

  const resetTimetables = async () => {
    const confirmed =
      window.confirm(
        "Delete timetable for this class?"
      );

    if (!confirmed) return;

    try {
      await axios.delete(
        `http://54.153.225.50:5000/api/timetable/${encodeURIComponent(
          selectedClass
        )}`
      );

      setTimetables((prev) => ({
        ...prev,
        [selectedClass]: {},
      }));

      alert(
        "✅ Timetable reset successfully"
      );
    } catch (error) {
      console.error(error);

      alert(
        "Failed to reset timetable"
      );
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Timetable Builder</h2>

        <div
          style={{
            display: "flex",
            gap: "10px",
          }}
        >
          <button
            className="primary-btn"
            onClick={saveTimetable}
          >
            💾 Save Timetable
          </button>

          <button
            className="delete-btn"
            onClick={resetTimetables}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="settings-card">
        <label>Select Class</label>

        <select
          value={selectedClass}
          onChange={(e) =>
            setSelectedClass(
              e.target.value
            )
          }
        >
          {classes.map((cls) => (
            <option
              key={cls}
              value={cls}
            >
              {cls}
            </option>
          ))}
        </select>
      </div>

      <div className="table-container timetable-table">
        <table>
          <thead>
            <tr>
              <th>Period</th>

              {days.map((day) => (
                <th key={day}>
                  {day}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {periods.map((period) => (
              <tr key={period}>
                <td>
                  <strong>
                    {period === 5
                      ? "Lunch"
                      : `P${period}`}
                  </strong>
                </td>

                {days.map((day) => {
                  const key =
                    `${day}-${period}`;

                  if (period === 5) {
                    return (
                      <td key={day}>
                        🍽 Lunch
                      </td>
                    );
                  }

                  return (
                    <td key={key}>
                      <div className="slot-container">
                        <select
                          value={
                            currentTimetable[
                              key
                            ]?.subject ||
                            ""
                          }
                          onChange={(e) =>
                            handleChange(
                              day,
                              period,
                              "subject",
                              e.target.value
                            )
                          }
                        >
                          <option value="">
                            Select Subject
                          </option>

                          {subjects.map(
                            (subject) => (
                              <option
                                key={
                                  subject.id
                                }
                                value={
                                  subject.name
                                }
                              >
                                {
                                  subject.name
                                }
                              </option>
                            )
                          )}
                        </select>

                        <select
                          value={
                            currentTimetable[
                              key
                            ]?.teacher ||
                            ""
                          }
                          onChange={(e) =>
                            handleChange(
                              day,
                              period,
                              "teacher",
                              e.target.value
                            )
                          }
                        >
                          <option value="">
                            Select Teacher
                          </option>

                          {teachers.map(
                            (teacher) => (
                              <option
                                key={
                                  teacher
                                }
                                value={
                                  teacher
                                }
                              >
                                {
                                  teacher
                                }
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        style={{
          marginTop: "20px",
          background: "white",
          padding: "15px",
          borderRadius: "8px",
        }}
      >
        <h3>
          Current Class:{" "}
          {selectedClass}
        </h3>

        <pre>
          {JSON.stringify(
            currentTimetable,
            null,
            2
          )}
        </pre>
      </div>
    </div>
  );
}

export default Timetable;