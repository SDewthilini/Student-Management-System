using System.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using StudentMgmtApi.Models;

namespace StudentMgmtApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StudentsController : ControllerBase
    {
        private readonly string _connectionString;

        public StudentsController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

    
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Student>>> GetStudents()
        {
            var students = new List<Student>();

            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[GetAllStudents]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            await conn.OpenAsync();
            await using var reader = await cmd.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
               
                DateTime dob = reader.GetDateTime(4);
                students.Add(new Student
                {
                    StudentId = reader.GetInt32(0),
                    StudentCode = reader.GetString(1),
                    FullName = reader.GetString(2),
                    Email = reader.GetString(3),
                    DateOfBirth = DateOnly.FromDateTime(dob)
                });
            }

            return Ok(students);
        }

        
        [HttpPost]
        public async Task<ActionResult<Student>> CreateStudent(Student student)
        {
            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[InsertStudent]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.AddWithValue("@StudentCode", student.StudentCode.Trim());
            cmd.Parameters.AddWithValue("@FullName", student.FullName.Trim());
            cmd.Parameters.AddWithValue("@Email", student.Email.Trim());
            cmd.Parameters.AddWithValue("@DateOfBirth", student.DateOfBirth.ToDateTime(TimeOnly.MinValue));

            await conn.OpenAsync();
            student.StudentId = (int)(await cmd.ExecuteScalarAsync())!;

            return CreatedAtAction(nameof(GetStudents), new { id = student.StudentId }, student);
        }

        
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateStudent(int id, Student student)
        {
            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[UpdateStudentById]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.AddWithValue("@StudentId", id);
            cmd.Parameters.AddWithValue("@StudentCode", student.StudentCode.Trim());
            cmd.Parameters.AddWithValue("@FullName", student.FullName.Trim());
            cmd.Parameters.AddWithValue("@Email", student.Email.Trim());
            cmd.Parameters.AddWithValue("@DateOfBirth", student.DateOfBirth.ToDateTime(TimeOnly.MinValue));

            await conn.OpenAsync();
            int affectedRows = (int)(await cmd.ExecuteScalarAsync())!;

            if (affectedRows == 0)
                return NotFound();

            return NoContent();
        }

        
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteStudent(int id)
        {
            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[DeleteStudentById]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.AddWithValue("@StudentId", id);

            await conn.OpenAsync();
            int affectedRows = (int)(await cmd.ExecuteScalarAsync())!;

            if (affectedRows == 0)
                return NotFound();

            return NoContent();
        }
    }
}