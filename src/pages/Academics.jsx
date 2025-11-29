import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const data = {
  1: { CSE: ["Intro to CS", "Maths I"], ECE: ["Physics I", "Electronics I"] },
  2: { CSE: ["DSA", "OOP"], ECE: ["Signals", "Digital Logic"] },
  3: { CSE: ["DBMS", "OS"], ECE: ["Microprocessors", "Communications"] },
  4: { CSE: ["AI", "Cloud"], ECE: ["VLSI", "Networking"] },
};

// Indian faculty names for dropdown
const indianFacultyNames = [
  "Prof. Rajesh Sharma",
  "Prof. Priya Singh",
  "Prof. Amit Kumar",
  "Prof. Neha Patel",
  "Prof. Vikram Rao",
  "Prof. Anjali Verma",
  "Prof. Deepak Iyer",
  "Prof. Sonika Reddy",
  "Prof. Arjun Nair",
  "Prof. Ravi Gupta",
  "Prof. Pooja Joshi",
  "Prof. Akshay Bhat",
  "Prof. Divya Kaur",
  "Prof. Sameer Mehta",
  "Prof. Ananya Das",
  "Prof. Rohit Choudhary",
];

const Academics = () => {
  const navigate = useNavigate();
  const [year, setYear] = useState("");
  const [dept, setDept] = useState("");
  const [course, setCourse] = useState("");
  const [faculty, setFaculty] = useState("");

  const updateDepartments = (y) => {
    setYear(y);
    setDept("");
    setCourse("");
    setFaculty("");
  };

  const updateCourses = (d) => {
    setDept(d);
    setCourse("");
    setFaculty("");
  };

  const updateCourse = (c) => {
    setCourse(c);
    // Don't auto-populate faculty; let student choose manually
  };

  const goToPage = (page) => {
    if (!year || !dept || !course) {
      alert("Please fill all fields!");
      return;
    }
    navigate(page, { state: { year, dept, course, faculty } });
  };

  // Inline CSS
  const styles = {
    backButton: {
      display: "inline-block",
      marginBottom: "15px",
      padding: "8px 15px",
      backgroundColor: "#555",
      color: "#fff",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: "14px",
      transition: "background-color 0.3s",
    },
    pageCard: {
      backgroundColor: "#fff",
      padding: "30px",
      borderRadius: "12px",
      boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
      maxWidth: "900px",
      margin: "20px auto",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    heading: { textAlign: "center", color: "#333", marginBottom: "20px" },
    label: { display: "block", marginTop: "10px", color: "#555" },
    input: {
      width: "100%",
      padding: "10px",
      borderRadius: "6px",
      border: "1px solid #ccc",
      marginBottom: "15px",
      boxSizing: "border-box",
    },
    actionButtons: {
      display: "flex",
      justifyContent: "space-around",
      marginTop: "20px",
    },
    button: {
      padding: "12px 20px",
      border: "none",
      borderRadius: "8px",
      backgroundColor: "#2575fc",
      color: "#fff",
      fontSize: "16px",
      cursor: "pointer",
      transition: "background-color 0.3s, transform 0.2s",
    },
    buttonHover: {
      backgroundColor: "#6a11cb",
      transform: "scale(1.05)",
    },
  };

  return (
    <>
      <button style={styles.backButton} onClick={() => navigate("/student")}>← Back</button>
      <div style={styles.pageCard}>
        <h1 style={styles.heading}>Academics Feedback</h1>

      <label style={styles.label}>Year:</label>
      <select
        style={styles.input}
        value={year}
        onChange={(e) => updateDepartments(e.target.value)}
      >
        <option value="">Select Year</option>
        {[1, 2, 3, 4].map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>

      <label style={styles.label}>Department:</label>
      <select
        style={styles.input}
        value={dept}
        onChange={(e) => updateCourses(e.target.value)}
      >
        <option value="">Select Department</option>
        {year && Object.keys(data[year]).map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>

      <label style={styles.label}>Course:</label>
      <select
        style={styles.input}
        value={course}
        onChange={(e) => updateCourse(e.target.value)}
      >
        <option value="">Select Course</option>
        {year && dept && data[year][dept].map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <label style={styles.label}>Faculty (Choose Your Faculty):</label>
      <select
        style={styles.input}
        value={faculty}
        onChange={(e) => setFaculty(e.target.value)}
      >
        <option value="">Select Faculty</option>
        {indianFacultyNames.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>

      <div style={styles.actionButtons}>
        <button style={styles.button} onClick={() => goToPage("/academics-feedback")}>
          Feedback
        </button>
        <button style={styles.button} onClick={() => goToPage("/academics-complaint")}>
          Raise Complaint
        </button>
      </div>
      </div>
    </>
  );
};

export default Academics;
