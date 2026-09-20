import { useState } from "react";
import "./App.css";
import UrgencyScreen from "./UrgencyScreen";

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [prediction, setPrediction] = useState("");
  const [confidence, setConfidence] =
    useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile =
      e.target.files?.[0];

    if (!selectedFile) return;

    setFile(selectedFile);
    setPrediction("");
    setConfidence(null);
    setError("");

    const imageUrl =
      URL.createObjectURL(selectedFile);

    setPreview(imageUrl);
  };

  const handlePredict = async () => {
    if (!file) {
      setError(
        "Please choose a dog skin image first."
      );
      return;
    }

    setLoading(true);
    setError("");
    setPrediction("");
    setConfidence(null);

    try {
      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch(
        "http://localhost:8000/predict",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(
          `HTTP error: ${response.status}`
        );
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setPrediction(data.prediction);
      setConfidence(data.confidence);

    } catch (err) {

      console.error(
        "Prediction error:",
        err
      );

      setError(
        "Unable to connect to VetVision AI backend."
      );

    } finally {
      setLoading(false);
    }
  };

  const resetImage = () => {
    setFile(null);
    setPreview("");
    setPrediction("");
    setConfidence(null);
    setError("");
  };

  const scrollToSection = (
    id: string
  ) => {
    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: "smooth",
      });
  };

  return (
    <div className="app">

      {/* ================================================= */}
      {/* NAVBAR */}
      {/* ================================================= */}

      <nav className="navbar">

        <div className="logo">
          <span className="logo-paw">
            🐾
          </span>

          <div>
            <strong>
              VetVision
            </strong>

            <small>
              AI Veterinary Care
            </small>
          </div>
        </div>

        <div className="nav-links">
          <button
            onClick={() =>
              scrollToSection("home")
            }
          >
            Home
          </button>

          <button
            onClick={() =>
              scrollToSection("screening")
            }
          >
            Skin AI
          </button>

          <button
            onClick={() =>
              scrollToSection("urgency")
            }
          >
            Urgency AI
          </button>

          <button
            onClick={() =>
              scrollToSection("features")
            }
          >
            Features
          </button>
        </div>

        <button
          className="nav-cta"
          onClick={() =>
            scrollToSection("urgency")
          }
        >
          Check Health →
        </button>

      </nav>


      {/* ================================================= */}
      {/* HERO */}
      {/* ================================================= */}

      <section
        className="hero"
        id="home"
      >

        <div className="hero-content">

          <div className="hero-badge">
            <span>✦</span>
            AI-POWERED VETERINARY SCREENING
          </div>

          <h1>
            Smarter care for
            <span> healthier pets.</span>
          </h1>

          <p>
            VetVision combines AI-powered
            image screening with symptom-based
            urgency assessment to support
            better veterinary care decisions.
          </p>

          <div className="hero-buttons">

            <button
              className="primary-btn"
              onClick={() =>
                scrollToSection("screening")
              }
            >
              Skin AI Screening
              <span>→</span>
            </button>

            <button
              className="secondary-btn"
              onClick={() =>
                scrollToSection("urgency")
              }
            >
              Check Urgency
            </button>

          </div>

          <div className="hero-note">
            <span>✓</span>
            AI screening designed to support
            veterinary attention — not replace it.
          </div>

        </div>

        <div className="hero-visual">

          <div className="hero-circle">

            <div className="pet-card">

              <div className="pet-avatar">
                🐕
              </div>

              <div>
                <strong>
                  Pet Health
                </strong>

                <span>
                  AI Screening Ready
                </span>
              </div>

              <div className="status-dot" />

            </div>

            <div className="floating-card card-one">
              <span>✦</span>
              <div>
                <strong>
                  Skin AI
                </strong>
                <small>
                  Image screening
                </small>
              </div>
            </div>

            <div className="floating-card card-two">
              <span>♡</span>
              <div>
                <strong>
                  Urgency AI
                </strong>
                <small>
                  Symptom assessment
                </small>
              </div>
            </div>

          </div>

        </div>

      </section>


      {/* ================================================= */}
      {/* SKIN AI SCREENING */}
      {/* ================================================= */}

      <section
        className="screening-section"
        id="screening"
      >

        <div className="section-heading">

          <div className="section-badge">
            <span>✦</span>
            IMAGE AI SCREENING
          </div>

          <h2>
            Check your dog's
            <span> skin health.</span>
          </h2>

          <p>
            Upload a clear image of the
            affected skin area for AI-based
            screening.
          </p>

        </div>

        <div className="screening-card">

          <div className="upload-side">

            {preview ? (
              <div className="preview-wrapper">

                <img
                  src={preview}
                  alt="Selected dog skin"
                  className="preview-image"
                />

                <button
                  className="remove-image"
                  onClick={resetImage}
                >
                  ×
                </button>

              </div>
            ) : (
              <label
                className="upload-box"
                htmlFor="dog-image"
              >

                <div className="upload-icon">
                  📷
                </div>

                <h3>
                  Upload Dog Skin Image
                </h3>

                <p>
                  Choose a clear JPG, JPEG
                  or PNG image.
                </p>

                <span className="choose-btn">
                  Choose Image
                </span>

                <small>
                  For better results, use a
                  clear and well-lit image.
                </small>

                <input
                  id="dog-image"
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={handleFileChange}
                  hidden
                />

              </label>
            )}

          </div>

          <div className="screening-info">

            <span className="mini-label">
              VISION AI
            </span>

            <h3>
              AI-assisted skin
              condition screening
            </h3>

            <p>
              VetVision analyzes the uploaded
              image using a trained deep-learning
              model for selected dog skin
              conditions.
            </p>

            <div className="supported-box">

              <strong>
                Supported screening classes
              </strong>

              <div className="class-list">

                <span>
                  Bacterial Dermatosis
                </span>

                <span>
                  Fungal Infection
                </span>

                <span>
                  Healthy
                </span>

                <span>
                  Hypersensitivity Dermatitis
                </span>

              </div>

            </div>

            {file && (
              <button
                className="analyze-btn"
                onClick={handlePredict}
                disabled={loading}
              >
                {loading
                  ? "Analyzing Image..."
                  : "Analyze Image →"}
              </button>
            )}

            {error && (
              <div className="error-box">
                ⚠ {error}
              </div>
            )}

            {prediction && (
              <div className="prediction-card">

                <div className="prediction-icon">
                  ✓
                </div>

                <div className="prediction-content">

                  <span>
                    AI SCREENING RESULT
                  </span>

                  <h3>
                    {prediction}
                  </h3>

                  <p>
                    Confidence:
                    <strong>
                      {" "}
                      {confidence}%
                    </strong>
                  </p>

                </div>

              </div>
            )}

          </div>

        </div>

        <div className="screening-disclaimer">
          <span>ⓘ</span>
          This AI screening is for informational
          support and does not replace examination
          or diagnosis by a qualified veterinarian.
        </div>

      </section>


      {/* ================================================= */}
      {/* URGENCY AI */}
      {/* ================================================= */}

      <UrgencyScreen />


      {/* ================================================= */}
      {/* FEATURES */}
      {/* ================================================= */}

      <section
        className="features-section"
        id="features"
      >

        <div className="section-heading centered">

          <div className="section-badge">
            <span>✦</span>
            WHY VETVISION
          </div>

          <h2>
            Technology supporting
            <span> better pet care.</span>
          </h2>

          <p>
            Built to bring AI-assisted screening
            and veterinary support into one
            connected experience.
          </p>

        </div>

        <div className="feature-grid">

          <div className="feature-card">

            <div className="feature-icon">
              🤖
            </div>

            <span className="feature-number">
              01
            </span>

            <h3>
              AI Screening
            </h3>

            <p>
              Image-based AI screening for
              selected dog skin conditions.
            </p>

          </div>

          <div className="feature-card">

            <div className="feature-icon">
              🧠
            </div>

            <span className="feature-number">
              02
            </span>

            <h3>
              Urgency Assessment
            </h3>

            <p>
              Symptom-based screening that
              categorizes cases into Low,
              Medium, High or Emergency.
            </p>

          </div>

          <div className="feature-card">

            <div className="feature-icon">
              🩺
            </div>

            <span className="feature-number">
              03
            </span>

            <h3>
              Vet Support
            </h3>

            <p>
              AI screening is designed to
              support — not replace —
              professional veterinary care.
            </p>

          </div>

        </div>

      </section>


      {/* ================================================= */}
      {/* FOOTER */}
      {/* ================================================= */}

      <footer className="footer">

        <div className="footer-brand">

          <div className="logo">
            <span className="logo-paw">
              🐾
            </span>

            <div>
              <strong>
                VetVision
              </strong>

              <small>
                AI Veterinary Care
              </small>
            </div>
          </div>

          <p>
            Smarter technology for
            healthier pets.
          </p>

        </div>

        <div className="footer-right">
          © 2026 VetVision AI
        </div>

      </footer>

    </div>
  );
}

export default App;