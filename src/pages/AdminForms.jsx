import React, { useState, useRef, useEffect } from "react";

function QuestionBuilder({
  activeCategory,
  setShowBuilder,
  formTitle,
  setFormTitle,
  questions,
  addQuestion,
  updateQuestion,
  removeQuestion,
  titleRef,
  inputRefs,
  labelRefs,
  optionsRefs,
  setActiveInput,
  ratingTypes,
  saveForm,
}) {
  return (
    <div className="form-builder-overlay">
      <div className="form-builder-card">
        <div className="builder-header">
          <h2>Create Form - {activeCategory?.toUpperCase()}</h2>
          <button
            className="btn-close"
            onClick={() => {
              setShowBuilder(false);
              setFormTitle("");
              // clear questions handled by parent if needed
            }}
          >
            ✕
          </button>
        </div>

        <div className="builder-body">
          <div className="form-group">
            <label>Form Title:</label>
            <input
              ref={titleRef}
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addQuestion()}
              onFocus={() => setActiveInput({ type: "title" })}
              placeholder="Enter form title"
              className="form-title-input"
            />
          </div>

          <div className="questions-section">
            <h3>Questions ({questions.length})</h3>
            {questions.map((question, idx) => (
              <div key={question.id} className="question-card">
                <div className="question-number">Q{idx + 1}</div>
                <div className="question-content">
                  <input
                    ref={(el) => (inputRefs.current[question.id] = el)}
                    type="text"
                    value={question.text}
                    onChange={(e) => updateQuestion(question.id, "text", e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && addQuestion()}
                    onFocus={() => setActiveInput({ type: "question", id: question.id })}
                    placeholder="Enter question text"
                    className="question-input"
                    maxLength="500"
                  />

                  <select
                    value={question.type}
                    onChange={(e) => updateQuestion(question.id, "type", e.target.value)}
                    className="question-type"
                  >
                    {ratingTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>

                  {(question.type === "radio-5" || question.type === "slider" || question.type === "checkbox") && (
                    <div className="options-input">
                      <label>Label (e.g., "Poor" to "Excellent"):</label>
                      <input
                        ref={(el) => (labelRefs.current[question.id] = el)}
                        type="text"
                        value={question.label || ""}
                        onChange={(e) => updateQuestion(question.id, "label", e.target.value)}
                        onFocus={() => setActiveInput({ type: "label", id: question.id })}
                        placeholder='e.g., "Poor" | "Average" | "Excellent"'
                        className="label-input"
                      />
                    </div>
                  )}

                  {(question.type === "multiple-choice" || question.type === "checkbox") && (
                    <div className="options-input">
                      <label>Options (comma separated):</label>
                      <input
                        ref={(el) => (optionsRefs.current[question.id] = el)}
                        type="text"
                        value={(question.options || []).join(", ")}
                        onChange={(e) => updateQuestion(question.id, "options", e.target.value.split(",").map((o) => o.trim()))}
                        onFocus={() => setActiveInput({ type: "options", id: question.id })}
                        placeholder="e.g., Option1, Option2, Option3"
                        className="options-list-input"
                      />
                    </div>
                  )}
                </div>
                <button className="btn-remove" onClick={() => removeQuestion(question.id)}>
                  🗑️
                </button>
              </div>
            ))}
          </div>

          <button className="btn-add-question" onClick={addQuestion}>
            + Add Question
          </button>
        </div>

        <div className="builder-footer">
          <button
            className="btn-secondary"
            onClick={() => {
              setShowBuilder(false);
              setFormTitle("");
            }}
          >
            Cancel
          </button>
          <button className="btn-primary" onClick={saveForm}>
            Save Form
          </button>
        </div>
      </div>
    </div>
  );
}

function AdminForms() {
  const [activeCategory, setActiveCategory] = useState(null);
  const [categories] = useState([
    { id: "academics", label: "Academics", icon: "📚" },
    { id: "sports", label: "Sports", icon: "🏆" },
    { id: "hostel", label: "Hostel", icon: "🏠" },
  ]);

  const [forms, setForms] = useState(() => {
    const saved = localStorage.getItem("adminForms");
    return saved ? JSON.parse(saved) : {};
  });

  const [showBuilder, setShowBuilder] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [questions, setQuestions] = useState([]);
  const titleRef = useRef(null);
  const inputRefs = useRef({});
  const labelRefs = useRef({});
  const optionsRefs = useRef({});
  const [activeInput, setActiveInput] = useState(null);

  const ratingTypes = [
    { value: "stars", label: "5-Star Rating (⭐)", icon: "⭐" },
    { value: "radio-5", label: "Radio Buttons (1-5)", icon: "🔘" },
    { value: "slider", label: "Slider (1-10)", icon: "🎚️" },
    { value: "checkbox", label: "Checkboxes (Multiple)", icon: "☑️" },
    { value: "multiple-choice", label: "Multiple Choice (Single)", icon: "⭕" },
  ];

  const initializeForm = (categoryId) => {
    setActiveCategory(categoryId);
    setShowBuilder(true);
    setFormTitle("");
    setQuestions([]);
  };

  const addQuestion = () => {
    const newQuestion = {
      id: Date.now(),
      text: "",
      type: "stars",
      options: [],
      label: "",
    };
    setQuestions((prev) => [...prev, newQuestion]);
  };

  const updateQuestion = (id, field, value) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, [field]: value } : q)));
  };

  const removeQuestion = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  // Restore focus to the active input after questions update to avoid losing focus
  useEffect(() => {
    if (!activeInput) return;

    if (activeInput.type === "title") {
      const el = titleRef.current;
      if (el) {
        el.focus();
        const len = el.value ? el.value.length : 0;
        try {
          el.setSelectionRange(len, len);
        } catch (e) {}
      }
    }

    if (activeInput.type === "question") {
      const el = inputRefs.current[activeInput.id];
      if (el) {
        el.focus();
        const len = el.value ? el.value.length : 0;
        try {
          el.setSelectionRange(len, len);
        } catch (e) {}
      }
    }

    if (activeInput.type === "label") {
      const el = labelRefs.current[activeInput.id];
      if (el) {
        el.focus();
        const len = el.value ? el.value.length : 0;
        try {
          el.setSelectionRange(len, len);
        } catch (e) {}
      }
    }

    if (activeInput.type === "options") {
      const el = optionsRefs.current[activeInput.id];
      if (el) {
        el.focus();
        const len = el.value ? el.value.length : 0;
        try {
          el.setSelectionRange(len, len);
        } catch (e) {}
      }
    }
  }, [questions, activeInput]);

  const saveForm = () => {
    if (!formTitle.trim()) {
      alert("Please enter a form title");
      return;
    }
    if (questions.length === 0) {
      alert("Please add at least one question");
      return;
    }

    // Validate all questions have text
    if (questions.some((q) => !q.text.trim())) {
      alert("All questions must have text");
      return;
    }

    const formData = {
      id: Date.now(),
      title: formTitle,
      category: activeCategory,
      questions,
      createdAt: new Date().toLocaleDateString(),
      responses: [],
    };

    const updatedForms = {
      ...forms,
      [activeCategory]: formData,
    };

    setForms(updatedForms);
    localStorage.setItem("adminForms", JSON.stringify(updatedForms));
    alert("Form saved successfully!");
    setShowBuilder(false);
    setFormTitle("");
    setQuestions([]);
  };

  const deleteForm = (categoryId) => {
    if (window.confirm("Are you sure you want to delete this form?")) {
      const updatedForms = { ...forms };
      delete updatedForms[categoryId];
      setForms(updatedForms);
      localStorage.setItem("adminForms", JSON.stringify(updatedForms));
    }
  };

  

  return (
    <div className="forms-container">
      {showBuilder && (
        <QuestionBuilder
          activeCategory={activeCategory}
          setShowBuilder={setShowBuilder}
          formTitle={formTitle}
          setFormTitle={setFormTitle}
          questions={questions}
          addQuestion={addQuestion}
          updateQuestion={updateQuestion}
          removeQuestion={removeQuestion}
          titleRef={titleRef}
          inputRefs={inputRefs}
          labelRefs={labelRefs}
          optionsRefs={optionsRefs}
          setActiveInput={setActiveInput}
          ratingTypes={ratingTypes}
          saveForm={saveForm}
        />
      )}

      <div className="forms-header">
        <h2>Forms Management</h2>
        <p>Create and manage feedback forms for each category</p>
      </div>

      <div className="rating-types-info">
        <h4>Available Rating Types:</h4>
        <div className="rating-types-grid">
          {ratingTypes.map((type) => (
            <div key={type.value} className="rating-type-badge">
              <span className="type-icon">{type.icon}</span>
              <span className="type-name">{type.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="categories-grid">
        {categories.map((cat) => {
          const form = forms[cat.id];
          return (
            <div key={cat.id} className="category-card">
              <div className="category-icon">{cat.icon}</div>
              <h3>{cat.label}</h3>
              {form ? (
                <div className="form-details">
                  <p className="form-title">{form.title}</p>
                  <p className="form-meta">
                    {form.questions.length} questions
                  </p>
                  <p className="form-meta">{form.responses?.length || 0} responses</p>
                  <div className="form-actions">
                    <button
                      className="btn-small btn-primary"
                      onClick={() => initializeForm(cat.id)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-small btn-danger"
                      onClick={() => deleteForm(cat.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <div className="no-form">
                  <p>No form created</p>
                  <button
                    className="btn-primary"
                    onClick={() => initializeForm(cat.id)}
                  >
                    Create Form
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AdminForms;
