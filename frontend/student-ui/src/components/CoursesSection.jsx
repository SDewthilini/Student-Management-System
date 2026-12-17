import { useState } from "react";
import { createCourse, updateCourse, deleteCourse } from "../api/api";
import DeleteConfirmDialog from "./DeleteConfirmDialog";

export default function CoursesSection({ courses, onRefresh }) {
    const [form, setForm] = useState({
        courseCode: "",
        courseName: "",
        durationMonths: "",
    });
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");
    const [courseToDelete, setCourseToDelete] = useState(null);

    const handleEdit = (course) => {
        setEditingId(course.courseId);
        setForm({
            courseCode: course.courseCode,
            courseName: course.courseName,
            durationMonths: course.durationMonths,
        });
        setError("");
    };

    const resetForm = () => {
        setEditingId(null);
        setForm({ courseCode: "", courseName: "", durationMonths: "" });
        setError("");
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const payload = {
            courseCode: form.courseCode.trim(),
            courseName: form.courseName.trim(),
            durationMonths: Number(form.durationMonths),
        };

        try {
            if (editingId) {
                await updateCourse(editingId, { courseId: editingId, ...payload });
            } else {
                await createCourse(payload);
            }
            resetForm();
            onRefresh();
        } catch (err) {
            setError(err.message);
        }
    };


    const handleDelete = async () => {
        try {
            await deleteCourse(courseToDelete.courseId);
            setCourseToDelete(null);
            onRefresh();
        } catch (err) {
            setError(err.message);
            setCourseToDelete(null);
        }
    };

    return (
        <div className="section-box">
            <h2>Manage Courses</h2>
            {error && <p className="error-msg">{error}</p>}

            <form onSubmit={handleSubmit} className="crud-form">
                <input
                    type="text"
                    placeholder="Course Code (e.g. CS101)"
                    value={form.courseCode}
                    onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
                    required
                />
                <input
                    type="text"
                    placeholder="Course Name"
                    value={form.courseName}
                    onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                    required
                />
                <input
                    type="number"
                    placeholder="Duration (Months)"
                    min="1"
                    value={form.durationMonths}
                    onChange={(e) => setForm({ ...form, durationMonths: e.target.value })}
                    required
                />
                <button type="submit">{editingId ? "Update Course" : "Add Course"}</button>
                {editingId && (
                    <button type="button" className="btn-secondary" onClick={resetForm}>
                        Cancel
                    </button>
                )}
            </form>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>Code</th>
                        <th>Course Name</th>
                        <th>Duration (Months)</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {courses.length === 0 ? (
                        <tr>
                            <td colSpan="4">No courses found.</td>
                        </tr>
                    ) : (
                        courses.map((c) => (
                            <tr key={c.courseId}>
                                <td>{c.courseCode}</td>
                                <td>{c.courseName}</td>
                                <td>{c.durationMonths}</td>
                                <td>
                                    <button className="btn-small" onClick={() => handleEdit(c)}>
                                        Edit
                                    </button>
                                    <button
                                        className="btn-small btn-danger"
                                        onClick={() => setCourseToDelete(c)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
            {courseToDelete && (
                <DeleteConfirmDialog
                    title="Delete this course?"
                    message={`This will permanently remove ${courseToDelete.courseName} (${courseToDelete.courseCode}) and its related enrollments.`}
                    onCancel={() => setCourseToDelete(null)}
                    onConfirm={handleDelete}
                />
            )}
        </div>
    );
}
