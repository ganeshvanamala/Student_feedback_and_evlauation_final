import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import { NotificationModal } from "../components/NotificationModal";

function SportsComplaint() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { name, id, sport } = location.state || {};
  const [complaint, setComplaint] = useState("");
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({ title: "", message: "", type: "success" });

  const styles = {
    pageCard: {
      background: "rgba(255, 248, 240, 0.9)",
      padding: "40px",
      borderRadius: "20px",
      boxShadow: "0 15px 30px rgba(0,0,0,0.3)",
      textAlign: "center",
      width: "450px",
      margin: "50px auto",
      fontFamily: "Arial, sans-serif",
    },
    heading: { marginBottom: "30px", color: "#b01b3b" },
    label: { display: "block", textAlign: "left", marginTop: "15px", marginBottom: "5px", fontWeight: "bold" },
    textarea: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ccc", marginBottom: "20px" },
    button: { padding: "15px", width: "100%", fontSize: "18px", border: "none", borderRadius: "10px", cursor: "pointer", color: "white", background: "linear-gradient(135deg, #ff6a00 0%, #ee0979 100%)" },
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!complaint.trim()) {
      showToast("Please enter a complaint!", "warning");
      return;
    }
    // check block list
    const blocks = JSON.parse(localStorage.getItem("complaintBlockList")) || { academics: [], sports: [], hostel: [], categoryBlocked: {} };
    if (blocks.categoryBlocked && blocks.categoryBlocked.sports) {
      setNotificationData({
        title: "Access Denied",
        message: "Complaints for Sports have been disabled by an administrator.",
        type: "error"
      });
      setShowNotification(true);
      return;
    }
    if (id && Array.isArray(blocks.sports) && blocks.sports.includes(id)) {
      setNotificationData({
        title: "Access Denied",
        message: "You are blocked from submitting further Sports complaints.",
        type: "error"
      });
      setShowNotification(true);
      return;
    }

    const complaints = JSON.parse(localStorage.getItem("sportsComplaints")) || [];
    complaints.push({
      name,
      id,
      sport,
      text: complaint,
      date: new Date().toLocaleString(),
    });
    localStorage.setItem("sportsComplaints", JSON.stringify(complaints));
    
    setNotificationData({
      title: "Success!",
      message: "Your complaint has been submitted successfully.",
      type: "success"
    });
    setShowNotification(true);
    
    setTimeout(() => {
      navigate("/sports");
    }, 2000);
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
      <h1 style={styles.heading}>Sports Complaint</h1>
      <form onSubmit={handleSubmit}>
        <label style={styles.label}>Write your complaint:</label>
        <textarea
          value={complaint}
          onChange={(e) => setComplaint(e.target.value)}
          placeholder="Type your complaint here..."
          rows="6"
          style={styles.textarea}
          required
        ></textarea>
        <button type="submit" style={styles.button}>Submit Complaint</button>
      </form>
    </div>
  );
}

export default SportsComplaint;
