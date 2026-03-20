from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import TypedDict
from langgraph.graph import StateGraph
from groq import Groq
import mysql.connector
import json
import re
from datetime import datetime, timedelta

# ---------------- FASTAPI ----------------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- GROQ ----------------
# client = Groq(api_key="Enter your API Here")

# ---------------- MYSQL ----------------
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="lion",
    database="ai_crm"
)
cursor = db.cursor()

# ---------------- INPUT ----------------
class ChatInput(BaseModel):
    message: str

# ---------------- STATE ----------------
class State(TypedDict):
    text: str
    hcp_name: str
    topics: str
    sentiment: str
    outcome: str
    follow_up: str
    date: str
    time: str

# ---------------- LLM CALL ----------------
def call_llm(prompt):
    try:
        res = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0
        )
        return res.choices[0].message.content
    except Exception as e:
        print("LLM Error:", e)
        return "{}"

# ---------------- TIME CONVERTER ----------------
def convert_time(time_str):
    try:
        return datetime.strptime(time_str.strip().lower(), "%I%p").strftime("%H:%M")
    except:
        try:
            return datetime.strptime(time_str.strip().lower(), "%I:%M%p").strftime("%H:%M")
        except:
            return ""

# ---------------- TOOL 1 ----------------
def log_tool(state: State):

    prompt = f"""
    Extract structured data in JSON:

    {{
      "hcp_name": "",
      "topics": "",
      "sentiment": "",
      "outcome": "",
      "date": "",
      "time": ""
    }}

    Text:
    {state['text']}
    """

    content = call_llm(prompt)

    try:
        start = content.find("{")
        end = content.rfind("}") + 1
        data = json.loads(content[start:end])
    except:
        data = {}

    state["hcp_name"] = data.get("hcp_name", "")

    topics = data.get("topics", "")
    if isinstance(topics, list):
        topics = ", ".join(topics)
    state["topics"] = topics

    state["sentiment"] = data.get("sentiment", "")
    state["outcome"] = data.get("outcome", "")
    state["date"] = data.get("date", "")
    state["time"] = data.get("time", "")

    text = state["text"].lower()

    # 🔥 Outcome fallback
    if not state["outcome"]:
        if "not interested" in text:
            state["outcome"] = "Not Interested"
        elif "interested" in text:
            state["outcome"] = "Interested"

    # 🔥 Date fix
    if state["date"]:
        if state["date"].lower() == "today":
            state["date"] = datetime.now().strftime("%Y-%m-%d")
        elif state["date"].lower() == "tomorrow":
            state["date"] = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")

    # 🔥 Time fix
    if not state["time"]:
        match = re.search(r'(\d{1,2}(:\d{2})?\s?(am|pm))', text)
        if match:
            state["time"] = match.group()

    if state["time"]:
        state["time"] = convert_time(state["time"])

    return state

# ---------------- TOOL 2 ----------------
def follow_tool(state: State):
    if "tomorrow" in state["text"].lower():
        state["follow_up"] = "Follow up tomorrow"
    elif "next week" in state["text"].lower():
        state["follow_up"] = "Follow up next week"
    else:
        state["follow_up"] = "Follow up next meeting"
    return state

# ---------------- GRAPH ----------------
graph = StateGraph(State)
graph.add_node("log", log_tool)
graph.add_node("follow", follow_tool)

graph.set_entry_point("log")
graph.add_edge("log", "follow")

app_graph = graph.compile()

# ---------------- ROUTE ----------------
@app.post("/chat")
def chat(data: ChatInput):

    result = app_graph.invoke({
        "text": data.message,
        "hcp_name": "",
        "topics": "",
        "sentiment": "",
        "outcome": "",
        "follow_up": "",
        "date": "",
        "time": ""
    })

    for key in result:
        if result[key] is None:
            result[key] = ""

    cursor.execute("""
        INSERT INTO interactions 
        (hcp_name, topics, sentiment, outcome, follow_up, date, time)
        VALUES (%s,%s,%s,%s,%s,%s,%s)
    """, (
        result["hcp_name"],
        result["topics"],
        result["sentiment"],
        result["outcome"],
        result["follow_up"],
        result["date"],
        result["time"]
    ))

    db.commit()

    return {"data": result}
