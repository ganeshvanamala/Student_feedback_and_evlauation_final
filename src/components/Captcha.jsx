import React, { useState, useEffect } from "react";
import "../styles/Captcha.css";

export function Captcha({ onVerify }) {
  const [captcha, setCaptcha] = useState(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 20) + 1;
    const num2 = Math.floor(Math.random() * 20) + 1;
    const operators = ["+", "-", "*"];
    const operator = operators[Math.floor(Math.random() * operators.length)];

    let answer;
    if (operator === "+") {
      answer = num1 + num2;
    } else if (operator === "-") {
      answer = num1 - num2;
    } else {
      answer = num1 * num2;
    }

    setCaptcha({ question: `${num1} ${operator} ${num2}`, answer });
    setUserAnswer("");
    setIsVerified(false);
    onVerify(false);
  };

  const handleVerify = () => {
    if (!userAnswer.trim()) {
      alert("Please enter the answer");
      return;
    }

    if (parseInt(userAnswer) === captcha.answer) {
      setIsVerified(true);
      onVerify(true);
    } else {
      alert("Incorrect answer! Try again.");
      generateCaptcha();
    }
  };

  const handleRefresh = () => {
    generateCaptcha();
  };

  if (!captcha) return <div>Loading CAPTCHA...</div>;

  return (
    <div className="captcha-container">
      <div className="captcha-box">
        <label className="captcha-label">Security Check:</label>
        <div className="captcha-question">
          <span className="captcha-text">{captcha.question} = ?</span>
          <button type="button" onClick={handleRefresh} className="captcha-refresh-btn" title="Refresh CAPTCHA">
            🔄
          </button>
        </div>
        <input
          type="text"
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          placeholder="Enter your answer"
          className="captcha-input"
          disabled={isVerified}
        />
        <button
          type="button"
          onClick={handleVerify}
          className={`captcha-verify-btn ${isVerified ? "verified" : ""}`}
          disabled={isVerified}
        >
          {isVerified ? "✓ Verified" : "Verify"}
        </button>
      </div>
    </div>
  );
}
