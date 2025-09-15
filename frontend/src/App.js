import React, { useState, useEffect } from "react";
import "./styles.css";

function App() {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [name, setName] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/questions")
      .then((res) => res.json())
      .then((data) => setQuestions(data.questions))
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = async () => {
    if (!name || !answer) {
      alert("Please enter your name and answer!");
      return;
    }

    const response = await fetch("http://127.0.0.1:8000/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name,
        question: questions[currentIndex],
        answer: answer,
      }),
    });

    const data = await response.json();
    setFeedback(data);
    setAnswer(""); // reset for next question
    setCurrentIndex((prev) => (prev + 1 < questions.length ? prev + 1 : prev));
  };

  return (
    <div className="container">
      <h1>Emotion-Aware Virtual Interviewer</h1>

      <input
        type="text"
        placeholder="Enter Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      {questions.length > 0 && currentIndex < questions.length && (
        <div className="question-section">
          <h2>Q: {questions[currentIndex]}</h2>
          <textarea
            rows="4"
            placeholder="Type your answer here..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <button onClick={handleSubmit}>Submit Answer</button>
        </div>
      )}

      {feedback && (
        <div className="feedback">
          <h3>Feedback:</h3>
          <p><strong>Sentiment:</strong> {feedback.sentiment_label} ({feedback.sentiment_score.toFixed(2)})</p>
          <p><strong>Word Count:</strong> {feedback.word_count}</p>
          <p><strong>Entities Detected:</strong> {feedback.entities.map(e => e[0]).join(", ") || "None"}</p>
          <p><strong>Suggestions:</strong> {feedback.suggestions}</p>
        </div>
      )}
    </div>
  );
}

export default App;