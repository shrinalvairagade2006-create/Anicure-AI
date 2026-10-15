import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
  MessageCircle,
  PawPrint,
  Phone,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import "./UrgencyCheck.css";

const API = "http://127.0.0.1:8000";

type UrgencyForm = {
  pet_type: string;
  pet_age_years: number;
  pet_age_group: string;
  pet_sex: string;
  neutered_status: string;
  breed_size: string;
  vaccination_status: string;
  environment: string;
  medical_background: string;
  recent_change: string;
  main_symptom: string;
  secondary_symptoms: string;
  symptom_duration: string;
  appetite_status: string;
  water_intake: string;
  energy_level: string;
  pain_signs: string;
  emergency_signs: string;
  previous_occurrence: string;
};

type UrgencyResult = {
  urgency_level: string;
  confidence: number | null;
  recommendation: string;
};

const initialForm: UrgencyForm = {
  pet_type: "Dog",
  pet_age_years: 3,
  pet_age_group: "Adult",
  pet_sex: "Female",
  neutered_status: "Unknown",
  breed_size: "Medium",
  vaccination_status: "Complete",
  environment: "Indoor",
  medical_background: "None",
  recent_change: "No change",
  main_symptom: "",
  secondary_symptoms: "None",
  symptom_duration: "1 day",
  appetite_status: "Normal",
  water_intake: "Normal",
  energy_level: "Normal",
  pain_signs: "None",
  emergency_signs: "None",
  previous_occurrence: "No",
};

function ConsultationContact() {
  return (
    <section className="consult-card">
      <div className="consult-icon">
        <Stethoscope size={25} />
      </div>

      <div className="consult-content">
        <span className="consult-label">
          CONSULTATION CONTACT
        </span>

        <h3>Shrinal Vairagade</h3>

        <p>
          Need assistance with your pet's healthcare?
          Contact the consultation contact below.
        </p>

        <div className="consult-phone">
          <Phone size={17} />
          <strong>9373125609</strong>
        </div>

        <div className="consult-actions">
          <a
            href="tel:+919373125609"
            className="consult-btn call-btn"
          >
            <Phone size={17} />
            Call Now
          </a>

          <a
            href="https://wa.me/919373125609"
            target="_blank"
            rel="noreferrer"
            className="consult-btn whatsapp-btn"
          >
            <MessageCircle size={17} />
            WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

export { ConsultationContact };

export default function UrgencyCheck() {
  const [form, setForm] = useState<UrgencyForm>(initialForm);
  const [result, setResult] = useState<UrgencyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateField<K extends keyof UrgencyForm>(
    field: K,
    value: UrgencyForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API}/urgency`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to complete the health assessment."
        );
      }

      setResult({
        urgency_level: String(
          data.urgency_level ??
            data.prediction ??
            data.level ??
            "Assessment completed"
        ),
        confidence:
          typeof data.confidence === "number"
            ? data.confidence
            : null,
        recommendation: String(
          data.recommendation ??
            data.message ??
            "Consult a veterinarian for further evaluation."
        ),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the VetVision backend."
      );
    } finally {
      setLoading(false);
    }
  }

  const level = result?.urgency_level.toLowerCase() ?? "";

  const isSerious =
    level.includes("high") ||
    level.includes("urgent") ||
    level.includes("emergency") ||
    level.includes("critical");

  const isLow =
    level.includes("low") ||
    level.includes("mild");

  return (
    <div className="urgency-page">
      <div className="urgency-hero">
        <div className="urgency-hero-content">
          <span className="urgency-eyebrow">
            <Activity size={15} />
            AI-POWERED PET HEALTH
          </span>

          <h1>Pet Health Assessment</h1>

          <p>
            Tell us about your pet's symptoms and health.
            Our trained model will estimate the urgency
            level and provide a recommendation.
          </p>

          <div className="urgency-trust">
            <ShieldCheck size={17} />
            AI-assisted preliminary screening
          </div>
        </div>

        <div className="urgency-hero-icon">
          <PawPrint size={76} strokeWidth={1.4} />
        </div>
      </div>

      <div className="urgency-info-grid">
        <div className="urgency-info-card">
          <div className="info-icon green">
            <PawPrint size={21} />
          </div>

          <div>
            <strong>Pet Details</strong>
            <span>Age, breed and background</span>
          </div>
        </div>

        <div className="urgency-info-card">
          <div className="info-icon blue">
            <Activity size={21} />
          </div>

          <div>
            <strong>Symptom Analysis</strong>
            <span>Health and behaviour inputs</span>
          </div>
        </div>

        <div className="urgency-info-card">
          <div className="info-icon orange">
            <Stethoscope size={21} />
          </div>

          <div>
            <strong>Care Guidance</strong>
            <span>Model-based urgency result</span>
          </div>
        </div>
      </div>

      <form
        className="urgency-form"
        onSubmit={handleSubmit}
      >
        <div className="urgency-form-heading">
          <div>
            <span className="urgency-section-label">
              HEALTH QUESTIONNAIRE
            </span>

            <h2>Tell us about your pet</h2>

            <p>
              Complete the fields below for an assessment.
            </p>
          </div>

          <span className="required-note">
            * Required
          </span>
        </div>

        <section className="form-section">
          <h3>
            <span className="form-step">01</span>
            Pet Information
          </h3>

          <div className="urgency-fields">
            <label>
              Pet Type *
              <select
                value={form.pet_type}
                onChange={(e) =>
                  updateField("pet_type", e.target.value)
                }
                required
              >
                {[
                  "Dog",
                  "Cat",
                  "Bird",
                  "Rabbit",
                  "Cow",
                  "Goat",
                  "Horse",
                  "Other",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Age in Years *
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={form.pet_age_years}
                onChange={(e) =>
                  updateField(
                    "pet_age_years",
                    Number(e.target.value)
                  )
                }
                required
              />
            </label>

            <label>
              Age Group *
              <select
                value={form.pet_age_group}
                onChange={(e) =>
                  updateField("pet_age_group", e.target.value)
                }
                required
              >
                {["Baby", "Young", "Adult", "Senior"].map(
                  (value) => (
                    <option key={value}>{value}</option>
                  )
                )}
              </select>
            </label>

            <label>
              Sex *
              <select
                value={form.pet_sex}
                onChange={(e) =>
                  updateField("pet_sex", e.target.value)
                }
                required
              >
                {["Male", "Female", "Unknown"].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Neutered Status *
              <select
                value={form.neutered_status}
                onChange={(e) =>
                  updateField("neutered_status", e.target.value)
                }
                required
              >
                {["Yes", "No", "Unknown"].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Breed Size *
              <select
                value={form.breed_size}
                onChange={(e) =>
                  updateField("breed_size", e.target.value)
                }
                required
              >
                {["Small", "Medium", "Large", "Unknown"].map(
                  (value) => (
                    <option key={value}>{value}</option>
                  )
                )}
              </select>
            </label>
          </div>
        </section>

        <section className="form-section">
          <h3>
            <span className="form-step">02</span>
            Health Background
          </h3>

          <div className="urgency-fields">
            <label>
              Vaccination Status *
              <select
                value={form.vaccination_status}
                onChange={(e) =>
                  updateField(
                    "vaccination_status",
                    e.target.value
                  )
                }
                required
              >
                {[
                  "Complete",
                  "Incomplete",
                  "Not vaccinated",
                  "Unknown",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Living Environment *
              <select
                value={form.environment}
                onChange={(e) =>
                  updateField("environment", e.target.value)
                }
                required
              >
                {[
                  "Indoor",
                  "Outdoor",
                  "Both",
                  "Unknown",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Medical Background *
              <input
                value={form.medical_background}
                onChange={(e) =>
                  updateField(
                    "medical_background",
                    e.target.value
                  )
                }
                placeholder="e.g. None, allergies, previous illness"
                required
              />
            </label>

            <label>
              Recent Changes *
              <input
                value={form.recent_change}
                onChange={(e) =>
                  updateField("recent_change", e.target.value)
                }
                placeholder="e.g. Diet change, travel, no change"
                required
              />
            </label>
          </div>
        </section>

        <section className="form-section">
          <h3>
            <span className="form-step">03</span>
            Symptoms
          </h3>

          <div className="urgency-fields">
            <label className="field-full">
              Main Symptom *
              <input
                value={form.main_symptom}
                onChange={(e) =>
                  updateField("main_symptom", e.target.value)
                }
                placeholder="e.g. Vomiting, coughing, itching"
                required
              />
            </label>

            <label className="field-full">
              Other Symptoms *
              <textarea
                value={form.secondary_symptoms}
                onChange={(e) =>
                  updateField(
                    "secondary_symptoms",
                    e.target.value
                  )
                }
                placeholder="Describe other symptoms, or enter None"
                rows={3}
                required
              />
            </label>

            <label>
              Symptom Duration *
              <select
                value={form.symptom_duration}
                onChange={(e) =>
                  updateField(
                    "symptom_duration",
                    e.target.value
                  )
                }
                required
              >
                {[
                  "Less than 1 hour",
                  "1-6 hours",
                  "Less than 1 day",
                  "1 day",
                  "2-3 days",
                  "More than 3 days",
                  "Unknown",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Previous Occurrence *
              <select
                value={form.previous_occurrence}
                onChange={(e) =>
                  updateField(
                    "previous_occurrence",
                    e.target.value
                  )
                }
                required
              >
                {["No", "Yes", "Unknown"].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="form-section">
          <h3>
            <span className="form-step">04</span>
            Current Health Status
          </h3>

          <div className="urgency-fields">
            <label>
              Appetite *
              <select
                value={form.appetite_status}
                onChange={(e) =>
                  updateField("appetite_status", e.target.value)
                }
                required
              >
                {[
                  "Normal",
                  "Reduced",
                  "No appetite",
                  "Increased",
                  "Unknown",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Water Intake *
              <select
                value={form.water_intake}
                onChange={(e) =>
                  updateField("water_intake", e.target.value)
                }
                required
              >
                {[
                  "Normal",
                  "Reduced",
                  "Increased",
                  "Not drinking",
                  "Unknown",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Energy Level *
              <select
                value={form.energy_level}
                onChange={(e) =>
                  updateField("energy_level", e.target.value)
                }
                required
              >
                {[
                  "Normal",
                  "Low",
                  "Very low",
                  "Restless",
                  "Unknown",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Signs of Pain *
              <select
                value={form.pain_signs}
                onChange={(e) =>
                  updateField("pain_signs", e.target.value)
                }
                required
              >
                {[
                  "None",
                  "Mild",
                  "Severe",
                  "Whining",
                  "Limping",
                  "Unknown",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label className="field-full">
              Emergency Signs *
              <textarea
                value={form.emergency_signs}
                onChange={(e) =>
                  updateField(
                    "emergency_signs",
                    e.target.value
                  )
                }
                placeholder="e.g. None, difficulty breathing, collapse, severe bleeding"
                rows={3}
                required
              />
            </label>
          </div>
        </section>

        <div className="urgency-form-footer">
          <p>
            <ShieldCheck size={17} />
            Your answers will be sent to the VetVision
            urgency assessment API.
          </p>

          <button
            className="urgency-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="spin-icon" size={19} />
                Assessing Health...
              </>
            ) : (
              <>
                <Activity size={19} />
                Check Urgency
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="urgency-error" role="alert">
          <AlertTriangle size={21} />
          <div>
            <strong>Assessment Failed</strong>
            <p>{error}</p>
            <span>
              Check that your backend is running and try again.
            </span>
          </div>
        </div>
      )}

      {result && (
        <section
          className={`urgency-result ${
            isSerious
              ? "result-serious"
              : isLow
                ? "result-low"
                : "result-normal"
          }`}
          aria-live="polite"
        >
          <div className="result-heading">
            <div className="result-status-icon">
              {isSerious ? (
                <AlertTriangle size={27} />
              ) : (
                <CheckCircle2 size={27} />
              )}
            </div>

            <div>
              <span className="urgency-section-label">
                AI ASSESSMENT RESULT
              </span>

              <h2>{result.urgency_level}</h2>

              <p>
                Urgency level predicted by your trained model
              </p>
            </div>
          </div>

          {result.confidence !== null && (
            <div className="confidence-row">
              <span>Model confidence</span>
              <strong>{result.confidence}%</strong>
            </div>
          )}

          <div className="recommendation-box">
            <strong>Recommended Next Step</strong>
            <p>{result.recommendation}</p>
          </div>

          {isSerious && (
            <div className="emergency-notice">
              <AlertTriangle size={22} />
              <div>
                <strong>
                  Please seek veterinary care promptly.
                </strong>
                <p>
                  If your pet has difficulty breathing,
                  collapses, has severe bleeding, or is
                  unresponsive, seek emergency veterinary
                  care immediately. Do not wait for an
                  AI assessment.
                </p>
              </div>
            </div>
          )}

          <p className="result-disclaimer">
            This is an AI-assisted screening result, not a
            veterinary diagnosis. If symptoms are severe or
            worsening, contact a qualified veterinarian.
          </p>
        </section>
      )}

      <ConsultationContact />
    </div>
  );
}