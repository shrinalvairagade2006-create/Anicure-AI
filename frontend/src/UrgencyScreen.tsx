import { useState } from "react";
import "./UrgencyScreen.css";

type FormDataType = {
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

function UrgencyScreen() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const [formData, setFormData] = useState<FormDataType>({
    pet_type: "Dog",
    pet_age_years: 3,
    pet_age_group: "Adult",
    pet_sex: "Male",
    neutered_status: "Neutered",
    breed_size: "Medium",
    vaccination_status: "Fully vaccinated",
    environment: "Indoor",
    medical_background: "None reported",
    recent_change: "None reported",
    main_symptom: "Vomiting",
    secondary_symptoms: "None reported",
    symptom_duration: "1 day",
    appetite_status: "Reduced",
    water_intake: "Normal",
    energy_level: "Low",
    pain_signs: "None reported",
    emergency_signs: "None reported",
    previous_occurrence: "No",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "pet_age_years"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(
        "http://localhost:8000/urgency",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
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

      setResult(data);

    } catch (error) {

      console.error(
        "Urgency API Error:",
        error
      );

      alert(
        "Unable to connect to VetVision AI backend. Please make sure the backend is running."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className="urgency-section"
      id="urgency"
    >
      <div className="urgency-container">

        <div className="urgency-heading">

          <div className="section-badge">
            <span>✦</span>
            SYMPTOM AI SCREENING
          </div>

          <h2>
            How urgent is your
            <span> pet's condition?</span>
          </h2>

          <p>
            Tell us about your pet's symptoms.
            VetVision AI will assess the information
            and provide an urgency level to help
            guide your next step.
          </p>

        </div>

        <div className="urgency-card">

          <div className="form-top">

            <div className="form-icon">
              🐾
            </div>

            <div>
              <h3>
                Pet Health Assessment
              </h3>

              <p>
                Complete the details below for
                an AI-based urgency screening.
              </p>
            </div>

          </div>

          <form onSubmit={handleSubmit}>

            <div className="form-section">

              <div className="form-section-title">
                <span>01</span>
                Pet Information
              </div>

              <div className="form-grid">

                <div className="field">
                  <label>Pet Type</label>

                  <select
                    name="pet_type"
                    value={formData.pet_type}
                    onChange={handleChange}
                  >
                    <option>Dog</option>
                    <option>Cat</option>
                  </select>
                </div>

                <div className="field">
                  <label>Pet Age</label>

                  <div className="input-with-unit">

                    <input
                      type="number"
                      min="0"
                      name="pet_age_years"
                      value={formData.pet_age_years}
                      onChange={handleChange}
                    />

                    <span>years</span>

                  </div>
                </div>

                <div className="field">
                  <label>Age Group</label>

                  <select
                    name="pet_age_group"
                    value={formData.pet_age_group}
                    onChange={handleChange}
                  >
                    <option>
                      Puppy/Kitten
                    </option>
                    <option>Young</option>
                    <option>Adult</option>
                    <option>Senior</option>
                  </select>
                </div>

                <div className="field">
                  <label>Pet Sex</label>

                  <select
                    name="pet_sex"
                    value={formData.pet_sex}
                    onChange={handleChange}
                  >
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>

                <div className="field">
                  <label>Breed Size</label>

                  <select
                    name="breed_size"
                    value={formData.breed_size}
                    onChange={handleChange}
                  >
                    <option>Small</option>
                    <option>Medium</option>
                    <option>Large</option>
                  </select>
                </div>

                <div className="field">
                  <label>
                    Vaccination Status
                  </label>

                  <select
                    name="vaccination_status"
                    value={
                      formData.vaccination_status
                    }
                    onChange={handleChange}
                  >
                    <option>
                      Fully vaccinated
                    </option>
                    <option>
                      Partially vaccinated
                    </option>
                    <option>
                      Not vaccinated
                    </option>
                    <option>Unknown</option>
                  </select>
                </div>

              </div>
            </div>

            <div className="form-divider" />

            <div className="form-section">

              <div className="form-section-title">
                <span>02</span>
                Symptoms & Changes
              </div>

              <div className="form-grid">

                <div className="field field-full">
                  <label>Main Symptom</label>

                  <input
                    type="text"
                    name="main_symptom"
                    value={formData.main_symptom}
                    onChange={handleChange}
                    placeholder="e.g. Vomiting, itching, coughing..."
                  />
                </div>

                <div className="field">
                  <label>
                    Secondary Symptoms
                  </label>

                  <input
                    type="text"
                    name="secondary_symptoms"
                    value={
                      formData.secondary_symptoms
                    }
                    onChange={handleChange}
                    placeholder="e.g. Loss of appetite"
                  />
                </div>

                <div className="field">
                  <label>
                    Symptom Duration
                  </label>

                  <input
                    type="text"
                    name="symptom_duration"
                    value={
                      formData.symptom_duration
                    }
                    onChange={handleChange}
                    placeholder="e.g. 2 days"
                  />
                </div>

                <div className="field">
                  <label>Appetite</label>

                  <select
                    name="appetite_status"
                    value={
                      formData.appetite_status
                    }
                    onChange={handleChange}
                  >
                    <option>Normal</option>
                    <option>Reduced</option>
                    <option>Increased</option>
                    <option>Not eating</option>
                  </select>
                </div>

                <div className="field">
                  <label>Water Intake</label>

                  <select
                    name="water_intake"
                    value={formData.water_intake}
                    onChange={handleChange}
                  >
                    <option>Normal</option>
                    <option>Increased</option>
                    <option>Reduced</option>
                  </select>
                </div>

                <div className="field">
                  <label>Energy Level</label>

                  <select
                    name="energy_level"
                    value={formData.energy_level}
                    onChange={handleChange}
                  >
                    <option>Normal</option>
                    <option>Low</option>
                    <option>Very low</option>
                  </select>
                </div>

                <div className="field">
                  <label>Pain Signs</label>

                  <select
                    name="pain_signs"
                    value={formData.pain_signs}
                    onChange={handleChange}
                  >
                    <option>None reported</option>
                    <option>Mild pain</option>
                    <option>Severe pain</option>
                  </select>
                </div>

                <div className="field">
                  <label>Previous Occurrence</label>

                  <select
                    name="previous_occurrence"
                    value={
                      formData.previous_occurrence
                    }
                    onChange={handleChange}
                  >
                    <option>No</option>
                    <option>Yes</option>
                  </select>
                </div>

              </div>
            </div>

            <div className="form-divider" />

            <div className="form-section">

              <div className="form-section-title">
                <span>03</span>
                Additional Information
              </div>

              <div className="form-grid">

                <div className="field">
                  <label>Environment</label>

                  <select
                    name="environment"
                    value={formData.environment}
                    onChange={handleChange}
                  >
                    <option>Indoor</option>
                    <option>Outdoor</option>
                    <option>Both</option>
                  </select>
                </div>

                <div className="field">
                  <label>
                    Neutered Status
                  </label>

                  <select
                    name="neutered_status"
                    value={
                      formData.neutered_status
                    }
                    onChange={handleChange}
                  >
                    <option>Neutered</option>
                    <option>Not neutered</option>
                    <option>Unknown</option>
                  </select>
                </div>

                <div className="field">
                  <label>
                    Medical Background
                  </label>

                  <input
                    type="text"
                    name="medical_background"
                    value={
                      formData.medical_background
                    }
                    onChange={handleChange}
                    placeholder="e.g. None reported"
                  />
                </div>

                <div className="field">
                  <label>Recent Change</label>

                  <input
                    type="text"
                    name="recent_change"
                    value={formData.recent_change}
                    onChange={handleChange}
                    placeholder="e.g. New food"
                  />
                </div>

              </div>

            </div>

            <div className="emergency-box">

              <div className="emergency-title">

                <div className="warning-icon">
                  !
                </div>

                <div>
                  <h4>
                    Emergency Warning Signs
                  </h4>

                  <p>
                    Select a serious sign if your
                    pet is currently experiencing one.
                  </p>
                </div>

              </div>

              <div className="field">

                <label>
                  Emergency Signs
                </label>

                <select
                  name="emergency_signs"
                  value={
                    formData.emergency_signs
                  }
                  onChange={handleChange}
                >
                  <option>
                    None reported
                  </option>
                  <option>
                    Difficulty breathing
                  </option>
                  <option>
                    Severe bleeding
                  </option>
                  <option>
                    Loss of consciousness
                  </option>
                  <option>
                    Seizure
                  </option>
                </select>

              </div>

            </div>

            <button
              className="urgency-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Analyzing...
                </>
              ) : (
                <>
                  Analyze Urgency
                  <span>→</span>
                </>
              )}
            </button>

          </form>

          {result && (
            <div
              className={`urgency-result ${String(
                result.urgency_level
              ).toLowerCase()}`}
            >

              <div className="result-header">

                <div className="result-icon">
                  ✦
                </div>

                <div>
                  <span>
                    AI SCREENING RESULT
                  </span>

                  <h3>
                    {result.urgency_level} Urgency
                  </h3>
                </div>

              </div>

              <div className="confidence-row">

                <div className="confidence-label">

                  <span>
                    AI Confidence
                  </span>

                  <strong>
                    {result.confidence}%
                  </strong>

                </div>

                <div className="confidence-bar">
                  <div
                    style={{
                      width: `${result.confidence}%`,
                    }}
                  />
                </div>

              </div>

              <div className="recommendation">

                <span>
                  Recommended next step
                </span>

                <p>
                  {result.recommended_next_step}
                </p>

              </div>

              <div className="result-disclaimer">

                <span>ⓘ</span>

                <p>
                  This AI screening is for
                  informational support only and
                  does not replace professional
                  veterinary diagnosis or treatment.
                </p>

              </div>

            </div>
          )}

        </div>
      </div>
    </section>
  );
}

export default UrgencyScreen;