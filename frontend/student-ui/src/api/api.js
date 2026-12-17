const BASE_URL = "http://localhost:5224/api";


async function request(endpoint, options = {}) {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Request failed");
    }


    if (response.status === 204) return null;
    return response.json();
}


export const getCourses = () => request("/courses");
export const createCourse = (data) =>
    request("/courses", { method: "POST", body: JSON.stringify(data) });
export const updateCourse = (id, data) =>
    request(`/courses/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteCourse = (id) =>
    request(`/courses/${id}`, { method: "DELETE" });


export const getStudents = () => request("/students");
export const createStudent = (data) =>
    request("/students", { method: "POST", body: JSON.stringify(data) });
export const updateStudent = (id, data) =>
    request(`/students/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteStudent = (id) =>
    request(`/students/${id}`, { method: "DELETE" });


export const getEnrollments = () => request("/enrollments");
export const createEnrollment = (data) =>
    request("/enrollments", { method: "POST", body: JSON.stringify(data) });
export const updateEnrollment = (id, data) =>
    request(`/enrollments/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteEnrollment = (id) =>
    request(`/enrollments/${id}`, { method: "DELETE" });