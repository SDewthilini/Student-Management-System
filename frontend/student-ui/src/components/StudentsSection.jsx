import { useState } from "react";
import { createStudent, updateStudent, deleteStudent } from "../api/api";
import DeleteConfirmDialog from "./DeleteConfirmDialog";

export default function StudentsSection({ students, onRefresh }) {
    const [form, setForm] = useState({
        studentCode: "",
        fullName: "",
        email: "",
        dateOfBirth: "",
    });
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");
    const [studentToDelete, setStudentToDelete] = useState(null);



    const handleEdit = (student) => {
        setEditingId(student.studentId);
        setForm({
            studentCode: student.studentCode,
            fullName: student.fullName,
            email: student.email,
            dateOfBirth: student.dateOfBirth,
        });
        setError("");
    };

    const resetForm = () => {
        setEditingId(null);
        setForm({ studentCode: "", fullName: "", email: "", dateOfBirth: "" });
        setError("");
    };



    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const payload = {
            studentCode: form.studentCode.trim(),
            fullName: form.fullName.trim(),
            email: form.email.trim(),
            dateOfBirth: form.dateOfBirth,
        };

        try {
            if (editingId) {
                await updateStudent(editingId, { studentId: editingId, ...payload });
            } else {
                await createStudent(payload);
            }
            resetForm();
            onRefresh();
        } catch (err) {
            setError(err.message);
        }
    };



    const handleDelete = async () => {
        try {
            await deleteStudent(studentToDelete.studentId);
            setStudentToDelete(null);
            onRefresh();
        } catch (err) {
            setError(err.message);
            setStudentToDelete(null);
        }
    };

    return (
        <div className="section-box">
            <h2>Manage Students</h2>
            {error && <p className="error-msg">{error}</p>}

            <form onSubmit={handleSubmit} className="crud-form">
                <input
                    type="text"
                    placeholder="Student ID (e.g. STU001)"
                    value={form.studentCode}
                    onChange={(e) => setForm({ ...form, studentCode: e.target.value })}
                    required
                />
                <input
                    type="text"
                    placeholder="Full Name"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    required
                />
                <input
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                />
                <input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                    required
                />
                <button type="submit">{editingId ? "Update Student" : "Add Student"}</button>
                {editingId && (
                    <button type="button" className="btn-secondary" onClick={resetForm}>
                        Cancel
                    </button>
                )}
            </form>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>Student Code</th>
                        <th>Full Name</th>
                        <th>Email</th>
                        <th>Date of Birth</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {students.length === 0 ? (
                        <tr>
                            <td colSpan="5">No students registered yet.</td>
                        </tr>
                    ) : (
                        students.map((s) => (
                            <tr key={s.studentId}>
                                <td>{s.studentCode}</td>
                                <td>{s.fullName}</td>
                                <td>{s.email}</td>
                                <td>{s.dateOfBirth}</td>
                                <td>
                                    <button className="btn-small" onClick={() => handleEdit(s)}>
                                        Edit
                                    </button>
                                    <button
                                        className="btn-small btn-danger"
                                        onClick={() => setStudentToDelete(s)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
            {studentToDelete && (
                <DeleteConfirmDialog
                    title="Delete this student?"
                    message={`This will permanently remove ${studentToDelete.fullName} (${studentToDelete.studentCode}) from the student records.`}
                    onCancel={() => setStudentToDelete(null)}
                    onConfirm={handleDelete}
                />
            )}
        </div>
    );
}
