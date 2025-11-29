import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function FormViewer({ categoryId, categoryName }) {
  const navigate = useNavigate();
  const [forms] = useState(() => {
    const saved = localStorage.getItem("adminForms");
    return saved ? JSON.parse(saved) : {};
  });

  const form = forms[categoryId];
  const [responses, setResponses] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="form-success-card">
        <div className="success-icon">✓</div>
        <h2>Thank You!</h2>
        <p>Your {categoryName} feedback has been submitted successfully.</p>
        <button onClick={() => navigate(-1)} className="btn-primary">
          Go Back
        </button>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="no-form-card">
        <p className="no-form-icon">📋</p>
        <h2>No Form Available</h2>
        <p>There is no {categoryName} form available at the moment.</p>
        <p className="no-form-message">Please check back later!</p>
        <button onClick={() => navigate(-1)} className="btn-secondary">
          Go Back
        </button>
      </div>
    );
  }

  const handleResponseChange = (questionId, value) => {
    setResponses({
      ...responses,
      [questionId]: value,
    });
  };

  const handleSubmit = () => {
    const allAnswered = form.questions.every((q) => responses[q.id] !== undefined && responses[q.id] !== "");
    if (!allAnswered) {
      alert("Please answer all questions");
      return;
    }

    const response = {
      id: Date.now(),
      timestamp: new Date().toLocaleString(),
      answers: responses,
      category: categoryId,
    };

    const updatedForms = { ...forms };
    updatedForms[categoryId].responses = [
      ...(updatedForms[categoryId].responses || []),
      response,
    ];
    localStorage.setItem("adminForms", JSON.stringify(updatedForms));

    setSubmitted(true);
  };

  const renderQuestion = (question, idx) => {
    const value = responses[question.id];

    if (question.type === "stars") {
      return (
        <div key={question.id} className="question-wrapper">
          <label className="question-label">
            Q{idx + 1}. {question.text}
          </label>
          <div className="stars-rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                className={`star ${value === star ? "active" : ""}`}
                onClick={() => handleResponseChange(question.id, star)}
              >
                ★
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (question.type === "radio-5") {
      return (
        <div key={question.id} className="question-wrapper">
          <label className="question-label">
            Q{idx + 1}. {question.text}
          </label>
          <div className="radio-buttons-rating">
            {[1, 2, 3, 4, 5].map((num) => (
              <label key={num} className="radio-label">
                <input
                  type="radio"
                  name={`q-${question.id}`}
                  value={num}
                  checked={value === num}
                  onChange={() => handleResponseChange(question.id, num)}
                />
                <span className="radio-circle">{num}</span>
              </label>
            ))}
          </div>
        </div>
      );
    }

    if (question.type === "slider") {
      return (
        <div key={question.id} className="question-wrapper">
          <label className="question-label">
            Q{idx + 1}. {question.text}
          </label>
          <div className="slider-rating">
            <input
              type="range"
              min="1"
              max="10"
              value={value || 5}
              onChange={(e) => handleResponseChange(question.id, parseInt(e.target.value))}
              className="slider-input"
            />
            <div className="slider-labels">
              <span>1</span>
              <span className="slider-value">{value || 5}</span>
              <span>10</span>
            </div>
            {question.label && <p className="rating-label">{question.label}</p>}
          </div>
        </div>
      );
    }

    if (question.type === "checkbox") {
      return (
        <div key={question.id} className="question-wrapper">
          <label className="question-label">
            Q{idx + 1}. {question.text}
          </label>
          <div className="checkboxes-rating">
            {question.options?.map((option, optIdx) => (
              <label key={optIdx} className="checkbox-label">
                <input
                  type="checkbox"
                  value={option}
                  checked={(value || []).includes(option)}
                  onChange={(e) => {
                    const currentValue = value || [];
                    if (e.target.checked) {
                      handleResponseChange(question.id, [...currentValue, option]);
                    } else {
                      handleResponseChange(
                        question.id,
                        currentValue.filter((v) => v !== option)
                      );
                    }
                  }}
                />
                <span className="checkbox-box">☑️</span>
                <span>{option}</span>
              </label>
            ))}
          </div>
        </div>
      );
    }

    if (question.type === "multiple-choice") {
      return (
        <div key={question.id} className="question-wrapper">
          <label className="question-label">
            Q{idx + 1}. {question.text}
          </label>
          <div className="options-list">
            {question.options?.map((option, optIdx) => (
              <label key={optIdx} className="option-label">
                <input
                  type="radio"
                  name={`q-${question.id}`}
                  value={option}
                  checked={value === option}
                  onChange={() => handleResponseChange(question.id, option)}
                />
                <span className="option-circle">⭕</span>
                <span>{option}</span>
              </label>
            ))}
          </div>
        </div>
      );
    }
  };

  return (
    <div className="form-viewer-container">
      <div className="form-header-section">
        <h1>{form.title}</h1>
        <p>{categoryName} Feedback Form</p>
      </div>

      <div className="form-questions-section">
        {form.questions.map((question, idx) => renderQuestion(question, idx))}
      </div>

      <div className="form-actions-section">
        <button onClick={() => navigate(-1)} className="btn-secondary">
          Cancel
        </button>
        <button onClick={handleSubmit} className="btn-primary">
          Submit Feedback
        </button>
      </div>
    </div>
  );
}

export default FormViewer;
