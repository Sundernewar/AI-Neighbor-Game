import { useState, useEffect, useRef } from "react";
import "./NeighborGameUI.css";

export default function NeighborGameUI() {
  const hasStarted = useRef(false);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [npcState, setNpcState] = useState(null);
  const [loading, setLoading] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  // 🔥 Ref for auto-scroll
  const messagesEndRef = useRef(null);

  // 🔥 Reset AI when page loads
  useEffect(() => {
    if (hasStarted.current) return; // 🛑 stop second execution
    hasStarted.current = true;

    const startGame = async () => {
      try {
        await fetch("http://127.0.0.1:8000/api/reset", {
          method: "POST",
        });

        const res = await fetch("http://127.0.0.1:8000/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: "A knock is heard at your apartment door.",
          }),
        });

        const data = await res.json();

        setNpcState(data);
        setMessages([{ role: "assistant", text: data.dialogue }]);
      } catch (err) {
        console.error("Start error:", err);
      }
    };

    startGame();
  }, []);

  // 🔥 Auto-scroll whenever messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userText = input;

    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });

      const data = await res.json();
      setNpcState(data);
      if (data.suspicion_level == 10 || data.let_in) {
        // game over
        setGameOver(true);
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.dialogue },
      ]);
    } catch (e) {
      console.error("Fetch error:", e);
    }

    setLoading(false);
  };

  return (
    <div className="game-container">
      <h1 className="game-title">🚪 AI Neighbor Door</h1>

      {npcState && (
        <div className="npc-panel">
          <div className="npc-header">
            <span>👤 {npcState.character}</span>
            <span>😶 {npcState.mood}</span>
          </div>

          <div className="suspicion-bar">
            <div
              className="suspicion-fill"
              style={{ width: `${npcState.suspicion_level * 10}%` }}
            ></div>
          </div>

          <p className="suspicion-text">
            Suspicion Level: {npcState.suspicion_level}/10
          </p>
        </div>
      )}

      <div className="chat-box">
        <div className="messages">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`message ${
                m.role === "user" ? "user-message" : "npc-message"
              }`}
            >
              {m.text}
            </div>
          ))}

          {/* 👇 AI thinking bubble */}
          {loading && (
            <div className="message npc-message loading-bubble">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <input
            value={input}
            disabled={gameOver}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Talk to the neighbor..."
          />

          <button onClick={sendMessage} disabled={loading}>
            {loading ? "..." : "Speak"}
          </button>
        </div>
      </div>

      {gameOver && <div className="game-over">🎮 Game Over</div>}
    </div>
  );
}
