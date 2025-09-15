# app.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from transformers import pipeline
import spacy

# Initialize FastAPI app
app = FastAPI(title="Emotion-Aware Virtual Interviewer")

# Load NLP models
nlp = spacy.load("en_core_web_sm")
emotion_analyzer = pipeline("sentiment-analysis")  # For simplicity, can be replaced with emotion recognition

# Request model
class CandidateResponse(BaseModel):
    name: str
    question: str
    answer: str

# Example questions
questions = [
    "Tell me about yourself.",
    "Why do you want to work at our company?",
    "Describe a challenging project you've worked on."
]

# Endpoint to get questions
@app.get("/questions")
def get_questions():
    return {"questions": questions}

# Endpoint to submit answer and analyze
@app.post("/analyze")
def analyze_response(response: CandidateResponse):
    try:
        # NLP-based analysis
        doc = nlp(response.answer)
        word_count = len([token.text for token in doc if token.is_alpha])
        key_entities = [(ent.text, ent.label_) for ent in doc.ents]

        # Emotion / sentiment analysis
        sentiment = emotion_analyzer(response.answer)[0]

        feedback = {
            "candidate_name": response.name,
            "question": response.question,
            "word_count": word_count,
            "entities": key_entities,
            "sentiment_label": sentiment['label'],
            "sentiment_score": sentiment['score'],
            "suggestions": "Speak clearly, be concise, and maintain positive tone." if sentiment['label']=="NEGATIVE" else "Good job!"
        }

        return feedback
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)