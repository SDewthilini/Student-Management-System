namespace StudentMgmtApi.Models
{
    public class Enrollment
    {
        public int EnrollmentId { get; set; }
        public int StudentId { get; set; }
        public int CourseId { get; set; }
        public string AcademicYear { get; set; } = string.Empty;
        public string Status { get; set; } = "Active";
    }
}