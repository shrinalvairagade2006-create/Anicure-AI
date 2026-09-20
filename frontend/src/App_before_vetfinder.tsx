import { useState } from "react";
import type { ChangeEvent } from "react";
import UrgencyScreen from "./UrgencyScreen";
import "./App.css";

function App() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [skinResult, setSkinResult] = useState<any>(null);
  const [skinLoading, setSkinLoading] = useState(false);
  const [showUrgency, setShowUrgency] = useState(false);

  // Image selection
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
    setSkinResult(null);
  };

  // Skin AI prediction
  const analyzeSkin = async () => {
    if (!selectedImage) {
      alert("Please select a dog skin image first.");
      return;
    }

    setSkinLoading(true);
    setSkinResult(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedImage);

      const response = await fetch(
        "http://127.0.0.1:8000/predict",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Skin AI request failed");
      }

      const data = await response.json();

      setSkinResult(data);

      setTimeout(() => {
        document
          .getElementById("skin-tool")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (error) {
      console.error(error);
      alert(
        "Unable to connect to VetVision AI backend. Please make sure FastAPI is running."
      );
    } finally {
      setSkinLoading(false);
    }
  };

  // Reset image
  const resetSkin = () => {
    setSelectedImage(null);
    setPreview("");
    setSkinResult(null);
  };

  // Open urgency screening
  const openUrgency = () => {
    setShowUrgency(true);

    setTimeout(() => {
      document
        .getElementById("urgency-tool")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">
        <div className="nav-container">

          <div className="logo">
            <div className="logo-icon">🐾</div>

            <div>
              <h2>VetVision</h2>
              <span>AI Veterinary Care</span>
            </div>
          </div>

          <nav className="nav-links">
            <a href="#home">Home</a>
            <a href="#screening">AI Screening</a>
            <a href="#features">Features</a>
            <a href="#about">About</a>
          </nav>

          <button
            className="nav-button"
            onClick={openUrgency}
          >
            Start Screening
          </button>

        </div>
      </header>


      {/* HERO */}
      <section id="home" className="hero">

        <div className="hero-container">

          <div className="hero-content">

            <div className="hero-badge">
              🩺 AI-Powered Veterinary Healthcare
            </div>

            <h1>
              Smarter Care for
              <span> Every Pet.</span>
            </h1>

            <p>
              VetVision uses artificial intelligence to help pet
              owners understand symptoms, screen skin conditions,
              and identify the urgency of veterinary care.
            </p>

            <div className="hero-buttons">

              <button
                className="primary-button"
                onClick={() =>
                  document
                    .getElementById("screening")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Explore AI Screening →
              </button>

              <button
                className="secondary-button"
                onClick={openUrgency}
              >
                Check Pet Urgency
              </button>

            </div>

            <div className="hero-stats">

              <div>
                <strong>AI</strong>
                <span>Powered</span>
              </div>

              <div>
                <strong>24/7</strong>
                <span>Screening</span>
              </div>

              <div>
                <strong>🐶 🐱</strong>
                <span>Pet Focused</span>
              </div>

            </div>

          </div>


          <div className="hero-visual">

            <div className="hero-card">

              <div className="pet-circle">
                🐶
              </div>

              <div className="hero-card-content">

                <span className="small-label">
                  AI PET HEALTH
                </span>

                <h3>
                  Early Screening
                </h3>

                <p>
                  Detect potential concerns before they become serious.
                </p>

                <div className="health-status">
                  <span className="status-dot"></span>
                  AI System Ready
                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* AI SCREENING */}
      <section
        id="screening"
        className="screening-section"
      >

        <div className="section-heading">

          <span className="section-tag">
            AI TECHNOLOGY
          </span>

          <h2>
            Veterinary AI Screening
          </h2>

          <p>
            Use our AI-powered tools for an initial screening
            of your pet's skin condition or symptom urgency.
          </p>

        </div>


        <div className="screening-cards">

          {/* SKIN CARD */}
          <div className="ai-card">

            <div className="ai-card-icon">
              🔬
            </div>

            <span className="card-label">
              IMAGE ANALYSIS
            </span>

            <h3>
              Dog Skin Screening
            </h3>

            <p>
              Upload a clear image of your dog's skin to receive
              an AI-based screening result.
            </p>

            <div className="card-features">
              <span>✓ Image-based analysis</span>
              <span>✓ 4 skin categories</span>
              <span>✓ Confidence score</span>
            </div>

            <button
              className="card-button"
              onClick={() =>
                document
                  .getElementById("skin-tool")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Open Skin Screening →
            </button>

          </div>


          {/* URGENCY CARD */}
          <div className="ai-card">

            <div className="ai-card-icon">
              🚨
            </div>

            <span className="card-label">
              SYMPTOM SCREENING
            </span>

            <h3>
              Pet Urgency Screening
            </h3>

            <p>
              Enter your pet's symptoms and health information
              to estimate the urgency level.
            </p>

            <div className="card-features">
              <span>✓ Symptom-based screening</span>
              <span>✓ Emergency sign detection</span>
              <span>✓ Recommended next step</span>
            </div>

            <button
              className="card-button"
              onClick={openUrgency}
            >
              Check Pet Urgency →
            </button>

          </div>

        </div>

      </section>


      {/* DOG SKIN TOOL */}
      <section
        id="skin-tool"
        className="tool-section"
      >

        <div className="section-heading">

          <span className="section-tag">
            DOG SKIN AI
          </span>

          <h2>
            Analyze Your Dog's Skin
          </h2>

          <p>
            Upload a clear image of the affected skin area
            for AI-based screening.
          </p>

        </div>


        <div className="tool-card">

          <div className="upload-area">

            {!preview ? (

              <>
                <div className="upload-icon">
                  📷
                </div>

                <h3>
                  Upload Dog Skin Image
                </h3>

                <p>
                  JPG, JPEG or PNG image
                </p>

                <label className="upload-button">
                  Choose Image

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />
                </label>
              </>

            ) : (

              <div className="preview-container">

                <img
                  src={preview}
                  alt="Selected dog skin"
                  className="skin-preview"
                />

                <p>
                  {selectedImage?.name}
                </p>

              </div>

            )}

          </div>


          {/* BUTTONS */}
          {preview && (

            <div className="tool-actions">

              <button
                className="primary-button"
                onClick={analyzeSkin}
                disabled={skinLoading}
              >
                {skinLoading
                  ? "Analyzing..."
                  : "Analyze Skin with AI"}
              </button>

              <button
                className="secondary-button"
                onClick={resetSkin}
                disabled={skinLoading}
              >
                Reset
              </button>

            </div>

          )}


          {/* RESULT */}
          {skinResult && (

            <div className="result-card">

              <div className="result-header">

                <div className="result-icon">
                  ✓
                </div>

                <div>
                  <span className="result-label">
                    AI SCREENING RESULT
                  </span>

                  <h3>
                    {skinResult.prediction}
                  </h3>
                </div>

              </div>


              <div className="confidence-section">

                <div className="confidence-top">

                  <span>
                    AI Confidence
                  </span>

                  <strong>
                    {skinResult.confidence}%
                  </strong>

                </div>

                <div className="confidence-bar">

                  <div
                    className="confidence-fill"
                    style={{
                      width: `${skinResult.confidence}%`,
                    }}
                  ></div>

                </div>

              </div>


              <p className="result-message">
                {skinResult.message}
              </p>


              <div className="medical-disclaimer">
                ⚠️ This is an AI-based screening result and
                not a veterinary diagnosis. Please consult a
                qualified veterinarian for medical advice.
              </div>

            </div>

          )}

        </div>

      </section>


      {/* URGENCY TOOL */}
      <section
        id="urgency-tool"
        className="urgency-section"
      >

        {!showUrgency ? (

          <div className="urgency-intro">

            <span className="section-tag">
              PET TRIAGE
            </span>

            <h2>
              Is Your Pet's Condition Urgent?
            </h2>

            <p>
              Answer a few questions about your pet's symptoms
              and get an AI-based urgency screening.
            </p>

            <button
              className="primary-button"
              onClick={() => setShowUrgency(true)}
            >
              Start Urgency Screening →
            </button>

          </div>

        ) : (

          <UrgencyScreen />

        )}

      </section>


      {/* FEATURES */}
      <section
        id="features"
        className="features-section"
      >

        <div className="section-heading">

          <span className="section-tag">
            WHY VETVISION
          </span>

          <h2>
            Built for Better Pet Care
          </h2>

          <p>
            A digital platform connecting pet owners,
            AI technology and veterinary professionals.
          </p>

        </div>


        <div className="feature-grid">

          <div className="feature-card">

            <div className="feature-icon">
              🤖
            </div>

            <h3>
              AI Screening
            </h3>

            <p>
              AI-powered preliminary screening for
              pet health concerns.
            </p>

          </div>


          <div className="feature-card">

            <div className="feature-icon">
              🏥
            </div>

            <h3>
              Vet Connect
            </h3>

            <p>
              Connect pet owners with veterinary professionals.
            </p>

          </div>


          <div className="feature-card">

            <div className="feature-icon">
              📋
            </div>

            <h3>
              Health Records
            </h3>

            <p>
              Maintain vaccination and medical records digitally.
            </p>

          </div>


          <div className="feature-card">

            <div className="feature-icon">
              📍
            </div>

            <h3>
              Nearby Clinics
            </h3>

            <p>
              Find veterinary clinics and hospitals near you.
            </p>

          </div>

        </div>

      </section>


      {/* ABOUT */}
      <section
        id="about"
        className="about-section"
      >

        <div className="about-content">

          <span className="section-tag">
            ABOUT VETVISION
          </span>

          <h2>
            Technology That Cares for Every Paw
          </h2>

          <p>
            VetVision is an AI-powered veterinary healthcare
            platform designed to make pet healthcare more
            accessible, organized and technology-driven.
          </p>

          <p>
            From preliminary AI screening to veterinary
            consultation, VetVision brings important pet-care
            services together in one platform.
          </p>

        </div>


        <div className="about-highlight">

          <div className="highlight-icon">
            🐾
          </div>

          <h3>
            Early Awareness
          </h3>

          <p>
            Helping pet owners recognize potential health
            concerns and take appropriate next steps.
          </p>

        </div>

      </section>


      {/* DISCLAIMER */}
      <section className="disclaimer-section">

        <div className="disclaimer-box">

          <span className="disclaimer-icon">
            ⚠️
          </span>

          <div>

            <h3>
              Important Medical Disclaimer
            </h3>

            <p>
              VetVision AI provides preliminary screening and
              educational information only. AI results are not
              a veterinary diagnosis and should not replace
              professional veterinary examination or treatment.
              In emergencies, contact a qualified veterinarian
              or emergency veterinary service immediately.
            </p>

          </div>

        </div>

      </section>


      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-container">

          <div className="footer-brand">

            <div className="logo">

              <div className="logo-icon">
                🐾
              </div>

              <div>
                <h2>
                  VetVision
                </h2>

                <span>
                  AI Veterinary Care
                </span>
              </div>

            </div>

            <p>
              Smarter technology for healthier pets.
            </p>

          </div>


          <div className="footer-links">

            <a href="#home">
              Home
            </a>

            <a href="#screening">
              AI Screening
            </a>

            <a href="#features">
              Features
            </a>

            <a href="#about">
              About
            </a>

          </div>

        </div>


        <div className="footer-bottom">

          <p>
            © 2026 VetVision AI. Built for smarter veterinary care.
          </p>

        </div>

      </footer>

    </div>
  );
}

export default App;