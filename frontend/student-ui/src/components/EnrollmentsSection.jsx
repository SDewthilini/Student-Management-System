import { useState } from "react";
import { createEnrollment, updateEnrollment, deleteEnrollment } from "../api/api";
import DeleteConfirmDialog from "./DeleteConfirmDialog";

export default function EnrollmentsSection({ enrollments, students, courses, onRefresh }) {
    const [form, setForm] = useState({
        studentId: "",
        courseId: "",
        academicYear: "2026/2027",
        status: "Active",
    });
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");
    const [enrollmentToDelete, setEnrollmentToDelete] = useState(null);


    const handleEdit = (item) => {
        setEditingId(item.enrollmentId);
        setForm({
            studentId: item.studentId,
            courseId: item.courseId,
            academicYear: item.academicYear,
            status: item.status,
        });
        setError("");
    };

    const resetForm = () => {
        setEditingId(null);
        setForm({ studentId: "", courseId: "", academicYear: "2026/2027", status: "Active" });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const payload = {
            studentId: Number(form.studentId),
            courseId: Number(form.courseId),
            academicYear: form.academicYear.trim(),
            status: form.status,
        };

        try {
            if (editingId) {
                await updateEnrollment(editingId, { enrollmentId: editingId, ...payload });
            } else {
                await createEnrollment(payload);
            }
            resetForm();
            onRefresh();
        } catch (err) {
            setError(err.message);
        }
    };


    const handleDelete = async () => {
        try {
            await deleteEnrollment(enrollmentToDelete.enrollmentId);
            setEnrollmentToDelete(null);
            onRefresh();
        } catch (err) {
            setError(err.message);
            setEnrollmentToDelete(null);
        }
    };

    return (
        <div className="section-box">
            <h2>Course Enrollments</h2>
            {error && <p className="error-msg">{error}</p>}

            <form onSubmit={handleSubmit} className="crud-form">
                <select
                    value={form.studentId}
                    onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                    required
                >
                    <option value="">-- Select Student --</option>
                    {students.map((s) => (
                        <option key={s.studentId} value={s.studentId}>
                            {s.studentCode} - {s.fullName}
                        </option>
                    ))}
                </select>

                <select
                    value={form.courseId}
                    onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                    required
                >
                    <option value="">-- Select Course --</option>
                    {courses.map((c) => (
                        <option key={c.courseId} value={c.courseId}>
                            {c.courseCode} - {c.courseName}
                        </option>
                    ))}
                </select>

                <input
                    type="text"
                    placeholder="Academic Year (e.g. 2026/2027)"
                    value={form.academicYear}
                    onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                    required
                />

                <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="Dropped">Dropped</option>
                </select>

                <button type="submit">{editingId ? "Update Enrollment" : "Enroll Student"}</button>
                {editingId && (
                    <button type="button" className="btn-secondary" onClick={resetForm}>
                        Cancel
                    </button>
                )}
            </form>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Course</th>
                        <th>Academic Year</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {enrollments.length === 0 ? (
                        <tr>
                            <td colSpan="5">No enrollments recorded yet.</td>
                        </tr>
                    ) : (
                        enrollments.map((item) => (
                            <tr key={item.enrollmentId}>
                                <td>
                                    {item.studentCode} - {item.studentName}
                                </td>
                                <td>
                                    {item.courseCode} - {item.courseName}
                                </td>
                                <td>{item.academicYear}</td>
                                <td>{item.status}</td>
                                <td>
                                    <button className="btn-small" onClick={() => handleEdit(item)}>
                                        Edit
                                    </button>
                                    <button
                                        className="btn-small btn-danger"
                                        onClick={() => setEnrollmentToDelete(item)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
            {enrollmentToDelete && (
                <DeleteConfirmDialog
                    title="Remove this enrollment?"
                    message={`This will remove ${enrollmentToDelete.studentName}'s enrollment in ${enrollmentToDelete.courseName}.`}
                    onCancel={() => setEnrollmentToDelete(null)}
                    onConfirm={handleDelete}
                />
            )}
        </div>
    );
}
