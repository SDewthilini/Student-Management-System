using System.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using StudentMgmtApi.Models;

namespace StudentMgmtApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EnrollmentsController : ControllerBase
    {
        private readonly string _connectionString;

        public EnrollmentsController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetEnrollments()
        {
            var results = new List<object>();

            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[GetEnrollmentDetails]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            await conn.OpenAsync();
            await using var reader = await cmd.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                results.Add(new
                {
                    EnrollmentId = reader.GetInt32(0),
                    StudentId = reader.GetInt32(1),
                    StudentCode = reader.GetString(2),
                    StudentName = reader.GetString(3),
                    CourseId = reader.GetInt32(4),
                    CourseCode = reader.GetString(5),
                    CourseName = reader.GetString(6),
                    AcademicYear = reader.GetString(7),
                    Status = reader.GetString(8)
                });
            }

            return Ok(results);
        }

       
        [HttpPost]
        public async Task<ActionResult<Enrollment>> CreateEnrollment(Enrollment enrollment)
        {
            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[InsertEnrollment]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.AddWithValue("@StudentId", enrollment.StudentId);
            cmd.Parameters.AddWithValue("@CourseId", enrollment.CourseId);
            cmd.Parameters.AddWithValue("@AcademicYear", enrollment.AcademicYear.Trim());
            cmd.Parameters.AddWithValue("@Status", enrollment.Status.Trim());

            await conn.OpenAsync();
            int resultId = (int)(await cmd.ExecuteScalarAsync())!;

            
            if (resultId == -1)
                return BadRequest("Student is already enrolled in this course for the selected academic year.");

            enrollment.EnrollmentId = resultId;
            return Ok(enrollment);
        }

        
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEnrollment(int id, Enrollment enrollment)
        {
            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[UpdateEnrollmentById]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.AddWithValue("@EnrollmentId", id);
            cmd.Parameters.AddWithValue("@StudentId", enrollment.StudentId);
            cmd.Parameters.AddWithValue("@CourseId", enrollment.CourseId);
            cmd.Parameters.AddWithValue("@AcademicYear", enrollment.AcademicYear.Trim());
            cmd.Parameters.AddWithValue("@Status", enrollment.Status.Trim());

            await conn.OpenAsync();
            int affectedRows = (int)(await cmd.ExecuteScalarAsync())!;

            if (affectedRows == 0)
                return NotFound();

            return NoContent();
        }

        
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEnrollment(int id)
        {
            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[DeleteEnrollmentById]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.AddWithValue("@EnrollmentId", id);

            await conn.OpenAsync();
            int affectedRows = (int)(await cmd.ExecuteScalarAsync())!;

            if (affectedRows == 0)
                return NotFound();

            return NoContent();
        }
    }
}