import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import VetFinderComponent from "./VetFinder";
import UrgencyScreen from "./UrgencyScreen";
import "./App.css";

type PredictionResult = {
  prediction: string;
  confidence: number;
  message: string;
};

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setSelectedFile(file);
    setPrediction(null);
    setPreview(URL.createObjectURL(file));
  };

  const handlePrediction = async (event: FormEvent) => {
    event.preventDefault();

    if (!selectedFile) {
      alert("Please select a dog skin image first.");
      return;
    }

    setLoading(true);
    setPrediction(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Prediction request failed");
      }

      const data = await response.json();

      setPrediction(data);
    } catch (error) {
      console.error(error);
      alert(
        "Unable to connect to VetVision AI backend. Make sure FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <div className="app">

      {/* ================= NAVBAR ================= */}

      <nav className="navbar">
        <div className="nav-logo">
          <span className="logo-paw">🐾</span>
          <span>VetVision</span>
        </div>

        <div className="nav-links">
          <button onClick={() => scrollToSection("home")}>
            Home
          </button>

          <button onClick={() => scrollToSection("ai-tools")}>
            AI Tools
          </button>

          <button onClick={() => scrollToSection("vet-finder")}>
            Vet Finder
          </button>

          <button onClick={() => scrollToSection("features")}>
            Features
          </button>

          <button onClick={() => scrollToSection("about")}>
            About
          </button>
        </div>

        <button
          className="nav-button"
          onClick={() => scrollToSection("ai-tools")}
        >
          Get Started
        </button>
      </nav>


      {/* ================= HERO ================= */}

      <section id="home" className="hero-section">

        <div className="hero-content">

          <span className="hero-tag">
            🐾 AI-POWERED VETERINARY HEALTHCARE
          </span>

          <h1>
            Smarter Care for
            <span> Happier Pets.</span>
          </h1>

          <p>
            VetVision combines artificial intelligence with veterinary
            healthcare tools to help pet owners screen symptoms,
            analyze skin conditions, and find veterinary care.
          </p>

          <div className="hero-buttons">

            <button
              className="primary-button"
              onClick={() => scrollToSection("ai-tools")}
            >
              Explore AI Tools →
            </button>

            <button
              className="secondary-button"
              onClick={() => scrollToSection("vet-finder")}
            >
              Find a Veterinarian
            </button>

          </div>

          <div className="hero-note">
            ✓ AI Skin Screening &nbsp; ✓ Urgency Screening &nbsp; ✓ Vet Finder
          </div>

        </div>

        <div className="hero-visual">

          <div className="hero-circle">
            🐶
          </div>

          <div className="floating-card card-one">
            <span>🔬</span>

            <div>
              <strong>AI Skin Analysis</strong>
              <small>Image-based screening</small>
            </div>
          </div>

          <div className="floating-card card-two">
            <span>🚨</span>

            <div>
              <strong>Urgency Screening</strong>
              <small>Symptom-based assessment</small>
            </div>
          </div>

        </div>

      </section>


      {/* ================= AI TOOLS ================= */}

      <section id="ai-tools" className="section">

        <div className="section-heading">

          <span className="section-tag">
            AI TECHNOLOGY
          </span>

          <h2>
            Intelligent Tools for Pet Health
          </h2>

          <p>
            VetVision provides AI-assisted screening tools for
            preliminary pet health assessment.
          </p>

        </div>


        <div className="ai-grid">

          {/* ================= PHOTO ANALYSIS ================= */}

          <div className="ai-card">

            <div className="ai-icon">
              🔬
            </div>

            <span className="card-label">
              AI IMAGE ANALYSIS
            </span>

            <h3>
              Dog Skin Screening
            </h3>

            <p>
              Upload a photo of your dog's skin condition. Our trained
              EfficientNetB0 model will analyze the image and provide
              a preliminary screening result.
            </p>


            <form onSubmit={handlePrediction}>

              <label className="upload-box">

                {preview ? (
                  <img
                    src={preview}
                    alt="Selected dog skin"
                    className="preview-image"
                  />
                ) : (
                  <>
                    <span className="upload-icon">
                      📷
                    </span>

                    <strong>
                      Upload Dog Skin Image
                    </strong>

                    <small>
                      JPG, JPEG or PNG
                    </small>
                  </>
                )}

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={handleFileChange}
                  hidden
                />

              </label>


              {selectedFile && (
                <p className="selected-file">
                  Selected: {selectedFile.name}
                </p>
              )}


              <button
                type="submit"
                className="card-button"
                disabled={loading}
              >
                {loading
                  ? "Analyzing Image..."
                  : "Analyze Skin Image →"}
              </button>

            </form>


            {/* ================= PREDICTION RESULT ================= */}

            {prediction && (
              <div className="prediction-result">

                <div className="result-header">
                  <span>🤖</span>

                  <div>
                    <strong>
                      AI Screening Result
                    </strong>

                    <small>
                      Preliminary analysis
                    </small>
                  </div>
                </div>


                <div className="prediction-main">

                  <span className="prediction-label">
                    Detected Category
                  </span>

                  <h3>
                    {prediction.prediction}
                  </h3>

                  <div className="confidence-row">
                    <span>
                      Confidence
                    </span>

                    <strong>
                      {Number(prediction.confidence).toFixed(2)}%
                    </strong>
                  </div>

                </div>


                <div className="result-message">
                  {prediction.message}
                </div>

              </div>
            )}


            <small className="model-note">
              Powered by EfficientNetB0 • 224 × 224 image model
            </small>

          </div>


          {/* ================= URGENCY ================= */}

          <div className="ai-card urgency-card">

            <div className="ai-icon">
              🚨
            </div>

            <span className="card-label">
              AI SYMPTOM SCREENING
            </span>

            <h3>
              Pet Urgency Screening
            </h3>

            <p>
              Enter your pet's symptoms, age, condition and emergency
              signs to receive an AI-based urgency screening result.
            </p>


            <div className="urgency-preview">

              <div>
                <span>🐕</span>
                <strong>Pet Details</strong>
              </div>

              <div>
                <span>🩺</span>
                <strong>Symptoms</strong>
              </div>

              <div>
                <span>🤖</span>
                <strong>AI Result</strong>
              </div>

            </div>


            <button
              className="card-button"
              onClick={() => scrollToSection("urgency-screening")}
            >
              Start Urgency Screening →
            </button>

          </div>

        </div>

      </section>


      {/* ================= ACTUAL URGENCY SCREEN ================= */}

      <section
        id="urgency-screening"
        className="section urgency-section"
      >

        <div className="section-heading">

          <span className="section-tag">
            URGENCY SCREENING
          </span>

          <h2>
            Check Your Pet's Symptoms
          </h2>

          <p>
            Provide your pet's information and symptoms for
            AI-assisted urgency screening.
          </p>

        </div>

        <UrgencyScreen />

      </section>


      {/* ================= VET FINDER ================= */}

      <VetFinderComponent />


      {/* ================= FEATURES ================= */}

      <section id="features" className="section features-section">

        <div className="section-heading">

          <span className="section-tag">
            VETVISION PLATFORM
          </span>

          <h2>
            More Than Just AI
          </h2>

          <p>
            VetVision brings important veterinary healthcare services
            together in one platform.
          </p>

        </div>


        <div className="features-grid">

          <div className="feature-card">
            <div>🤖</div>
            <h3>AI Health Screening</h3>
            <p>
              AI-assisted image and symptom screening for preliminary
              pet health insights.
            </p>
          </div>


          <div className="feature-card">
            <div>📍</div>
            <h3>Vet Finder</h3>
            <p>
              Find veterinary clinics and hospitals through an
              interactive map.
            </p>
          </div>


          <div className="feature-card">
            <div>📅</div>
            <h3>Appointments</h3>
            <p>
              Connect pet owners with veterinary consultation services.
            </p>
          </div>


          <div className="feature-card">
            <div>💉</div>
            <h3>Vaccination Records</h3>
            <p>
              Organize vaccination information and important pet
              healthcare records.
            </p>
          </div>


          <div className="feature-card">
            <div>🔔</div>
            <h3>Health Reminders</h3>
            <p>
              Keep track of vaccinations, follow-ups and important
              healthcare activities.
            </p>
          </div>


          <div className="feature-card">
            <div>🩺</div>
            <h3>Veterinarian Portal</h3>
            <p>
              Support veterinary professionals with appointments,
              records and consultation management.
            </p>
          </div>

        </div>

      </section>


      {/* ================= ABOUT ================= */}

      <section id="about" className="about-section">

        <div className="about-content">

          <span className="section-tag">
            ABOUT VETVISION
          </span>

          <h2>
            Technology Supporting Better Veterinary Care
          </h2>

          <p>
            VetVision is an AI-powered veterinary healthcare platform
            concept designed to connect pet owners, artificial
            intelligence and veterinary services.
          </p>

          <p>
            The platform combines AI-based skin screening, symptom
            urgency assessment, veterinary discovery and digital
            pet healthcare management.
          </p>

        </div>


        <div className="about-stat">

          <span>
            🐾
          </span>

          <strong>
            Pet First
          </strong>

          <small>
            Technology designed around responsible pet care
          </small>

        </div>

      </section>


      {/* ================= DISCLAIMER ================= */}

      <section className="disclaimer">

        <div className="disclaimer-icon">
          ⚠️
        </div>

        <div>

          <strong>
            Important Health Disclaimer
          </strong>

          <p>
            VetVision provides AI-assisted screening for educational,
            research and demonstration purposes. AI results are not a
            veterinary diagnosis and should not replace professional
            veterinary care. Always consult a qualified veterinarian
            for diagnosis, treatment and medical advice.
          </p>

        </div>

      </section>


      {/* ================= FOOTER ================= */}

      <footer className="footer">

        <div className="footer-brand">

          <div className="nav-logo">

            <span className="logo-paw">
              🐾
            </span>

            <span>
              VetVision
            </span>

          </div>

          <p>
            AI-powered veterinary healthcare platform.
          </p>

        </div>


        <div className="footer-links">

          <button onClick={() => scrollToSection("home")}>
            Home
          </button>

          <button onClick={() => scrollToSection("ai-tools")}>
            AI Tools
          </button>

          <button onClick={() => scrollToSection("urgency-screening")}>
            Urgency
          </button>

          <button onClick={() => scrollToSection("vet-finder")}>
            Vet Finder
          </button>

          <button onClick={() => scrollToSection("features")}>
            Features
          </button>

        </div>


        <div className="footer-bottom">
          © 2026 VetVision AI • Veterinary Healthcare Technology
        </div>

      </footer>

    </div>
  );
}

export default App;