import { useEffect, useState } from 'react';
import './App.css';
import { EmailService, type EmailMetadata } from './api/email';

function App() {
  const [emails, setEmails] = useState<EmailMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEmails();
  }, []);

  async function loadEmails() {
    try {
      const data = await EmailService.fetchSuspiciousEmails();
      setEmails(data);
    } catch (error) {
      console.error("Failed to load emails", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAnalyze(email: EmailMetadata) {
    const btn = document.getElementById(`btn-${email.id}`) as HTMLButtonElement;
    if (btn) btn.innerText = "⏳ Analyzing...";

    try {
      // Lazy load detection service to avoid circular dependency issues if any
      const { DetectionService } = await import('./api/detection');
      const result = await DetectionService.analyze(email);

      alert(`
        🛡️ Analysis Complete:
        Risk Score: ${result.risk_score}/100
        Verdict: ${result.verdict}
        Attack Type: ${result.attack_type || "N/A"}
        Reasons:
        - ${result.reasons.join("\n- ")}
      `);
    } catch (error) {
      alert("Analysis failed: " + error);
    } finally {
      if (btn) btn.innerText = "🔍 Analyze DNA";
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>🛡️ Phishing Detector</h1>
        <p className="subtitle">Scanning for threats...</p>
      </header>

      <div className="content">
        {loading ? (
          <p>Loading suspicious emails...</p>
        ) : emails.length === 0 ? (
          <p className="safe-state">No threats detected.</p>
        ) : (
          <ul className="email-list">
            {emails.map((email) => (
              <li key={email.id} className="email-item">
                <div className="email-header">
                  <span className={`badge ${email.source.toLowerCase()}`}>{email.source}</span>
                  <span className="date">{new Date(email.internalDate).toLocaleDateString()}</span>
                </div>
                <h3 className="email-subject">{email.subject}</h3>
                <p className="email-sender">{email.sender}</p>
                <button
                  id={`btn-${email.id}`}
                  className="analyze-btn"
                  onClick={() => handleAnalyze(email)}
                >
                  🔍 Analyze DNA
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <footer className="footer">
        <p>Protected by AI Sentinel</p>
      </footer>
    </div>
  );
}

export default App;
