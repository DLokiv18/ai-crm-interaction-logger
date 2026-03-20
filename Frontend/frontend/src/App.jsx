import { useState } from "react";
import "../Styles/App.css";

function App() {

  const [formData, setFormData] = useState({
    hcp_name: "",
    interaction_type: "",
    time: "",
    date: "",
    topics: "",
    sentiment: "Positive",
    outcome: "",
    followup: ""
  });

  const [input, setInput] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: input })
      });

      const data = await res.json();

      console.log("API RESPONSE:", data);

      if (!data || !data.data) {
        alert("No data from backend");
        return;
      }

      const ai = data.data;

      setFormData(prev => ({
        ...prev,
        hcp_name: ai.hcp_name || "",
        topics: ai.topics || "",
        sentiment: ai.sentiment || "Positive",
        outcome: ai.outcome || "",
        followup: ai.follow_up || "",
        date: ai.date || "",
        time: ai.time || ""   // ✅ FIXED
      }));

      setInput("");

    } catch (err) {
      console.error("ERROR:", err);
      alert("Backend not connected!");
    }
  };

  return (
    <div className="Main">

      {/* LEFT SIDE FORM */}
      <div className="Left_Div">

        <h2 className="Heading">Log HCP Interaction</h2>
        <h3>Interaction Details</h3>

        <table>
          <tbody>

          <tr>
            <td>
              <h3>HCP Name</h3>
              <input
                className="Input_style"
                name="hcp_name"
                placeholder="Search or Select HCP.."
                value={formData.hcp_name}
                onChange={handleChange}
              />
            </td>

            <td>
              <h3>Interaction Type</h3>
              <select
                className="Input_style1"
                name="interaction_type"
                value={formData.interaction_type}
                onChange={handleChange}
              >
                <option>Meeting</option>
                <option>Call</option>
              </select>
            </td>
          </tr>

          <tr>
            <td>
              <h3>Date</h3>
              <input
                className="Input_style"
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
              />
            </td>

            <td>
              <h3>Time</h3>
              <input
                className="Input_style1"
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
              />
            </td>
          </tr>

          <tr>
            <td>
              <h3>Attendees</h3>
              <input
                className="Input_style"
                type="text"
                placeholder="Enter names or search..."
              />
            </td>
          </tr>

          <tr>
            <td>
              <h3>Topics Discussed</h3>
              <textarea
                className="Input_style"
                name="topics"
                value={formData.topics}
                onChange={handleChange}
                placeholder="Topics Discussed"
              />
            </td>
          </tr>

          <tr>
            <td>
              <button className="Input_style">
                🎤 Summarize from Voice Note
              </button>
            </td>
          </tr>

          <tr>
            <td>
              <h3>Materials Shared/Samples Distributed</h3>

              <div className="First_box">
                <h3>Materials Shared</h3>
                <h5>No Materials Added</h5>
              </div>

              <br />

              <div className="Second_box">
                <h3>Samples Distributed</h3>
                <h5>No Samples Added</h5>
              </div>
            </td>
          </tr>

          <tr>
            <td>
              <h3>Observed/Inferred HCP Sentiment</h3>

              <label>
                <input
                  type="radio"
                  name="sentiment"
                  value="Positive"
                  checked={formData.sentiment === "Positive"}
                  onChange={handleChange}
                />
                Positive
              </label>

              <label>
                <input
                  type="radio"
                  name="sentiment"
                  value="Neutral"
                  checked={formData.sentiment === "Neutral"}
                  onChange={handleChange}
                />
                Neutral
              </label>

              <label>
                <input
                  type="radio"
                  name="sentiment"
                  value="Negative"
                  checked={formData.sentiment === "Negative"}
                  onChange={handleChange}
                />
                Negative
              </label>
            </td>
          </tr>

          <tr>
            <td>
              <h3>Outcomes</h3>
              <textarea
                className="Input_style"
                name="outcome"
                value={formData.outcome}
                onChange={handleChange}
                placeholder="Outcome"
              />
            </td>
          </tr>

          <tr>
            <td>
              <h3>Follow-up Actions</h3>
              <textarea
                className="Input_style"
                name="followup"
                value={formData.followup}
                onChange={handleChange}
                placeholder="Follow-up Actions"
              />
            </td>
          </tr>

          <tr>
            <td colSpan="2">
              <h3>AI Suggested Follow-ups</h3>
              <p className="ai-title">AI Suggested Follow-ups:</p>
              <p className="ai-link">+ Schedule follow-up meeting in 2 weeks</p>
              <p className="ai-link">+ Send OncoBoost Phase III PDF</p>
              <p className="ai-link">+ Add Dr. Sharma to advisory board invite list</p>
            </td>
          </tr>

          </tbody>
        </table>

      </div>

      {/* RIGHT SIDE CHAT */}
      <div className="Right_Div">

        <div className="ai-card">

          <h3 className="ai-heading">🤖 AI Assistant</h3>
          <p className="ai-subtext">Log interaction via chat</p>

          <div className="ai-box">
            <p>
              Log interaction details here (e.g., "Met Dr. Smith, discussed Product X efficacy, positive sentiment")
            </p>
          </div>

          <div className="ai-input-section">
            <input
              type="text"
              placeholder="Describe interaction..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />

            <button onClick={handleSend}>Log</button>
          </div>

        </div>

      </div>

    </div>
  );
}

export default App;