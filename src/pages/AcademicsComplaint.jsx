import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import { NotificationModal } from "../components/NotificationModal";

function AcademicsComplaint() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { faculty } = location.state || {};
  const [complaint, setComplaint] = useState("");
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({ title: "", message: "", type: "success" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!complaint.trim()) {
      showToast("Please enter a complaint!", "warning");
      return;
    }
    // check whether this category is blocked for complaints
    const blocks = JSON.parse(localStorage.getItem("complaintBlockList")) || { academics: [], sports: [], hostel: [], categoryBlocked: {} };
    if (blocks.categoryBlocked && blocks.categoryBlocked.academics) {
      setNotificationData({
        title: "Access Denied",
        message: "Complaints for Academics have been disabled by an administrator.",
        type: "error"
      });
      setShowNotification(true);
      return;
    }
    const complaints = JSON.parse(localStorage.getItem("academicsComplaints")) || [];
    complaints.push({ faculty, text: complaint, date: new Date().toLocaleString() });
    localStorage.setItem("academicsComplaints", JSON.stringify(complaints));
    
    setNotificationData({
      title: "Success!",
      message: "Your complaint has been submitted successfully.",
      type: "success"
    });
    setShowNotification(true);
    
    setTimeout(() => {
      navigate("/academics");
    }, 2000);
  };

  // Inline CSS
  const styles = {
    pageCard: {
      backgroundColor: "#fff",
      padding: "20px",
      borderRadius: "8px",
      boxShadow: "0 0 10px rgba(0,0,0,0.1)",
      maxWidth: "600px",
      margin: "20px auto",
      fontFamily: "Arial, sans-serif",
    },
    heading: {
      margin: "0 0 20px 0",
      textAlign: "center",
    },
    label: {
      display: "block",
      marginTop: "15px",
      fontWeight: "bold",
    },
    textarea: {
      width: "100%",
      padding: "6px",
      marginTop: "5px",
      borderRadius: "4px",
      border: "1px solid #ccc",
      resize: "vertical",
    },
    button: {
      marginTop: "20px",
      padding: "10px 20px",
      backgroundColor: "#4CAF50",
      color: "#fff",
      border: "none",
      borderRadius: "5px",
      cursor: "pointer",
      fontSize: "16px",
    },
  };

  return (
    <div style={styles.pageCard}>
      <NotificationModal 
        isOpen={showNotification}
        title={notificationData.title}
        message={notificationData.message}
        type={notificationData.type}
        onClose={() => setShowNotification(false)}
      />
      <h1 style={styles.heading}>Academics Complaint</h1>
      <form onSubmit={handleSubmit}>
        <label style={styles.label}>Write your complaint:</label>
        <textarea
          value={complaint}
          onChange={(e) => setComplaint(e.target.value)}
          placeholder="Type your complaint here..."
          required
          style={styles.textarea}
          rows={6}
        ></textarea>
        <button type="submit" style={styles.button}>Submit Complaint</button>
      </form>
    </div>
  );
}

export default AcademicsComplaint;
