import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormViewer from "./FormViewer";

function CategoryFeedback({ categoryId, categoryName }) {
  const [forms] = useState(() => {
    const saved = localStorage.getItem("adminForms");
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedFormId, setSelectedFormId] = useState(null);
  const navigate = useNavigate();

  const form = forms[categoryId];

  // If a form is selected, show the FormViewer
  if (selectedFormId) {
    return (
      <div>
        <button
          onClick={() => setSelectedFormId(null)}
          style={{
            position: "absolute",
            top: "20px",
            left: "20px",
            padding: "10px 20px",
            background: "#2575fc",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
            zIndex: 10,
          }}
        >
          ← Back to Forms
        </button>
        <FormViewer categoryId={categoryId} categoryName={categoryName} />
      </div>
    );
  }

  // Show form list or "no form" message
  return (
    <div className="category-feedback-container">
      <div className="feedback-card">
        <h1>{categoryName} Feedback</h1>

        {!form ? (
          <div className="no-form-message">
            <p className="no-form-icon">📋</p>
            <h2>No Forms Available</h2>
            <p>There are currently no {categoryName} feedback forms available.</p>
            <p className="sub-message">Please check back later!</p>
            <button
              onClick={() => navigate(-1)}
              style={{
                marginTop: "20px",
                padding: "12px 24px",
                background: "#2575fc",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              Go Back
            </button>
          </div>
        ) : (
          <div className="form-list">
            <div
              className="form-item"
              onClick={() => setSelectedFormId(form.id)}
              style={{
                padding: "20px",
                background: "#f1f5f9",
                borderRadius: "8px",
                border: "2px solid #e0e0e0",
                cursor: "pointer",
                transition: "all 0.3s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#e3f2fd";
                e.currentTarget.style.borderColor = "#2575fc";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#f1f5f9";
                e.currentTarget.style.borderColor = "#e0e0e0";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <h2 style={{ margin: "0 0 10px 0", color: "#2575fc" }}>
                {form.title}
              </h2>
              <p style={{ margin: "5px 0", color: "#666" }}>
                📝 {form.questions.length} question{form.questions.length !== 1 ? "s" : ""}
              </p>
              <p
                style={{
                  margin: "5px 0",
                  color: "#999",
                  fontSize: "14px",
                }}
              >
                Created: {form.createdAt}
              </p>
              <button
                style={{
                  marginTop: "15px",
                  padding: "10px 20px",
                  background: "#2575fc",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                }}
              >
                Fill Form →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CategoryFeedback;
