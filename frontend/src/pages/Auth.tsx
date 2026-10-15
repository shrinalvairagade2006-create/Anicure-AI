import { useState } from "react";
import { PawPrint, Mail, Lock, User, ArrowRight } from "lucide-react";
import "./Auth.css";

type AuthProps = {
  onLogin: (user: { id: number; name: string; email: string }) => void;
};

function Auth({ onLogin }: AuthProps) {
  const [isSignup, setIsSignup] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

 
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  setError("");
  setLoading(true);

  try {
    const endpoint = isSignup
      ? "http://127.0.0.1:8000/signup"
      : "http://127.0.0.1:8000/login";

    const payload = isSignup
      ? { name, email, password }
      : { email, password };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || `Request failed (${response.status})`
      );
    }

    onLogin(data.user);
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Unable to connect to server."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-logo">
            <PawPrint size={27} />
          </div>
          <div>
            <strong>VetVision</strong>
            <span>AI Veterinary Care</span>
          </div>
        </div>

        <div className="auth-hero">
          <div className="hero-paw">
            <PawPrint size={70} />
          </div>
          <h1>
            Smarter care.
            <br />
            <span>Healthier pets.</span>
          </h1>
          <p>
            AI-powered veterinary healthcare with real
            veterinarians when your pet needs them.
          </p>
          <div className="auth-features">
            <div>✓ AI Pet Health Assessment</div>
            <div>✓ Connect with Veterinarians</div>
            <div>✓ Digital Medical Records</div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-card-header">
            <p>{isSignup ? "CREATE ACCOUNT" : "WELCOME BACK"}</p>
            <h2>
              {isSignup ? "Create your account" : "Welcome back!"}
            </h2>
            <span>
              {isSignup
                ? "Start managing your pet's health today."
                : "Sign in to continue to VetVision."}
            </span>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {isSignup && (
              <div className="input-group">
                <label>Full Name</label>
                <div className="input-box">
                  <User size={18} />
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="input-group">
              <label>Email Address</label>
              <div className="input-box">
                <Mail size={18} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="input-box">
                <Lock size={18} />
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isSignup
                  ? "Create Account"
                  : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-switch">
            <span>
              {isSignup
                ? "Already have an account?"
                : "Don't have an account?"}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup);
                setError("");
              }}
            >
              {isSignup ? "Sign In" : "Create Account"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Auth;


