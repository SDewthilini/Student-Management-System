using System.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using StudentMgmtApi.Models;

namespace StudentMgmtApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CoursesController : ControllerBase
    {
        private readonly string _connectionString;

        public CoursesController(IConfiguration configuration)
        {
            
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

       
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Course>>> GetCourses()
        {
            var courses = new List<Course>();

            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[GetAllCourses]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            await conn.OpenAsync();
            await using var reader = await cmd.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                courses.Add(new Course
                {
                    CourseId = reader.GetInt32(0),
                    CourseCode = reader.GetString(1),
                    CourseName = reader.GetString(2),
                    DurationMonths = reader.GetInt32(3)
                });
            }

            return Ok(courses);
        }

       
        [HttpPost]
        public async Task<ActionResult<Course>> CreateCourse(Course course)
        {
            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[InsertCourse]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.AddWithValue("@CourseCode", course.CourseCode.Trim());
            cmd.Parameters.AddWithValue("@CourseName", course.CourseName.Trim());
            cmd.Parameters.AddWithValue("@DurationMonths", course.DurationMonths);

            await conn.OpenAsync();
            course.CourseId = (int)(await cmd.ExecuteScalarAsync())!;

            return CreatedAtAction(nameof(GetCourses), new { id = course.CourseId }, course);
        }

       
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCourse(int id, Course course)
        {
            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[UpdateCourseById]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.AddWithValue("@CourseId", id);
            cmd.Parameters.AddWithValue("@CourseCode", course.CourseCode.Trim());
            cmd.Parameters.AddWithValue("@CourseName", course.CourseName.Trim());
            cmd.Parameters.AddWithValue("@DurationMonths", course.DurationMonths);

            await conn.OpenAsync();
            int affectedRows = (int)(await cmd.ExecuteScalarAsync())!;

            if (affectedRows == 0)
                return NotFound();

            return NoContent();
        }

        
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCourse(int id)
        {
            await using var conn = new SqlConnection(_connectionString);
            await using var cmd = new SqlCommand("[dbo].[DeleteCourseById]", conn);
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.AddWithValue("@CourseId", id);

            await conn.OpenAsync();
            int affectedRows = (int)(await cmd.ExecuteScalarAsync())!;

            if (affectedRows == 0)
                return NotFound();

            return NoContent();
        }
    }
}