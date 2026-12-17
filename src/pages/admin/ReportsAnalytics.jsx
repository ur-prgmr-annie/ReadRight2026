
import { useMemo, useState } from "react";
import {
  BarChart3,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  Download,
  CalendarDays,
  TrendingUp,
  FileText,
  Filter,
} from "lucide-react";
import "./ReportsAnalytics.css";

const initialReportData = [
  { month: "July", students: 65, activities: 120, completions: 85 },
  { month: "August", students: 78, activities: 145, completions: 110 },
  { month: "September", students: 90, activities: 165, completions: 130 },
  { month: "October", students: 105, activities: 190, completions: 155 },
  { month: "November", students: 115, activities: 215, completions: 180 },
  { month: "December", students: 120, activities: 240, completions: 205 },
];

const initialGradeData = [
  { grade: "Grade 7", students: 35, average: 84 },
  { grade: "Grade 8", students: 30, average: 87 },
  { grade: "Grade 9", students: 28, average: 82 },
  { grade: "Grade 10", students: 27, average: 89 },
];

const initialRecentReports = [
  {
    id: "RPT-001",
    title: "Student Enrollment Summary",
    category: "Student Report",
    date: "2026-12-10",
    status: "Available",
  },
  {
    id: "RPT-002",
    title: "Learning Activities Overview",
    category: "Activity Report",
    date: "2026-12-08",
    status: "Available",
  },
  {
    id: "RPT-003",
    title: "Teacher and Class Summary",
    category: "Administrative Report",
    date: "2026-12-05",
    status: "Available",
  },
  {
    id: "RPT-004",
    title: "Reading Materials Inventory",
    category: "Learning Resources",
    date: "2026-12-02",
    status: "Available",
  },
];

function ReportsAnalytics() {
  const [period, setPeriod] = useState("6 Months");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [reportCategory, setReportCategory] = useState("All Reports");

  const reportData = useMemo(() => {
    if (period === "3 Months") {
      return initialReportData.slice(-3);
    }

    if (period === "12 Months") {
      return [
        { month: "January", students: 35, activities: 70, completions: 45 },
        { month: "February", students: 42, activities: 85, completions: 55 },
        { month: "March", students: 48, activities: 95, completions: 65 },
        { month: "April", students: 52, activities: 105, completions: 72 },
        { month: "May", students: 58, activities: 112, completions: 78 },
        ...initialReportData,
      ];
    }

    return initialReportData;
  }, [period]);

  const filteredGrades = useMemo(() => {
    return initialGradeData.filter(
      (item) => gradeFilter === "All Grades" || item.grade === gradeFilter
    );
  }, [gradeFilter]);

  const filteredReports = useMemo(() => {
    return initialRecentReports.filter(
      (report) =>
        reportCategory === "All Reports" ||
        report.category === reportCategory
    );
  }, [reportCategory]);

  const maximumStudents = Math.max(
    ...reportData.map((item) => item.students)
  );

  const maximumActivities = Math.max(
    ...reportData.map((item) => item.activities)
  );

  const maximumCompletions = Math.max(
    ...reportData.map((item) => item.completions)
  );

  const downloadCSV = (filename, rows) => {
    const headers = Object.keys(rows[0] || {});

    if (!headers.length) {
      alert("No report data available.");
      return;
    }

    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) =>
        headers.map((header) => escapeCSV(row[header])).join(",")
      ),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const exportOverview = () => {
    const rows = [
      { metric: "Total Students", value: 120 },
      { metric: "Total Teachers", value: 8 },
      { metric: "Total Classes", value: 12 },
      { metric: "Reading Materials", value: 24 },
      { metric: "Learning Activities", value: 36 },
      { metric: "Average Student Performance", value: "85.5%" },
    ];

    downloadCSV("ReadRight_System_Overview.csv", rows);
  };

  const exportGradeReport = () => {
    downloadCSV(
      "ReadRight_Grade_Performance.csv",
      filteredGrades
    );
  };

  const exportActivityReport = () => {
    downloadCSV(
      "ReadRight_Activity_Trends.csv",
      reportData
    );
  };

  const exportRecentReports = () => {
    downloadCSV(
      "ReadRight_Reports_List.csv",
      filteredReports
    );
  };

  return (
    <div className="admin-reports-page">
      {/* PAGE HEADER */}
      <div className="admin-reports-header">
        <div>
          <div className="admin-reports-breadcrumb">
            Administration / Reports & Analytics
          </div>

          <h1>Reports & Analytics</h1>

          <p>
            Monitor system usage, student performance, and learning activities.
          </p>
        </div>

        <button
          className="admin-reports-export-btn"
          onClick={exportOverview}
        >
          <Download size={17} />
          Export Overview
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="admin-reports-stats">
        <div className="admin-reports-stat-card">
          <div className="admin-reports-stat-icon blue">
            <Users size={22} />
          </div>

          <div>
            <span>Total Students</span>
            <h3>120</h3>
            <small>Registered student accounts</small>
          </div>
        </div>

        <div className="admin-reports-stat-card">
          <div className="admin-reports-stat-icon green">
            <GraduationCap size={22} />
          </div>

          <div>
            <span>Total Teachers</span>
            <h3>8</h3>
            <small>Registered teacher accounts</small>
          </div>
        </div>

        <div className="admin-reports-stat-card">
          <div className="admin-reports-stat-icon orange">
            <BookOpen size={22} />
          </div>

          <div>
            <span>Reading Materials</span>
            <h3>24</h3>
            <small>Available learning resources</small>
          </div>
        </div>

        <div className="admin-reports-stat-card">
          <div className="admin-reports-stat-icon purple">
            <ClipboardList size={22} />
          </div>

          <div>
            <span>Learning Activities</span>
            <h3>36</h3>
            <small>Created activities and assessments</small>
          </div>
        </div>
      </div>

      {/* PERFORMANCE OVERVIEW */}
      <div className="admin-reports-section">
        <div className="admin-reports-section-header">
          <div>
            <h2>System Activity Overview</h2>
            <p>Monthly student registrations and learning activity trends.</p>
          </div>

          <select
            className="admin-reports-period-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="3 Months">Last 3 Months</option>
            <option value="6 Months">Last 6 Months</option>
            <option value="12 Months">Last 12 Months</option>
          </select>
        </div>

        <div className="admin-reports-chart-legend">
          <span>
            <i className="legend-blue" />
            Student Registrations
          </span>

          <span>
            <i className="legend-orange" />
            Activities Created
          </span>

          <span>
            <i className="legend-teal" />
            Activity Completions
          </span>
        </div>

        <div className="admin-reports-chart">
          <div className="admin-reports-y-axis">
            <span>250</span>
            <span>200</span>
            <span>150</span>
            <span>100</span>
            <span>50</span>
            <span>0</span>
          </div>

          <div className="admin-reports-chart-content">
            <div className="admin-reports-grid-lines">
              {[0, 1, 2, 3, 4, 5].map((line) => (
                <div key={line} />
              ))}
            </div>

            <div className="admin-reports-chart-bars">
              {reportData.map((item) => (
                <div className="admin-reports-chart-column" key={item.month}>
                  <div className="admin-reports-bars">
                    <div
                      className="admin-reports-bar blue"
                      style={{
                        height: `${(item.students / 250) * 100}%`,
                      }}
                      title={`${item.students} students`}
                    />

                    <div
                      className="admin-reports-bar orange"
                      style={{
                        height: `${(item.activities / 250) * 100}%`,
                      }}
                      title={`${item.activities} activities`}
                    />

                    <div
                      className="admin-reports-bar teal"
                      style={{
                        height: `${(item.completions / 250) * 100}%`,
                      }}
                      title={`${item.completions} completions`}
                    />
                  </div>

                  <span className="admin-reports-month">
                    {item.month.slice(0, 3)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="admin-reports-chart-footer">
          <span>
            <TrendingUp size={15} />
            Activity trends based on sample records
          </span>

          <button onClick={exportActivityReport}>
            <Download size={15} />
            Export Data
          </button>
        </div>
      </div>

      {/* GRADE PERFORMANCE */}
      <div className="admin-reports-section">
        <div className="admin-reports-section-header">
          <div>
            <h2>Grade Level Performance</h2>
            <p>Sample student performance overview by grade level.</p>
          </div>

          <div className="admin-reports-filter">
            <Filter size={15} />

            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
            >
              <option value="All Grades">All Grades</option>
              <option value="Grade 7">Grade 7</option>
              <option value="Grade 8">Grade 8</option>
              <option value="Grade 9">Grade 9</option>
              <option value="Grade 10">Grade 10</option>
            </select>
          </div>
        </div>

        <div className="admin-reports-performance-list">
          {filteredGrades.map((item) => (
            <div className="admin-reports-performance-row" key={item.grade}>
              <div className="admin-reports-grade-info">
                <strong>{item.grade}</strong>
                <span>{item.students} students</span>
              </div>

              <div className="admin-reports-performance-track">
                <div
                  className="admin-reports-performance-fill"
                  style={{ width: `${item.average}%` }}
                />
              </div>

              <strong className="admin-reports-performance-score">
                {item.average}%
              </strong>
            </div>
          ))}
        </div>

        <div className="admin-reports-chart-footer">
          <span>Average performance shown as sample percentages.</span>

          <button onClick={exportGradeReport}>
            <Download size={15} />
            Export Grade Report
          </button>
        </div>
      </div>

      {/* RECENT REPORTS */}
      <div className="admin-reports-section">
        <div className="admin-reports-section-header">
          <div>
            <h2>Generated Reports</h2>
            <p>Review and export available administrative reports.</p>
          </div>

          <div className="admin-reports-filter">
            <Filter size={15} />

            <select
              value={reportCategory}
              onChange={(e) => setReportCategory(e.target.value)}
            >
              <option value="All Reports">All Reports</option>
              <option value="Student Report">Student Report</option>
              <option value="Activity Report">Activity Report</option>
              <option value="Administrative Report">
                Administrative Report
              </option>
              <option value="Learning Resources">
                Learning Resources
              </option>
            </select>
          </div>
        </div>

        <div className="admin-reports-table-wrapper">
          <table className="admin-reports-table">
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Category</th>
                <th>Date Generated</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredReports.length > 0 ? (
                filteredReports.map((report) => (
                  <tr key={report.id}>
                    <td>
                      <div className="admin-reports-name-cell">
                        <div className="admin-reports-file-icon">
                          <FileText size={17} />
                        </div>

                        <div>
                          <strong>{report.title}</strong>
                          <span>{report.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>{report.category}</td>
                    <td>{report.date}</td>

                    <td>
                      <span className="admin-reports-status">
                        {report.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">
                    <div className="admin-reports-empty">
                      No reports found for this category.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-reports-chart-footer">
          <span>
            <CalendarDays size={15} />
            {filteredReports.length} report records displayed
          </span>

          <button onClick={exportRecentReports}>
            <Download size={15} />
            Export Report List
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReportsAnalytics;
