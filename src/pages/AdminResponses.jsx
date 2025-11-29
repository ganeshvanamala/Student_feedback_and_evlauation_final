import React, { useState, useEffect } from "react";

function AdminResponses() {
  const [allResponses, setAllResponses] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState("all");
  const [viewType, setViewType] = useState("responses"); // 'responses' or 'complaints'

  useEffect(() => {
    const forms = JSON.parse(localStorage.getItem("adminForms")) || {};
    let responses = [];

    Object.entries(forms).forEach(([categoryId, form]) => {
      if (form.responses) {
        form.responses.forEach((response) => {
          responses.push({
            id: response.id,
            category: categoryId,
            formTitle: form.title,
            timestamp: response.timestamp,
            answers: response.answers,
            questions: form.questions,
          });
        });
      }
    });

    setAllResponses(responses.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));

    // load complaints from all categories
    const acadComplaints = JSON.parse(localStorage.getItem("academicsComplaints")) || [];
    const sportComplaints = JSON.parse(localStorage.getItem("sportsComplaints")) || [];
    const hostelComplaints = JSON.parse(localStorage.getItem("hostelComplaints")) || [];

    const allComplaints = [
      ...acadComplaints.map((c, i) => ({ ...c, id: `acad-${i}`, __idx: i, category: "academics" })),
      ...sportComplaints.map((c, i) => ({ ...c, id: `sports-${i}`, __idx: i, category: "sports" })),
      ...hostelComplaints.map((c, i) => ({ ...c, id: `hostel-${i}`, __idx: i, category: "hostel" })),
    ];

    setComplaints(allComplaints.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)));
  }, []);

  const filteredResponses = filter === "all" ? allResponses : allResponses.filter((r) => r.category === filter);

  const filteredComplaints = filter === "all" ? complaints : complaints.filter((c) => c.category === filter);

  const getRatingLabel = (question, value) => {
    if (question.type === "stars") {
      return `${value} ⭐`;
    } else if (question.type === "levels") {
      return `${value}/10`;
    }
    return value;
  };

  const parseStoredComplaints = (category) => {
    if (category === "academics") return JSON.parse(localStorage.getItem("academicsComplaints")) || [];
    if (category === "sports") return JSON.parse(localStorage.getItem("sportsComplaints")) || [];
    if (category === "hostel") return JSON.parse(localStorage.getItem("hostelComplaints")) || [];
    return [];
  };

  const saveStoredComplaints = (category, arr) => {
    if (category === "academics") localStorage.setItem("academicsComplaints", JSON.stringify(arr));
    if (category === "sports") localStorage.setItem("sportsComplaints", JSON.stringify(arr));
    if (category === "hostel") localStorage.setItem("hostelComplaints", JSON.stringify(arr));
  };

  const handleClearComplaint = (c) => {
    const stored = parseStoredComplaints(c.category);
    // try to remove by matching text+date first
    let idx = stored.findIndex((s) => (s.text === c.text && (s.date === c.date || s.date === c.timestamp)));
    if (idx === -1 && typeof c.__idx === 'number') idx = c.__idx;
    if (idx !== -1 && stored[idx]) {
      stored.splice(idx, 1);
      saveStoredComplaints(c.category, stored);
    } else {
      // fallback: remove first item with same text
      const fallback = stored.findIndex((s) => s.text === c.text);
      if (fallback !== -1) {
        stored.splice(fallback, 1);
        saveStoredComplaints(c.category, stored);
      }
    }
    setComplaints((prev) => prev.filter((p) => p.id !== c.id));
  };

  const handlePlagComplaint = (c) => {
    const stored = parseStoredComplaints(c.category);
    let targetIdx = stored.findIndex((s) => (s.text === c.text && (s.date === c.date || s.date === c.timestamp)));
    if (targetIdx === -1 && typeof c.__idx === 'number') targetIdx = c.__idx;
    if (targetIdx !== -1 && stored[targetIdx]) {
      stored[targetIdx].plagged = true;
      saveStoredComplaints(c.category, stored);
    }

    const blocks = JSON.parse(localStorage.getItem("complaintBlockList")) || { academics: [], sports: [], hostel: [], categoryBlocked: {} };
    if (c.id) {
      // if complaint object contains a student id (some complaints include id), block that student
      if (!blocks[c.category]) blocks[c.category] = [];
      if (!blocks[c.category].includes(c.id)) blocks[c.category].push(c.id);
    } else {
      // no student id available (e.g., academics complaints). Block entire category from further complaints
      blocks.categoryBlocked = blocks.categoryBlocked || {};
      blocks.categoryBlocked[c.category] = true;
    }
    localStorage.setItem("complaintBlockList", JSON.stringify(blocks));

    setComplaints((prev) => prev.map((p) => (p.id === c.id ? { ...p, plagged: true } : p)));
  };

  return (
    <div className="responses-container">
      <div className="responses-header">
        <h2>{viewType === "responses" ? "Form Responses" : "Complaints"}</h2>
        <p>
          Total: {viewType === "responses" ? filteredResponses.length : filteredComplaints.length}{" "}
          {viewType === "responses" ? "responses" : "complaints"}
        </p>
      </div>

      <div className="filter-section">
        <label>View:</label>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <button className={`filter-btn ${viewType === "responses" ? "active" : ""}`} onClick={() => setViewType("responses")}>Form Responses</button>
          <button className={`filter-btn ${viewType === "complaints" ? "active" : ""}`} onClick={() => setViewType("complaints")}>Complaints</button>
        </div>

        <label>Filter by Category:</label>
        <div className="filter-buttons">
          {["all", "academics", "sports", "hostel"].map((type) => (
            <button
              key={type}
              className={`filter-btn ${filter === type ? "active" : ""}`}
              onClick={() => setFilter(type)}
            >
              {type === "all" ? "All" : type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="responses-list">
        {viewType === "responses" ? (
          filteredResponses.length === 0 ? (
            <div className="empty-state">
              <p>✉️ No responses yet</p>
              <p>Form responses will appear here as students submit feedback</p>
            </div>
          ) : (
            filteredResponses.map((response) => (
              <div key={response.id} className="response-card">
                <div className="response-header">
                  <div>
                    <span className="response-type">{response.formTitle}</span>
                    <span className="response-category">{response.category}</span>
                  </div>
                  <span className="response-date">{response.timestamp}</span>
                </div>
                <div className="response-body">
                  <div className="response-answers">
                    {response.questions.map((question) => (
                      <div key={question.id} className="answer-item">
                        <p className="answer-question">{question.text}</p>
                        <p className="answer-value">
                          {getRatingLabel(question, response.answers[question.id])}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )
        ) : (
          (filteredComplaints.length === 0) ? (
            <div className="empty-state">
              <p>📢 No complaints yet</p>
              <p>Student complaints will appear here as they are submitted</p>
            </div>
          ) : (
            filteredComplaints.map((c) => (
              <div key={c.id} className="response-card">
                <div className="response-header">
                  <div>
                    <span className="response-type">Complaint</span>
                    <span className="response-category">{c.category}</span>
                  </div>
                  <span className="response-date">{c.date || c.timestamp || ''}</span>
                </div>
                <div className="response-body">
                  <div className="response-answers">
                    {c.faculty && (
                      <div className="answer-item">
                        <p className="answer-question">Faculty</p>
                        <p className="answer-value">{c.faculty}</p>
                      </div>
                    )}
                    {c.name && (
                      <div className="answer-item">
                        <p className="answer-question">Name</p>
                        <p className="answer-value">{c.name}</p>
                      </div>
                    )}
                    {c.id && (
                      <div className="answer-item">
                        <p className="answer-question">Student ID</p>
                        <p className="answer-value">{c.id}</p>
                      </div>
                    )}
                    {c.hostel && (
                      <div className="answer-item">
                        <p className="answer-question">Hostel</p>
                        <p className="answer-value">{c.hostel}</p>
                      </div>
                    )}
                    {c.sport && (
                      <div className="answer-item">
                        <p className="answer-question">Sport</p>
                        <p className="answer-value">{c.sport}</p>
                      </div>
                    )}

                    <div className="answer-item">
                      <p className="answer-question">Complaint</p>
                      <p className="answer-value">{c.text}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button
                        onClick={() => handleClearComplaint(c)}
                        style={{ background: '#c62828', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 6, cursor: 'pointer' }}
                      >
                        Clear
                      </button>
                      <button
                        onClick={() => handlePlagComplaint(c)}
                        disabled={c.plagged}
                        style={{ background: c.plagged ? '#8aa' : '#1976d2', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 6, cursor: c.plagged ? 'default' : 'pointer' }}
                      >
                        {c.plagged ? 'Plagged' : 'Plag'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
}

export default AdminResponses;
