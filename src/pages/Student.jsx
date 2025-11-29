import React from "react";
import { useNavigate } from "react-router-dom";

const Student = () => {
  const navigate = useNavigate();

  const pageStyle = {
    margin: 0,
    fontFamily: "Arial, sans-serif",
    background: "url('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=2070&auto=format&fit=crop') no-repeat center center fixed",
    backgroundSize: "cover",
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  };

  const cardStyle = {
    background: "rgba(240, 248, 255, 0.85)",
    padding: "50px",
    borderRadius: "20px",
    boxShadow: "0 15px 30px rgba(0,0,0,0.3)",
    textAlign: "center",
    width: "400px",
  };

  const buttonStyle = {
    display: "block",
    width: "100%",
    padding: "15px",
    margin: "12px 0",
    fontSize: "18px",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    color: "white",
    background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h1>Student Portal</h1>
        <div>
          <button style={buttonStyle} onClick={() => navigate("/academics")}>Academics</button>
          <button style={buttonStyle} onClick={() => navigate("/sports")}>Sports</button>
          <button style={buttonStyle} onClick={() => navigate("/hostel")}>Hostel</button>
        </div>
        <button style={{ ...buttonStyle, marginTop: "20px" }} onClick={() => navigate("/")}>Logout</button>
      </div>
    </div>
  );
};

export default Student;
