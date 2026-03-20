# 🤖 AI CRM Interaction Logger

An AI-powered CRM assistant that converts unstructured chat input into structured interaction data and auto-fills a form in real-time.

---

## 🚀 Features

- 💬 Chat-based interaction logging
- 🧠 AI extracts structured data (HCP name, topics, sentiment, outcome, date, time)
- ⚡ Real-time form auto-fill
- 📅 Date normalization (today → actual date)
- ⏰ Time conversion (5pm → 17:00)
- 💾 Stores data in MySQL database
- 🔄 Handles unstructured and real-world inputs

---

## 🧠 How It Works

1. User enters interaction details in chat
2. AI (LLM) processes the text
3. Backend extracts structured fields
4. Form auto-fills instantly
5. Data is stored in MySQL

---

## 🛠️ Tech Stack

### Frontend
- React.js
- CSS

### Backend
- FastAPI (Python)
- LangGraph (AI workflow)
- Groq LLM API

### Database
- MySQL
