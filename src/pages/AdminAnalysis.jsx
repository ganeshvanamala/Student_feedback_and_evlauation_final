import React, { useState, useEffect } from "react";
import { Pie, Bar, Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

function AdminAnalysis() {
  const [analytics, setAnalytics] = useState({
    categories: {},
    totalResponses: 0,
    averageRatings: {},
  });
  const [selectedCategory, setSelectedCategory] = useState("academics");

  useEffect(() => {
    const forms = JSON.parse(localStorage.getItem("adminForms")) || {};
    let stats = {
      academics: { responses: 0, averageRating: 0, questionRatings: {}, formQuestions: [] },
      sports: { responses: 0, averageRating: 0, questionRatings: {}, formQuestions: [] },
      hostel: { responses: 0, averageRating: 0, questionRatings: {}, formQuestions: [] },
    };

    let totalResponses = 0;

    Object.entries(forms).forEach(([categoryId, form]) => {
      if (form.responses && form.responses.length > 0) {
        stats[categoryId].responses = form.responses.length;
        stats[categoryId].formQuestions = form.questions;
        totalResponses += form.responses.length;

        let categoryTotal = 0;
        let ratingCount = 0;

        form.questions.forEach((question) => {
          stats[categoryId].questionRatings[question.id] = {
            text: question.text,
            type: question.type,
            ratings: [],
            distribution: {},
            average: 0,
          };
        });

        form.responses.forEach((response) => {
          Object.entries(response.answers).forEach(([qId, answer]) => {
            if (typeof answer === "number") {
              const question = form.questions.find((q) => q.id == qId);
              if (question && question.type !== "multiple-choice") {
                stats[categoryId].questionRatings[qId].ratings.push(answer);
                stats[categoryId].questionRatings[qId].distribution[answer] = (stats[categoryId].questionRatings[qId].distribution[answer] || 0) + 1;
                categoryTotal += answer;
                ratingCount++;
              }
            }
          });
        });

        Object.values(stats[categoryId].questionRatings).forEach((qData) => {
          if (qData.ratings.length > 0) {
            qData.average = (
              qData.ratings.reduce((a, b) => a + b) / qData.ratings.length
            ).toFixed(1);
          }
        });

        stats[categoryId].averageRating = ratingCount > 0 ? (categoryTotal / ratingCount).toFixed(1) : 0;
      }
    });

    setAnalytics({
      categories: stats,
      totalResponses,
    });
  }, []);

  const AnalysisCard = ({ title, value, icon, color }) => (
    <div className="analysis-card" style={{ borderTopColor: color }}>
      <div className="analysis-icon" style={{ backgroundColor: color + "20" }}>
        {icon}
      </div>
      <div className="analysis-content">
        <p className="analysis-title">{title}</p>
        <h2 className="analysis-value">{value}</h2>
      </div>
    </div>
  );

  const RatingBar = ({ value, max = 5 }) => (
    <div className="rating-bar">
      <div
        className="rating-fill"
        style={{ width: `${(value / max) * 100}%` }}
      ></div>
      <span className="rating-value">{value}</span>
    </div>
  );

  // Pie chart: responses by category
  const pieData = {
    labels: ["Academics", "Sports", "Hostel"],
    datasets: [
      {
        data: [
          analytics.categories.academics?.responses || 0,
          analytics.categories.sports?.responses || 0,
          analytics.categories.hostel?.responses || 0,
        ],
        backgroundColor: ["#4CAF50", "#FF9800", "#E91E63"],
        borderColor: ["#388E3C", "#F57C00", "#C2185B"],
        borderWidth: 2,
      },
    ],
  };

  // Bar chart: average ratings by category
  const barData = {
    labels: ["Academics", "Sports", "Hostel"],
    datasets: [
      {
        label: "Average Rating",
        data: [
          parseFloat(analytics.categories.academics?.averageRating || 0),
          parseFloat(analytics.categories.sports?.averageRating || 0),
          parseFloat(analytics.categories.hostel?.averageRating || 0),
        ],
        backgroundColor: ["#4CAF50", "#FF9800", "#E91E63"],
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          font: { size: 12, weight: "bold" },
          padding: 15,
        },
      },
    },
  };

  return (
    <div className="analysis-container">
      <div className="analysis-header">
        <h2>Analytics & Insights</h2>
        <p>Form responses analysis by category</p>
      </div>

      <div className="analysis-grid">
        <AnalysisCard
          title="Total Responses"
          value={analytics.totalResponses}
          icon="📊"
          color="#2575fc"
        />
        <AnalysisCard
          title="Academics Responses"
          value={analytics.categories.academics?.responses || 0}
          icon="📚"
          color="#4CAF50"
        />
        <AnalysisCard
          title="Sports Responses"
          value={analytics.categories.sports?.responses || 0}
          icon="🏆"
          color="#FF9800"
        />
        <AnalysisCard
          title="Hostel Responses"
          value={analytics.categories.hostel?.responses || 0}
          icon="🏠"
          color="#E91E63"
        />
      </div>

      {/* Charts Section */}
      {analytics.totalResponses > 0 && (
        <div className="charts-section">
          <div className="chart-container">
            <h3>📊 Response Distribution</h3>
            <div className="chart-wrapper">
              <Pie data={pieData} options={chartOptions} />
            </div>
          </div>

          <div className="chart-container">
            <h3>⭐ Average Ratings by Category</h3>
            <div className="chart-wrapper">
              <Bar
                data={barData}
                options={{
                  ...chartOptions,
                  indexAxis: undefined,
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 10,
                      ticks: { font: { size: 12 } },
                    },
                    x: {
                      ticks: { font: { size: 12 } },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Question-wise Response Charts */}
      {analytics.totalResponses > 0 && (
        <div className="feedback-charts-section">
          <div className="feedback-charts-header">
            <h2>📋 Feedback Form Analysis by Question</h2>
            <div className="category-tabs">
              {["academics", "sports", "hostel"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`category-tab ${selectedCategory === cat ? "active" : ""}`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {analytics.categories[selectedCategory]?.responses > 0 && (
            <div className="questions-charts-grid">
              {Object.entries(analytics.categories[selectedCategory].questionRatings).map(
                ([qId, qData]) =>
                  qData.ratings.length > 0 && (
                    <div key={qId} className="question-chart-card">
                      <h4>{qData.text}</h4>
                      <p className="q-meta">Responses: {qData.ratings.length} | Avg: {qData.average} ⭐</p>
                      <div className="question-chart">
                        <Doughnut
                          data={{
                            labels: Object.keys(qData.distribution).map(
                              (rating) => `${rating} ${rating <= 5 ? "⭐" : "pts"}`
                            ),
                            datasets: [
                              {
                                data: Object.values(qData.distribution),
                                backgroundColor: [
                                  "#FF6384",
                                  "#36A2EB",
                                  "#FFCE56",
                                  "#4BC0C0",
                                  "#9966FF",
                                  "#FF9F40",
                                  "#FF6384",
                                  "#C9CBCF",
                                  "#4BC0C0",
                                  "#FF6384",
                                ],
                                borderColor: "#fff",
                                borderWidth: 2,
                              },
                            ],
                          }}
                          options={chartOptions}
                        />
                      </div>
                    </div>
                  )
              )}
            </div>
          )}
        </div>
      )}

      <div className="analytics-sections">
        {Object.entries(analytics.categories).map(([categoryId, data]) => {
          if (data.responses === 0) return null;

          return (
            <div key={categoryId} className="analysis-section">
              <h3>
                {categoryId.charAt(0).toUpperCase() + categoryId.slice(1)} Analysis
              </h3>
              <div className="category-overview">
                <div className="overview-card">
                  <p>Total Responses</p>
                  <h3>{data.responses}</h3>
                </div>
                <div className="overview-card">
                  <p>Average Rating</p>
                  <h3>{data.averageRating} ⭐</h3>
                </div>
              </div>

              <div className="questions-analysis">
                <h4>Question-wise Analysis</h4>
                {Object.entries(data.questionRatings).map(([qId, qData]) => (
                  qData.ratings.length > 0 && (
                    <div key={qId} className="question-analysis">
                      <div className="q-info">
                        <p className="q-text">{qData.text}</p>
                        <span className="q-average">Avg: {qData.average}</span>
                      </div>
                      <RatingBar value={parseFloat(qData.average)} max={5} />
                      <div className="rating-distribution">
                        {qData.ratings.map((rating, idx) => (
                          <span key={idx} className="rating-badge">
                            {rating}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {analytics.totalResponses === 0 && (
        <div className="empty-state">
          <p>📈 No responses yet</p>
          <p>Analytics will appear here as students submit form responses</p>
        </div>
      )}
    </div>
  );
}

export default AdminAnalysis;
