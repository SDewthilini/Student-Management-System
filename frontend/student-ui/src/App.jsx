import { useEffect, useState } from "react";
import { getCourses, getStudents, getEnrollments } from "./api/api";
import StudentsSection from "./components/StudentsSection";
import CoursesSection from "./components/CoursesSection";
import EnrollmentsSection from "./components/EnrollmentsSection";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("students");
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAllData = async () => {
    try {
      const [studentsData, coursesData, enrollmentsData] = await Promise.all([
        getStudents(),
        getCourses(),
        getEnrollments(),
      ]);
      setStudents(studentsData);
      setCourses(coursesData);
      setEnrollments(enrollmentsData);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  return (
    <div className="container">
      <header className="top-bar">
        <h1>Student Management System</h1>
        <nav className="tab-nav">
          <button
            className={activeTab === "students" ? "tab active" : "tab"}
            onClick={() => setActiveTab("students")}
          >
            Students
          </button>
          <button
            className={activeTab === "courses" ? "tab active" : "tab"}
            onClick={() => setActiveTab("courses")}
          >
            Courses
          </button>
          <button
            className={activeTab === "enrollments" ? "tab active" : "tab"}
            onClick={() => setActiveTab("enrollments")}
          >
            Enrollments
          </button>
        </nav>
      </header>

      {loading ? (
        <p>Loading records...</p>
      ) : (
        <main>
          <section className="totals-panel" aria-label="Record totals">
            <div className="totals-heading">
              <div>
                <h2>Totals</h2>
              </div>
              <span className="totals-period">ALL RECORDS</span>
            </div>
            <div className="totals-chart">
              {[
                { label: "Students", value: students.length, color: "students-bar" },
                { label: "Courses", value: courses.length, color: "courses-bar" },
                { label: "Enrollments", value: enrollments.length, color: "enrollments-bar" },
              ].map((item) => {
                const maxValue = Math.max(students.length, courses.length, enrollments.length, 1);
                const width = item.value === 0 ? 0 : Math.max((item.value / maxValue) * 100, 4);
                return (
                  <div className="total-row" key={item.label}>
                    <div className="total-row-label"><span>{item.label}</span><strong>{item.value}</strong></div>
                    <div className="total-track" role="img" aria-label={`${item.label}: ${item.value}`}>
                      <span className={`total-fill ${item.color}`} style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          {activeTab === "students" && (
            <StudentsSection students={students} onRefresh={loadAllData} />
          )}
          {activeTab === "courses" && (
            <CoursesSection courses={courses} onRefresh={loadAllData} />
          )}
          {activeTab === "enrollments" && (
            <EnrollmentsSection
              enrollments={enrollments}
              students={students}
              courses={courses}
              onRefresh={loadAllData}
            />
          )}
        </main>
      )}
    </div>
  );
}

export default App;
