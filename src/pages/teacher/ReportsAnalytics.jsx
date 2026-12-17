
import { useState } from "react";
import "./ReportsAnalytics.css";

function ReportsAnalytics() {
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [reportPeriod, setReportPeriod] = useState("This Month");

  const [performanceData] = useState([
    { grade: "Grade 7", reading: 82, grammar: 78, writing: 85, summary: 80 },
    { grade: "Grade 8", reading: 86, grammar: 81, writing: 79, summary: 84 },
    { grade: "Grade 9", reading: 79, grammar: 85, writing: 82, summary: 78 },
    { grade: "Grade 10", reading: 88, grammar: 84, writing: 87, summary: 85 },
  ]);

  const [monthlyData] = useState([
    { month: "Jul", submissions: 35, evaluated: 28 },
    { month: "Aug", submissions: 48, evaluated: 42 },
    { month: "Sep", submissions: 55, evaluated: 49 },
    { month: "Oct", submissions: 62, evaluated: 57 },
    { month: "Nov", submissions: 75, evaluated: 68 },
    { month: "Dec", submissions: 88, evaluated: 80 },
  ]);

  const [recentReports] = useState([
    {
      id: "RPT-001",
      title: "Grade 7 Reading Performance",
      type: "Reading Progress",
      grade: "Grade 7",
      date: "December 12, 2026",
      status: "Completed",
    },
    {
      id: "RPT-002",
      title: "Grade 8 Grammar Assessment",
      type: "Grammar Performance",
      grade: "Grade 8",
      date: "December 13, 2026",
      status: "Completed",
    },
    {
      id: "RPT-003",
      title: "Grade 9 Writing Progress",
      type: "Writing Progress",
      grade: "Grade 9",
      date: "December 14, 2026",
      status: "Completed",
    },
    {
      id: "RPT-004",
      title: "Grade 10 Learning Summary",
      type: "Overall Performance",
      grade: "Grade 10",
      date: "December 15, 2026",
      status: "Completed",
    },
  ]);

  const filteredPerformance = performanceData.filter(
    (item) => gradeFilter === "All Grades" || item.grade === gradeFilter
  );

  const filteredReports = recentReports.filter(
    (item) => gradeFilter === "All Grades" || item.grade === gradeFilter
  );

  const average = (items, key) => {
    if (!items.length) return 0;

    return Math.round(
      items.reduce((total, item) => total + item[key], 0) / items.length
    );
  };

  const overallAverage = average(filteredPerformance, "reading") +
    average(filteredPerformance, "grammar") +
    average(filteredPerformance, "writing") +
    average(filteredPerformance, "summary");

  const classAverage = Math.round(overallAverage / 4);

  const exportReport = () => {
    const rows = [
      ["Grade Level", "Reading", "Grammar", "Writing", "Summarization"],
      ...filteredPerformance.map((item) => [
        item.grade,
        item.reading,
        item.grammar,
        item.writing,
        item.summary,
      ]),
    ];

    const csvContent = rows
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ReadRight_Performance_Report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="reports-analytics-page">
      {/* PAGE HEADER */}
      <div className="reports-page-header">
        <div>
          <span className="reports-page-label">TEACHER PORTAL</span>
          <h1>Reports & Analytics</h1>
          <p>
            Monitor student performance and evaluate learning progress.
          </p>
        </div>

        <button className="reports-export-btn" onClick={exportReport}>
          <span>↓</span> Export Report
        </button>
      </div>

      {/* FILTERS */}
      <div className="reports-filter-card">
        <div className="reports-filter-group">
          <label>Grade Level</label>
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
          >
            <option>All Grades</option>
            <option>Grade 7</option>
            <option>Grade 8</option>
            <option>Grade 9</option>
            <option>Grade 10</option>
          </select>
        </div>

        <div className="reports-filter-group">
          <label>Report Period</label>
          <select
            value={reportPeriod}
            onChange={(e) => setReportPeriod(e.target.value)}
          >
            <option>This Month</option>
            <option>Last Month</option>
            <option>This Quarter</option>
            <option>This School Year</option>
          </select>
        </div>

        <div className="reports-filter-note">
          <span>ⓘ</span>
          <p>Displaying sample learning performance data.</p>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="reports-summary-grid">
        <div className="reports-summary-card">
          <div className="reports-summary-icon blue">▤</div>
          <div>
            <p>Class Average</p>
            <h2>{classAverage}%</h2>
            <span>Across learning areas</span>
          </div>
        </div>

        <div className="reports-summary-card">
          <div className="reports-summary-icon teal">✓</div>
          <div>
            <p>Reading Performance</p>
            <h2>{average(filteredPerformance, "reading")}%</h2>
            <span>Average reading score</span>
          </div>
        </div>

        <div className="reports-summary-card">
          <div className="reports-summary-icon orange">Aa</div>
          <div>
            <p>Grammar Performance</p>
            <h2>{average(filteredPerformance, "grammar")}%</h2>
            <span>Average grammar score</span>
          </div>
        </div>

        <div className="reports-summary-card">
          <div className="reports-summary-icon purple">✎</div>
          <div>
            <p>Writing Performance</p>
            <h2>{average(filteredPerformance, "writing")}%</h2>
            <span>Average writing score</span>
          </div>
        </div>
      </div>

      {/* PERFORMANCE BY LEARNING AREA */}
      <div className="reports-content-grid">
        <div className="reports-panel performance-panel">
          <div className="reports-panel-heading">
            <div>
              <h2>Performance by Learning Area</h2>
              <p>Average student scores per learning area.</p>
            </div>
          </div>

          <div className="performance-bars">
            {[
              {
                label: "Reading Comprehension",
                key: "reading",
                color: "blue",
              },
              {
                label: "Grammar",
                key: "grammar",
                color: "orange",
              },
              {
                label: "Writing",
                key: "writing",
                color: "teal",
              },
              {
                label: "Summarization",
                key: "summary",
                color: "purple",
              },
            ].map((item) => (
              <div className="performance-bar-item" key={item.key}>
                <div className="performance-bar-label">
                  <span>{item.label}</span>
                  <strong>
                    {average(filteredPerformance, item.key)}%
                  </strong>
                </div>

                <div className="performance-bar-track">
                  <div
                    className={`performance-bar-fill ${item.color}`}
                    style={{
                      width: `${average(filteredPerformance, item.key)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PERFORMANCE BY GRADE */}
        <div className="reports-panel grade-performance-panel">
          <div className="reports-panel-heading">
            <div>
              <h2>Grade Performance</h2>
              <p>Comparison of average scores by grade.</p>
            </div>
          </div>

          <div className="grade-performance-list">
            {filteredPerformance.map((item) => {
              const gradeAverage = Math.round(
                (item.reading +
                  item.grammar +
                  item.writing +
                  item.summary) /
                  4
              );

              return (
                <div className="grade-performance-item" key={item.grade}>
                  <div className="grade-performance-info">
                    <strong>{item.grade}</strong>
                    <span>{gradeAverage}%</span>
                  </div>

                  <div className="grade-performance-track">
                    <div
                      className="grade-performance-fill"
                      style={{ width: `${gradeAverage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MONTHLY SUBMISSIONS */}
      <div className="reports-panel monthly-reports-panel">
        <div className="reports-panel-heading">
          <div>
            <h2>Monthly Submission Trends</h2>
            <p>Student submissions and evaluated activities.</p>
          </div>

          <div className="monthly-chart-legend">
            <span>
              <i className="legend-submissions" /> Submissions
            </span>
            <span>
              <i className="legend-evaluated" /> Evaluated
            </span>
          </div>
        </div>

        <div className="monthly-chart">
          {monthlyData.map((item) => (
            <div className="monthly-chart-column" key={item.month}>
              <div className="monthly-chart-bars">
                <div
                  className="monthly-bar submissions"
                  style={{ height: `${(item.submissions / 100) * 100}%` }}
                  title={`${item.submissions} submissions`}
                />

                <div
                  className="monthly-bar evaluated"
                  style={{ height: `${(item.evaluated / 100) * 100}%` }}
                  title={`${item.evaluated} evaluated`}
                />
              </div>

              <span>{item.month}</span>
            </div>
          ))}
        </div>

        <div className="monthly-chart-scale">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>

      {/* RECENT REPORTS */}
      <div className="reports-panel recent-reports-panel">
        <div className="reports-panel-heading">
          <div>
            <h2>Recent Reports</h2>
            <p>Previously generated learning performance reports.</p>
          </div>

          <span className="reports-count">
            {filteredReports.length} reports
          </span>
        </div>

        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>REPORT ID</th>
                <th>REPORT TITLE</th>
                <th>REPORT TYPE</th>
                <th>GRADE</th>
                <th>DATE GENERATED</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {filteredReports.length > 0 ? (
                filteredReports.map((report) => (
                  <tr key={report.id}>
                    <td className="reports-id">{report.id}</td>
                    <td className="reports-title-cell">{report.title}</td>
                    <td>{report.type}</td>
                    <td>{report.grade}</td>
                    <td>{report.date}</td>
                    <td>
                      <span className="reports-completed-status">
                        {report.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="reports-empty-state">
                    No reports available for the selected grade.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ReportsAnalytics;
