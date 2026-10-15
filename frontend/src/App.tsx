import {useEffect,useState,type FormEvent,type CSSProperties,type ReactNode,} from "react";

import Auth from "./pages/Auth";

import {
  LayoutDashboard,
  PawPrint,
  Brain,
  HeartPulse,
  Stethoscope,
  CalendarDays,
  Syringe,
  FileText,
  MessageCircle,
  Settings,
  Bell,
  Search,
  Activity,
  ShieldCheck,
  Upload,
  Plus,
  Trash2,
  Send,
  RefreshCw,
  LogOut,
  MapPin,
  ExternalLink,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RotateCcw,
} from "lucide-react";

import "./App.css";

const API = "http://127.0.0.1:8000";

type User = {
  id: number;
  name: string;
  email: string;
};

type Page =
  | "dashboard"
  | "pets"
  | "ai"
  | "urgency"
  | "vets"
  | "appointments"
  | "vaccinations"
  | "records"
  | "chat"
  | "support"
  | "settings";

type Pet = {
  id: number;
  owner_id: number;
  name: string;
  animal_type: string;
  breed?: string;
  age?: number | null;
  gender?: string;
  weight?: number | null;
  vaccination_status?: string;
  medical_history?: string;
};

type Appointment = {
  id: number;
  pet_id: number;
  pet_name?: string;
  veterinarian_name: string;
  clinic_name?: string;
  appointment_date: string;
  appointment_time: string;
  reason?: string;
  status: string;
};

type Vaccination = {
  id: number;
  pet_id: number;
  vaccine_name: string;
  vaccination_date: string;
  next_due_date?: string;
  veterinarian_name?: string;
  notes?: string;
};

type MedicalRecord = {
  id: number;
  pet_id: number;
  visit_date: string;
  diagnosis: string;
  treatment?: string;
  medicines?: string;
  veterinarian_name?: string;
  notes?: string;
};

type PredictionResult = {
  predicted_condition: string;
  confidence: number;
  recommendation?: string;
  disease_info?: Record<string, unknown>;
  image_path?: string;
};

type ChatMessage = {
  sender: "user" | "ai";
  text: string;
};

type Notice = {
  type: "success" | "error" | "info";
  text: string;
};

type UrgencyLevel = "Emergency" | "Urgent" | "Monitor";

type UrgencyResult = {
  level: UrgencyLevel;
  title: string;
  advice: string;
  reasons: string[];
};

type SupportRequest = {
  id: string;
  name: string;
  email: string;
  petName: string;
  category: string;
  riskLevel: string;
  message: string;
  createdAt: string;
  status: "Submitted locally";
};

// Team support contact number in international format: India country code (91) + mobile number.
// This number is used by both the WhatsApp and Call Support buttons.
const SUPPORT_WHATSAPP_NUMBER = "919373125609";

const menuItems: {
  id: Page;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "pets", label: "My Pets", icon: PawPrint },
  { id: "ai", label: "AI Health Check", icon: Brain },
  { id: "urgency", label: "Urgency Check", icon: HeartPulse },
  { id: "vets", label: "Find Veterinarian", icon: Stethoscope },
  { id: "appointments", label: "Appointments", icon: CalendarDays },
  { id: "vaccinations", label: "Vaccinations", icon: Syringe },
  { id: "records", label: "Medical Records", icon: FileText },
  { id: "chat", label: "AI Chat", icon: MessageCircle },
  { id: "support", label: "Support Team", icon: ShieldCheck },
  { id: "settings", label: "Settings", icon: Settings },
];

const inputStyle: CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "11px 12px",
  border: "1px solid #dce5e0",
  borderRadius: "9px",
  fontSize: "14px",
  background: "#fff",
  color: "#263b32",
};

const fieldStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "7px",
  marginBottom: "15px",
  minWidth: 0,
};

const buttonStyle: React.CSSProperties = {
  padding: "11px 16px",
  border: "none",
  borderRadius: "9px",
  background: "#237c58",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 600,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
};

const secondaryButtonStyle: React.CSSProperties = {
  ...buttonStyle,
  background: "#edf5f0",
  color: "#237c58",
};

const emergencySymptoms = [
  "Difficulty breathing",
  "Collapse or unconsciousness",
  "Seizures",
  "Heavy bleeding",
  "Suspected poisoning",
  "Unable to urinate",
  "Swollen abdomen with repeated retching",
  "Blue or very pale gums",
];

const urgentSymptoms = [
  "Repeated vomiting",
  "Repeated diarrhea",
  "Blood in vomit or stool",
  "Severe pain",
  "Unable to stand or walk normally",
  "Refusing food and water",
  "Eye injury",
  "Sudden weakness",
];

const otherSymptoms = [
  "Loss of appetite",
  "Mild coughing or sneezing",
  "Itching or skin irritation",
  "Limping",
  "Increased thirst",
  "Unusual tiredness",
  "Hair loss",
  "Other unusual behaviour",
];

function App() {
  const [user, setUser] = useState<User | null>(null);

  const [currentPage, setCurrentPage] =
    useState<Page>("dashboard");

  const [pets, setPets] = useState<Pet[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);

  const [selectedPetId, setSelectedPetId] = useState<number | "">("");

  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(false);

  // PET FORM
  const [petName, setPetName] = useState("");
  const [animalType, setAnimalType] = useState("Dog");
  const [breed, setBreed] = useState("");
  const [petAge, setPetAge] = useState("");
  const [petGender, setPetGender] = useState("Unknown");
  const [petWeight, setPetWeight] = useState("");
  const [editingPetId, setEditingPetId] = useState<number | null>(null);

  // AI IMAGE PREDICTION
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [loadingPrediction, setLoadingPrediction] = useState(false);
  const [predictionError, setPredictionError] = useState("");

  // APPOINTMENT FORM
  const [vetName, setVetName] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [appointmentReason, setAppointmentReason] = useState("");

  // VACCINATION FORM
  const [vaccineName, setVaccineName] = useState("");
  const [vaccinationDate, setVaccinationDate] = useState("");
  const [nextDueDate, setNextDueDate] = useState("");
  const [vaccineVet, setVaccineVet] = useState("");
  const [vaccineNotes, setVaccineNotes] = useState("");

  // MEDICAL RECORD FORM
  const [visitDate, setVisitDate] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [treatment, setTreatment] = useState("");
  const [medicines, setMedicines] = useState("");
  const [recordVet, setRecordVet] = useState("");
  const [recordNotes, setRecordNotes] = useState("");

  // AI CHAT
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  // VETERINARIAN SEARCH
  const [vetLocation, setVetLocation] = useState("");
  const [vetSearch, setVetSearch] = useState("");

  // SETTINGS
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");

  // URGENCY CHECK
  const [urgencySymptoms, setUrgencySymptoms] = useState<string[]>([]);
  const [urgencyDuration, setUrgencyDuration] = useState("Today");
  const [urgencySeverity, setUrgencySeverity] = useState("Moderate");
  const [urgencyNotes, setUrgencyNotes] = useState("");
  const [urgencyResult, setUrgencyResult] =
    useState<UrgencyResult | null>(null);


  // SUPPORT TEAM AND SUPPORT REQUESTS
  const [supportName, setSupportName] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportPetName, setSupportPetName] = useState("");
  const [supportCategory, setSupportCategory] = useState("General question");
  const [supportRiskLevel, setSupportRiskLevel] = useState("Normal");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportRequests, setSupportRequests] = useState<SupportRequest[]>(() => {
    try {
      const saved = localStorage.getItem("vetvision_support_requests");
      return saved ? (JSON.parse(saved) as SupportRequest[]) : [];
    } catch {
      return [];
    }
  });

  const showNotice = (
    text: string,
    type: Notice["type"] = "success"
  ) => {
    setNotice({ text, type });

    window.setTimeout(() => {
      setNotice(null);
    }, 4500);
  };

  async function apiRequest<T = any>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${API}${path}`, options);

    let data: any;

    try {
      data = await response.json();
    } catch {
      throw new Error("Backend returned an invalid response.");
    }

    if (!response.ok) {
      throw new Error(
        data.message || `Request failed: ${response.status}`
      );
    }

    if (data.success === false) {
      throw new Error(
        data.message || data.response || "Something went wrong."
      );
    }

    return data as T;
  }

  const jsonOptions = (body: unknown): RequestInit => ({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  // LOGIN
  useEffect(() => {
    const savedUser = localStorage.getItem("vetvision_user");

    if (!savedUser) return;

    try {
      const parsedUser = JSON.parse(savedUser) as User;

      if (
        typeof parsedUser.id === "number" &&
        parsedUser.name &&
        parsedUser.email
      ) {
        setUser(parsedUser);
        setProfileName(parsedUser.name);
        setProfileEmail(parsedUser.email);
      }
    } catch {
      localStorage.removeItem("vetvision_user");
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setProfileName(loggedInUser.name);
    setProfileEmail(loggedInUser.email);

    localStorage.setItem(
      "vetvision_user",
      JSON.stringify(loggedInUser)
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("vetvision_user");
    setUser(null);
    setPets([]);
    setAppointments([]);
    setVaccinations([]);
    setMedicalRecords([]);
    setChatMessages([]);
    setUrgencySymptoms([]);
    setUrgencyResult(null);
    setCurrentPage("dashboard");
  };

  // FETCH PETS
  const fetchPets = async () => {
    if (!user) return;

    try {
      const data = await apiRequest<{ pets: Pet[] }>(
        `/pets/${user.id}`
      );

      const petList = data.pets || [];

      setPets(petList);

      setSelectedPetId((current) => {
        if (
          current !== "" &&
          petList.some((pet) => pet.id === current)
        ) {
          return current;
        }

        return petList.length > 0 ? petList[0].id : "";
      });
    } catch (error) {
      showNotice(
        error instanceof Error ? error.message : "Unable to load pets.",
        "error"
      );
    }
  };

  // FETCH APPOINTMENTS
  const fetchAppointments = async () => {
    if (!user) return;

    try {
      const data = await apiRequest<{
        appointments: Appointment[];
      }>(`/appointments/${user.id}`);

      setAppointments(data.appointments || []);
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : "Unable to load appointments.",
        "error"
      );
    }
  };

  useEffect(() => {
    if (!user) return;

    void fetchPets();
    void fetchAppointments();
  }, [user?.id]);

  // FETCH PET-SPECIFIC RECORDS
  useEffect(() => {
    if (!selectedPetId) {
      setVaccinations([]);
      setMedicalRecords([]);
      return;
    }

    const loadPetRecords = async () => {
      try {
        const [vaccinationData, medicalData] = await Promise.all([
          apiRequest<{ vaccinations: Vaccination[] }>(
            `/vaccinations/${selectedPetId}`
          ),
          apiRequest<{ medical_records: MedicalRecord[] }>(
            `/medical-records/${selectedPetId}`
          ),
        ]);

        setVaccinations(vaccinationData.vaccinations || []);
        setMedicalRecords(medicalData.medical_records || []);
      } catch (error) {
        showNotice(
          error instanceof Error
            ? error.message
            : "Unable to load pet records.",
          "error"
        );
      }
    };

    void loadPetRecords();
  }, [selectedPetId]);

  // ADD OR UPDATE PET
  const handlePetSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!user) return;

    setLoading(true);

    try {
      const body = {
        owner_id: user.id,
        name: petName.trim(),
        animal_type: animalType,
        breed: breed.trim(),
        age: petAge === "" ? null : Number(petAge),
        gender: petGender,
        weight: petWeight === "" ? null : Number(petWeight),
      };

      if (editingPetId !== null) {
        await apiRequest(`/pets/${editingPetId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        showNotice("Pet details updated successfully.");
      } else {
        await apiRequest("/pets", jsonOptions(body));
        showNotice("Your pet was added successfully.");
      }

      resetPetForm();
      await fetchPets();
    } catch (error) {
      showNotice(
        error instanceof Error ? error.message : "Unable to save pet.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const resetPetForm = () => {
    setPetName("");
    setAnimalType("Dog");
    setBreed("");
    setPetAge("");
    setPetGender("Unknown");
    setPetWeight("");
    setEditingPetId(null);
  };

  const editPet = (pet: Pet) => {
    setEditingPetId(pet.id);
    setPetName(pet.name);
    setAnimalType(pet.animal_type);
    setBreed(pet.breed || "");
    setPetAge(pet.age == null ? "" : String(pet.age));
    setPetGender(pet.gender || "Unknown");
    setPetWeight(pet.weight == null ? "" : String(pet.weight));

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deletePet = async (pet: Pet) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${pet.name}?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/pets/${pet.id}`, { method: "DELETE" });

      showNotice(`${pet.name} was deleted.`);
      await fetchPets();
    } catch (error) {
      showNotice(
        error instanceof Error ? error.message : "Unable to delete pet.",
        "error"
      );
    }
  };

  // AI IMAGE PREDICTION
  const handleImagePrediction = async (event: FormEvent) => {
    event.preventDefault();

    if (!selectedFile) {
      setPredictionError("Please select a pet skin image first.");
      return;
    }

    setLoadingPrediction(true);
    setPredictionError("");
    setPrediction(null);

    try {
      const formData = new FormData();

      formData.append("file", selectedFile);

      if (user) {
        formData.append("owner_id", String(user.id));
      }

      if (selectedPetId !== "") {
        formData.append("animal_id", String(selectedPetId));
      }

      const data = await apiRequest<PredictionResult>(
        "/image-predict",
        {
          method: "POST",
          body: formData,
        }
      );

      setPrediction(data);
      showNotice("AI health assessment completed.");
    } catch (error) {
      setPredictionError(
        error instanceof Error
          ? error.message
          : "Unable to analyse the image."
      );
    } finally {
      setLoadingPrediction(false);
    }
  };

  // BOOK APPOINTMENT
  const handleAppointmentSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!user || selectedPetId === "") {
      showNotice("Please add and select a pet first.", "error");
      return;
    }

    const formData = new FormData();

    formData.append("owner_id", String(user.id));
    formData.append("pet_id", String(selectedPetId));
    formData.append("veterinarian_name", vetName);
    formData.append("clinic_name", clinicName);
    formData.append("appointment_date", appointmentDate);
    formData.append("appointment_time", appointmentTime);
    formData.append("reason", appointmentReason);

    setLoading(true);

    try {
      await apiRequest("/appointments", {
        method: "POST",
        body: formData,
      });

      setVetName("");
      setClinicName("");
      setAppointmentDate("");
      setAppointmentTime("");
      setAppointmentReason("");

      showNotice("Appointment booked successfully.");
      await fetchAppointments();
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : "Unable to book appointment.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (appointment: Appointment) => {
    if (!window.confirm("Do you want to cancel this appointment?")) {
      return;
    }

    try {
      await apiRequest(`/appointments/${appointment.id}`, {
        method: "DELETE",
      });

      showNotice("Appointment cancelled.");
      await fetchAppointments();
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : "Unable to cancel appointment.",
        "error"
      );
    }
  };

  // ADD VACCINATION
  const handleVaccinationSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!selectedPetId) {
      showNotice("Please add a pet first.", "error");
      return;
    }

    setLoading(true);

    try {
      await apiRequest(
        "/vaccinations",
        jsonOptions({
          pet_id: selectedPetId,
          vaccine_name: vaccineName,
          vaccination_date: vaccinationDate,
          next_due_date: nextDueDate,
          veterinarian_name: vaccineVet,
          notes: vaccineNotes,
        })
      );

      setVaccineName("");
      setVaccinationDate("");
      setNextDueDate("");
      setVaccineVet("");
      setVaccineNotes("");

      const data = await apiRequest<{
        vaccinations: Vaccination[];
      }>(`/vaccinations/${selectedPetId}`);

      setVaccinations(data.vaccinations || []);
      showNotice("Vaccination record saved.");
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : "Unable to save vaccination.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // ADD MEDICAL RECORD
  const handleMedicalSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!selectedPetId) {
      showNotice("Please add a pet first.", "error");
      return;
    }

    setLoading(true);

    try {
      await apiRequest(
        "/medical-records",
        jsonOptions({
          pet_id: selectedPetId,
          visit_date: visitDate,
          diagnosis,
          treatment,
          medicines,
          veterinarian_name: recordVet,
          notes: recordNotes,
        })
      );

      setVisitDate("");
      setDiagnosis("");
      setTreatment("");
      setMedicines("");
      setRecordVet("");
      setRecordNotes("");

      const data = await apiRequest<{
        medical_records: MedicalRecord[];
      }>(`/medical-records/${selectedPetId}`);

      setMedicalRecords(data.medical_records || []);
      showNotice("Medical record saved.");
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : "Unable to save medical record.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // AI CHAT
  const handleChatSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const message = chatInput.trim();

    if (!message || chatLoading) return;

    const nextMessages: ChatMessage[] = [
      ...chatMessages,
      { sender: "user", text: message },
    ];

    setChatMessages(nextMessages);
    setChatInput("");
    setChatLoading(true);

    try {
      const data = await apiRequest<{ response: string }>("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: chatMessages,
        }),
      });

      setChatMessages([
        ...nextMessages,
        {
          sender: "ai",
          text: data.response || "No response received.",
        },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unable to connect to AI Chat.";

      setChatMessages([
        ...nextMessages,
        { sender: "ai", text: errorMessage },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // PROFILE SETTINGS
  const handleSettingsSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!user) return;

    const updatedUser = {
      ...user,
      name: profileName.trim(),
      email: profileEmail.trim(),
    };

    setUser(updatedUser);

    localStorage.setItem(
      "vetvision_user",
      JSON.stringify(updatedUser)
    );

    showNotice(
      "Profile updated in this browser. Database profile changes require a backend API."
    );
  };

  // SUPPORT REQUESTS
  const handleSupportRequest = (event: FormEvent) => {
    event.preventDefault();

    const request: SupportRequest = {
      id: `support-${Date.now()}`,
      name: supportName.trim(),
      email: supportEmail.trim(),
      petName: supportPetName.trim(),
      category: supportCategory,
      riskLevel: supportRiskLevel,
      message: supportMessage.trim(),
      createdAt: new Date().toLocaleString(),
      status: "Submitted locally",
    };

    const updatedRequests = [request, ...supportRequests];
    setSupportRequests(updatedRequests);
    localStorage.setItem(
      "vetvision_support_requests",
      JSON.stringify(updatedRequests)
    );

    setSupportName(user?.name ?? "");
    setSupportEmail(user?.email ?? "");
    setSupportPetName("");
    setSupportCategory("General question");
    setSupportRiskLevel("Normal");
    setSupportMessage("");
    showNotice(
      "Support request saved in this browser. It has not been sent to a server or support team yet.",
      "info"
    );
  };

  const contactSupportWhatsApp = (teamMember?: string) => {
    if (!SUPPORT_WHATSAPP_NUMBER.trim()) {
      showNotice(
        `Add the verified WhatsApp number in SUPPORT_WHATSAPP_NUMBER before contacting ${teamMember ?? "the support team"}.`,
        "info"
      );
      return;
    }

    const message = encodeURIComponent(
      `Hello VetVision AI Support${teamMember ? `, I would like to contact ${teamMember}` : ""}. I need help with my pet. Please guide me.`
    );
    window.open(
      `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // CALL SUPPORT TEAM
  const callSupportMember = () => {
    if (!SUPPORT_WHATSAPP_NUMBER.trim()) {
      showNotice(
        "Please configure a verified contact number first.",
        "info"
      );
      return;
    }

    window.location.href = `tel:+${SUPPORT_WHATSAPP_NUMBER}`;
  };

  const removeSupportRequest = (requestId: string) => {
    const updatedRequests = supportRequests.filter(
      (request) => request.id !== requestId
    );
    setSupportRequests(updatedRequests);
    localStorage.setItem(
      "vetvision_support_requests",
      JSON.stringify(updatedRequests)
    );
    showNotice("Support request removed from this browser.", "info");
  };

  // URGENCY CHECK
  const handleUrgencyCheck = (event: FormEvent) => {
    event.preventDefault();

    if (urgencySymptoms.length === 0) {
      showNotice("Please select at least one symptom.", "error");
      return;
    }

    const emergencyMatches = urgencySymptoms.filter((symptom) =>
      emergencySymptoms.includes(symptom)
    );

    const urgentMatches = urgencySymptoms.filter((symptom) =>
      urgentSymptoms.includes(symptom)
    );

    let result: UrgencyResult;

    if (emergencyMatches.length > 0) {
      result = {
        level: "Emergency",
        title: "Immediate Veterinary Attention Needed",
        advice:
          "Contact an emergency veterinary clinic and take your pet for immediate assessment. Do not wait for an online assessment. Call the clinic while travelling if possible.",
        reasons: emergencyMatches,
      };
    } else if (
      urgentMatches.length > 0 ||
      urgencySeverity === "Severe"
    ) {
      result = {
        level: "Urgent",
        title: "Contact a Veterinarian Promptly",
        advice:
          "Contact a veterinarian now for advice and arrange an urgent examination. If your pet deteriorates, develops breathing difficulty, collapses, or has another emergency sign, seek emergency care immediately.",
        reasons:
          urgentMatches.length > 0
            ? urgentMatches
            : urgencySymptoms,
      };
    } else {
      result = {
        level: "Monitor",
        title: "Monitor Closely and Seek Veterinary Advice",
        advice:
          "This screening did not identify one of the listed emergency signs, but it cannot rule out a serious condition. Contact your veterinarian if symptoms persist, worsen, or you are concerned. Seek urgent care if any red-flag symptoms develop.",
        reasons: urgencySymptoms,
      };
    }

    setUrgencyResult(result);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetUrgencyCheck = () => {
    setUrgencySymptoms([]);
    setUrgencyDuration("Today");
    setUrgencySeverity("Moderate");
    setUrgencyNotes("");
    setUrgencyResult(null);
  };

  const toggleUrgencySymptom = (symptom: string) => {
    setUrgencySymptoms((current) =>
      current.includes(symptom)
        ? current.filter((item) => item !== symptom)
        : [...current, symptom]
    );

    setUrgencyResult(null);
  };

  const openEmergencyVets = () => {
    const location = vetLocation.trim();

    const query = location
      ? `emergency veterinary hospital ${location}`
      : "emergency veterinary hospital near me";

    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const selectedPet = pets.find(
    (pet) => pet.id === selectedPetId
  );

  const activeAppointments = appointments.filter(
    (appointment) => appointment.status !== "Cancelled"
  );

  const formatDate = (date: string) => {
    if (!date) return "Not specified";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString();
  };

  const field = (
    label: string,
    control: ReactNode
  ) => (
    <label style={fieldStyle}>
      <span style={{ fontSize: "13px", fontWeight: 600 }}>
        {label}
      </span>
      {control}
    </label>
  );

  const petSelector = (
    <div style={{ ...fieldStyle, maxWidth: "300px" }}>
      <label htmlFor="selected-pet">Select pet</label>

      <select
        id="selected-pet"
        value={selectedPetId}
        onChange={(event) =>
          setSelectedPetId(
            event.target.value === ""
              ? ""
              : Number(event.target.value)
          )
        }
        style={inputStyle}
      >
        <option value="">Select a pet</option>

        {pets.map((pet) => (
          <option key={pet.id} value={pet.id}>
            {pet.name}
          </option>
        ))}
      </select>
    </div>
  );

  const emptyPets = (
    <div className="panel" style={{ padding: "25px" }}>
      <PawPrint size={30} />
      <h3>No pets added yet</h3>
      <p>Add your first pet to manage its health records.</p>

      <button
        style={buttonStyle}
        onClick={() => setCurrentPage("pets")}
      >
        <Plus size={17} /> Add your first pet
      </button>
    </div>
  );

  // DASHBOARD
  const renderDashboard = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Welcome back, {user?.name || "Pet Parent"}!</h1>
          <p>Here's what's happening with your pets today.</p>
        </div>

        <button
          style={secondaryButtonStyle}
          onClick={() => {
            void fetchPets();
            void fetchAppointments();
          }}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <PawPrint size={24} />
          <p>Total Pets</p>
          <h2>{pets.length}</h2>
        </div>

        <div className="stat-card">
          <CalendarDays size={24} />
          <p>Active Appointments</p>
          <h2>{activeAppointments.length}</h2>
        </div>

        <div className="stat-card">
          <Syringe size={24} />
          <p>Vaccination Records</p>
          <h2>{vaccinations.length}</h2>
        </div>

        <div className="stat-card">
          <Activity size={24} />
          <p>Medical Records</p>
          <h2>{medicalRecords.length}</h2>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="section-heading">
            <h2>My Pets</h2>

            <button
              style={secondaryButtonStyle}
              onClick={() => setCurrentPage("pets")}
            >
              View all
            </button>
          </div>

          {pets.length === 0 ? (
            <p>No pets found. Add a pet to get started.</p>
          ) : (
            pets.slice(0, 4).map((pet) => (
              <div
                key={pet.id}
                className="pet-row"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "13px 0",
                  borderBottom: "1px solid #edf1ee",
                }}
              >
                <div
                  style={{
                    background: "#e9f5ed",
                    borderRadius: "12px",
                    padding: "12px",
                  }}
                >
                  <PawPrint size={23} />
                </div>

                <div style={{ flex: 1 }}>
                  <strong>{pet.name}</strong>
                  <p style={{ margin: "5px 0 0", fontSize: "13px" }}>
                    {pet.animal_type}
                    {pet.breed ? ` · ${pet.breed}` : ""}
                  </p>
                </div>

                <button
                  style={secondaryButtonStyle}
                  onClick={() => {
                    setSelectedPetId(pet.id);
                    setCurrentPage("records");
                  }}
                >
                  Records
                </button>
              </div>
            ))
          )}
        </section>

        <section className="panel">
          <div className="section-heading">
            <h2>Recent Appointments</h2>

            <button
              style={secondaryButtonStyle}
              onClick={() => setCurrentPage("appointments")}
            >
              View all
            </button>
          </div>

          {appointments.length === 0 ? (
            <p>No appointments booked yet.</p>
          ) : (
            appointments.slice(0, 5).map((appointment) => (
              <div
                key={appointment.id}
                style={{
                  padding: "13px 0",
                  borderBottom: "1px solid #edf1ee",
                }}
              >
                <strong>{appointment.veterinarian_name}</strong>

                <p style={{ margin: "5px 0", fontSize: "13px" }}>
                  {appointment.pet_name || "Your pet"} ·{" "}
                  {formatDate(appointment.appointment_date)}
                </p>

                <span>{appointment.status}</span>
              </div>
            ))
          )}
        </section>
      </div>

      <section className="panel" style={{ marginTop: "20px" }}>
        <h2>Quick Actions</h2>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "15px",
          }}
        >
          <button
            style={buttonStyle}
            onClick={() => setCurrentPage("pets")}
          >
            <Plus size={17} /> Add Pet
          </button>

          <button
            style={buttonStyle}
            onClick={() => setCurrentPage("ai")}
          >
            <Brain size={17} /> AI Health Check
          </button>

          <button
            style={buttonStyle}
            onClick={() => setCurrentPage("urgency")}
          >
            <HeartPulse size={17} /> Urgency Check
          </button>

          <button
            style={buttonStyle}
            onClick={() => setCurrentPage("appointments")}
          >
            <CalendarDays size={17} /> Book Appointment
          </button>

          <button
            style={buttonStyle}
            onClick={() => setCurrentPage("chat")}
          >
            <MessageCircle size={17} /> Ask AI
          </button>
        </div>
      </section>
    </>
  );

  // MY PETS
  const renderPets = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>My Pets</h1>
          <p>Add and manage your pets' information.</p>
        </div>
      </div>

      <section className="panel">
        <h2>{editingPetId ? "Edit Pet Details" : "Add a New Pet"}</h2>

        <form onSubmit={handlePetSubmit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "15px",
            }}
          >
            {field(
              "Pet Name *",
              <input
                style={inputStyle}
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                required
                placeholder="e.g. Bruno"
              />
            )}

            {field(
              "Animal Type *",
              <select
                style={inputStyle}
                value={animalType}
                onChange={(e) => setAnimalType(e.target.value)}
                required
              >
                <option>Dog</option>
                <option>Cat</option>
                <option>Bird</option>
                <option>Rabbit</option>
                <option>Cow</option>
                <option>Goat</option>
                <option>Horse</option>
                <option>Other</option>
              </select>
            )}

            {field(
              "Breed",
              <input
                style={inputStyle}
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="e.g. Labrador"
              />
            )}

            {field(
              "Age (years)",
              <input
                style={inputStyle}
                type="number"
                min="0"
                step="0.1"
                value={petAge}
                onChange={(e) => setPetAge(e.target.value)}
                placeholder="e.g. 2"
              />
            )}

            {field(
              "Gender",
              <select
                style={inputStyle}
                value={petGender}
                onChange={(e) => setPetGender(e.target.value)}
              >
                <option>Unknown</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            )}

            {field(
              "Weight (kg)",
              <input
                style={inputStyle}
                type="number"
                min="0"
                step="0.1"
                value={petWeight}
                onChange={(e) => setPetWeight(e.target.value)}
                placeholder="e.g. 12.5"
              />
            )}
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button style={buttonStyle} disabled={loading} type="submit">
              {loading ? "Saving..." : editingPetId ? "Update Pet" : "Add Pet"}
            </button>

            {editingPetId !== null && (
              <button
                style={secondaryButtonStyle}
                type="button"
                onClick={resetPetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel" style={{ marginTop: "20px" }}>
        <div className="section-heading">
          <h2>Registered Pets ({pets.length})</h2>

          <button
            style={secondaryButtonStyle}
            onClick={() => void fetchPets()}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {pets.length === 0 ? (
          <p>Your pets will appear here after you add them.</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "15px",
            }}
          >
            {pets.map((pet) => (
              <div
                className="panel"
                key={pet.id}
                style={{ border: "1px solid #e5eee8" }}
              >
                <PawPrint size={30} />
                <h3>{pet.name}</h3>
                <p>
                  {pet.animal_type}
                  {pet.breed ? ` · ${pet.breed}` : ""}
                </p>
                <p>Age: {pet.age ?? "Not specified"}</p>
                <p>Gender: {pet.gender || "Not specified"}</p>
                <p>Weight: {pet.weight ?? "Not specified"} kg</p>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    style={secondaryButtonStyle}
                    onClick={() => editPet(pet)}
                  >
                    Edit
                  </button>

                  <button
                    style={{ ...buttonStyle, background: "#b93838" }}
                    onClick={() => void deletePet(pet)}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );

  // AI HEALTH CHECK
  const renderAI = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>AI Health Check</h1>
          <p>Upload a pet skin image for a preliminary AI assessment.</p>
        </div>
      </div>

      <section className="panel">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              background: "#e9f5ed",
              padding: "13px",
              borderRadius: "12px",
            }}
          >
            <Brain size={28} />
          </div>

          <div>
            <h2 style={{ margin: 0 }}>Skin Disease Assessment</h2>
            <p style={{ margin: "5px 0 0" }}>
              Select a clear image showing the affected area.
            </p>
          </div>
        </div>

        {pets.length > 0 && petSelector}

        <form onSubmit={handleImagePrediction}>
          <label
            style={{
              display: "block",
              border: "2px dashed #bfd6c8",
              borderRadius: "14px",
              padding: "30px 20px",
              textAlign: "center",
              cursor: "pointer",
              marginBottom: "18px",
            }}
          >
            <Upload size={35} />
            <h3>Select a Pet Skin Image</h3>

            <p>
              {selectedFile
                ? selectedFile.name
                : "Click here to choose JPG, PNG or another supported image"}
            </p>

            <input
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(event) => {
                setSelectedFile(event.target.files?.[0] || null);
                setPrediction(null);
                setPredictionError("");
              }}
            />
          </label>

          {selectedFile && (
            <img
              src={URL.createObjectURL(selectedFile)}
              alt="Selected pet"
              style={{
                display: "block",
                maxWidth: "100%",
                maxHeight: "300px",
                objectFit: "contain",
                marginBottom: "18px",
                borderRadius: "12px",
              }}
            />
          )}

          {predictionError && (
            <p style={{ color: "#b93838" }}>{predictionError}</p>
          )}

          <button
            style={buttonStyle}
            type="submit"
            disabled={loadingPrediction}
          >
            <Brain size={17} />
            {loadingPrediction ? "Analysing image..." : "Analyse Image"}
          </button>
        </form>
      </section>

      {prediction && (
        <section className="panel" style={{ marginTop: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <ShieldCheck size={30} />
            <h2>Assessment Result</h2>
          </div>

          <h3>Predicted Condition: {prediction.predicted_condition}</h3>
          <p>Confidence: {prediction.confidence}%</p>

          {prediction.recommendation && (
            <div
              style={{
                background: "#edf6ef",
                padding: "15px",
                borderRadius: "10px",
                marginTop: "15px",
              }}
            >
              <strong>Recommendation</strong>
              <p>{prediction.recommendation}</p>
            </div>
          )}

          {prediction.disease_info && (
            <div style={{ marginTop: "15px" }}>
              <h3>Additional Information</h3>

              {Object.entries(prediction.disease_info).map(([key, value]) => (
                <p key={key}>
                  <strong>{key.replace(/_/g, " ")}:</strong>{" "}
                  {typeof value === "string" || typeof value === "number"
                    ? String(value)
                    : JSON.stringify(value)}
                </p>
              ))}
            </div>
          )}

          <p style={{ color: "#8a5a17", marginTop: "18px" }}>
            This AI result is preliminary and is not a confirmed veterinary
            diagnosis. Consult a veterinarian for diagnosis and treatment.
          </p>
        </section>
      )}
    </>
  );

  // URGENCY CHECK
  const renderUrgency = () => {
    const symptomGroup = (
      title: string,
      description: string,
      symptoms: string[],
      color: string
    ) => (
      <section
        style={{
          border: "1px solid #e2eae5",
          borderRadius: "12px",
          padding: "18px",
          marginBottom: "18px",
        }}
      >
        <h3 style={{ marginTop: 0, color }}>{title}</h3>
        <p style={{ fontSize: "13px", color: "#66756c" }}>
          {description}
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: "10px",
          }}
        >
          {symptoms.map((symptom) => (
            <label
              key={symptom}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                border: "1px solid #e7ede9",
                borderRadius: "8px",
                padding: "12px",
                cursor: "pointer",
                background: urgencySymptoms.includes(symptom)
                  ? "#edf6ef"
                  : "#fff",
              }}
            >
              <input
                type="checkbox"
                checked={urgencySymptoms.includes(symptom)}
                onChange={() => toggleUrgencySymptom(symptom)}
              />
              <span style={{ fontSize: "14px" }}>{symptom}</span>
            </label>
          ))}
        </div>
      </section>
    );

    return (
      <>
        <div className="page-heading">
          <div>
            <h1>
              <HeartPulse
                size={27}
                style={{ verticalAlign: "middle", marginRight: "8px" }}
              />
              Urgency Check
            </h1>
            <p>
              Check your pet's symptoms and understand how quickly you should
              seek veterinary care.
            </p>
          </div>

          <button style={secondaryButtonStyle} onClick={resetUrgencyCheck}>
            <RotateCcw size={16} /> Reset
          </button>
        </div>

        <section
          className="panel"
          style={{
            background: "#fff8e9",
            border: "1px solid #f1d79e",
            marginBottom: "20px",
          }}
        >
          <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
            <AlertTriangle size={26} color="#a56b08" />

            <div>
              <h3 style={{ marginTop: 0, color: "#865807" }}>
                Important Safety Information
              </h3>
              <p style={{ marginBottom: 0, color: "#704f19" }}>
                This is a basic symptom screening tool, not a diagnosis.
                If your pet is struggling to breathe, collapsing, having
                seizures, bleeding heavily, or may have been poisoned, seek
                emergency veterinary care immediately. Do not wait to complete
                this form.
              </p>
            </div>
          </div>
        </section>

        {pets.length === 0 ? (
          <section className="panel" style={{ marginBottom: "20px" }}>
            <p>
              You can still check symptoms without registering a pet. Add a
              pet if you want to associate this screening with its profile.
            </p>
            <button
              style={secondaryButtonStyle}
              onClick={() => setCurrentPage("pets")}
            >
              <Plus size={16} /> Add Pet
            </button>
          </section>
        ) : (
          <section className="panel" style={{ marginBottom: "20px" }}>
            <h2>Pet Information</h2>
            {petSelector}

            {selectedPet && (
              <p style={{ fontSize: "13px", color: "#66756c" }}>
                Screening for <strong>{selectedPet.name}</strong>{" "}
                ({selectedPet.animal_type}
                {selectedPet.breed ? ` · ${selectedPet.breed}` : ""}).
              </p>
            )}
          </section>
        )}

        <form onSubmit={handleUrgencyCheck}>
          <section className="panel" style={{ marginBottom: "20px" }}>
            <h2>What symptoms have you noticed?</h2>
            <p>
              Select every symptom that applies to your pet. If you are unsure,
              contact a veterinarian.
            </p>

            {symptomGroup(
              "Emergency Warning Signs",
              "If any of these are present, seek emergency veterinary care now.",
              emergencySymptoms,
              "#b42318"
            )}

            {symptomGroup(
              "Urgent Symptoms",
              "These symptoms may need prompt veterinary assessment.",
              urgentSymptoms,
              "#a56b08"
            )}

            {symptomGroup(
              "Other Symptoms",
              "Select any other changes you have observed.",
              otherSymptoms,
              "#237c58"
            )}
          </section>

          <section className="panel" style={{ marginBottom: "20px" }}>
            <h2>Symptom Details</h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "15px",
              }}
            >
              {field(
                "How long have symptoms been present?",
                <select
                  style={inputStyle}
                  value={urgencyDuration}
                  onChange={(e) => setUrgencyDuration(e.target.value)}
                >
                  <option>Just started</option>
                  <option>Today</option>
                  <option>1–2 days</option>
                  <option>3 or more days</option>
                  <option>Not sure</option>
                </select>
              )}

              {field(
                "How severe do the symptoms seem?",
                <select
                  style={inputStyle}
                  value={urgencySeverity}
                  onChange={(e) => setUrgencySeverity(e.target.value)}
                >
                  <option>Mild</option>
                  <option>Moderate</option>
                  <option>Severe</option>
                </select>
              )}
            </div>

            {field(
              "Additional details (optional)",
              <textarea
                style={inputStyle}
                rows={4}
                value={urgencyNotes}
                onChange={(e) => setUrgencyNotes(e.target.value)}
                placeholder="Describe when symptoms started, changes in behaviour, possible exposure to toxins, or other relevant details."
              />
            )}

            <button style={buttonStyle} type="submit">
              <HeartPulse size={18} /> Check Urgency
            </button>
          </section>
        </form>

        {urgencyResult && (
          <section
            className="panel"
            aria-live="polite"
            style={{
              marginBottom: "20px",
              border: `2px solid ${
                urgencyResult.level === "Emergency"
                  ? "#c62828"
                  : urgencyResult.level === "Urgent"
                    ? "#e4a11b"
                    : "#237c58"
              }`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              {urgencyResult.level === "Emergency" ? (
                <XCircle size={35} color="#c62828" />
              ) : urgencyResult.level === "Urgent" ? (
                <AlertTriangle size={35} color="#b77908" />
              ) : (
                <CheckCircle size={35} color="#237c58" />
              )}

              <div>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: "12px",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    color:
                      urgencyResult.level === "Emergency"
                        ? "#c62828"
                        : urgencyResult.level === "Urgent"
                          ? "#a56b08"
                          : "#237c58",
                  }}
                >
                  {urgencyResult.level} Level
                </span>

                <h2 style={{ margin: "5px 0" }}>
                  {urgencyResult.title}
                </h2>
              </div>
            </div>

            <p style={{ lineHeight: 1.7 }}>{urgencyResult.advice}</p>

            <h3>Selected Symptoms</h3>

            <ul>
              {urgencyResult.reasons.map((reason) => (
                <li key={reason} style={{ marginBottom: "6px" }}>
                  {reason}
                </li>
              ))}
            </ul>

            <p>
              <strong>Duration:</strong> {urgencyDuration}
              {" · "}
              <strong>Severity:</strong> {urgencySeverity}
            </p>

            {urgencyNotes.trim() && (
              <div
                style={{
                  padding: "12px",
                  borderRadius: "8px",
                  background: "#f5f7f5",
                  marginBottom: "15px",
                }}
              >
                <strong>Additional details:</strong>
                <p style={{ marginBottom: 0 }}>{urgencyNotes}</p>
              </div>
            )}

            {urgencyResult.level !== "Monitor" && (
              <button
                type="button"
                style={{ ...buttonStyle, background: "#b93838" }}
                onClick={openEmergencyVets}
              >
                <MapPin size={17} />
                Find Veterinary Care
                <ExternalLink size={15} />
              </button>
            )}

            {urgencyResult.level !== "Monitor" && (
              <button
                type="button"
                style={secondaryButtonStyle}
                onClick={() => setCurrentPage("support")}
              >
                <MessageCircle size={17} /> Support Contact Options
              </button>
            )}

            {urgencyResult.level === "Monitor" && (
              <button
                type="button"
                style={buttonStyle}
                onClick={() => setCurrentPage("vets")}
              >
                <Stethoscope size={17} /> Find a Veterinarian
              </button>
            )}

            <p
              style={{
                fontSize: "12px",
                color: "#718078",
                marginTop: "18px",
              }}
            >
              This result is based on a basic rule-based screening checklist.
              It does not diagnose illness or guarantee that your pet is safe.
              A veterinarian must assess your pet to determine the cause and
              appropriate treatment.
            </p>
          </section>
        )}
      </>
    );
  };

  // APPOINTMENTS
  const renderAppointments = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Appointments</h1>
          <p>Book and manage veterinary appointments.</p>
        </div>
      </div>

      {pets.length === 0 ? (
        emptyPets
      ) : (
        <>
          <section className="panel">
            <h2>Book an Appointment</h2>
            {petSelector}

            <form onSubmit={handleAppointmentSubmit}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "15px",
                }}
              >
                {field(
                  "Veterinarian Name *",
                  <input
                    style={inputStyle}
                    value={vetName}
                    onChange={(e) => setVetName(e.target.value)}
                    required
                    placeholder="Veterinarian's name"
                  />
                )}

                {field(
                  "Clinic Name",
                  <input
                    style={inputStyle}
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="Clinic or hospital"
                  />
                )}

                {field(
                  "Appointment Date *",
                  <input
                    style={inputStyle}
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    required
                    min={new Date().toISOString().split("T")[0]}
                  />
                )}

                {field(
                  "Appointment Time *",
                  <input
                    style={inputStyle}
                    type="time"
                    value={appointmentTime}
                    onChange={(e) => setAppointmentTime(e.target.value)}
                    required
                  />
                )}
              </div>

              {field(
                "Reason for Visit",
                <textarea
                  style={inputStyle}
                  value={appointmentReason}
                  onChange={(e) => setAppointmentReason(e.target.value)}
                  placeholder="Describe the reason for the visit"
                  rows={3}
                />
              )}

              <button style={buttonStyle} disabled={loading} type="submit">
                <CalendarDays size={17} />
                {loading ? "Booking..." : "Book Appointment"}
              </button>
            </form>
          </section>

          <section className="panel" style={{ marginTop: "20px" }}>
            <h2>Appointment History</h2>

            {appointments.length === 0 ? (
              <p>No appointments found.</p>
            ) : (
              appointments.map((appointment) => (
                <div
                  key={appointment.id}
                  style={{
                    padding: "15px 0",
                    borderBottom: "1px solid #edf1ee",
                  }}
                >
                  <h3>{appointment.veterinarian_name}</h3>
                  <p>Pet: {appointment.pet_name || "Your pet"}</p>
                  <p>Clinic: {appointment.clinic_name || "Not specified"}</p>
                  <p>
                    Date: {formatDate(appointment.appointment_date)}
                    {" · "}Time: {appointment.appointment_time}
                  </p>
                  <p>Reason: {appointment.reason || "Not specified"}</p>
                  <p>Status: {appointment.status}</p>

                  {appointment.status !== "Cancelled" && (
                    <button
                      style={{ ...buttonStyle, background: "#b93838" }}
                      onClick={() => void cancelAppointment(appointment)}
                    >
                      Cancel Appointment
                    </button>
                  )}
                </div>
              ))
            )}
          </section>
        </>
      )}
    </>
  );

  // VACCINATIONS
  const renderVaccinations = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Vaccinations</h1>
          <p>Track vaccination dates and upcoming doses.</p>
        </div>
      </div>

      {pets.length === 0 ? (
        emptyPets
      ) : (
        <>
          <section className="panel">
            <h2>Add Vaccination Record</h2>
            {petSelector}

            <form onSubmit={handleVaccinationSubmit}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "15px",
                }}
              >
                {field(
                  "Vaccine Name *",
                  <input
                    style={inputStyle}
                    value={vaccineName}
                    onChange={(e) => setVaccineName(e.target.value)}
                    required
                    placeholder="Vaccine name"
                  />
                )}

                {field(
                  "Vaccination Date *",
                  <input
                    style={inputStyle}
                    type="date"
                    value={vaccinationDate}
                    onChange={(e) => setVaccinationDate(e.target.value)}
                    required
                  />
                )}

                {field(
                  "Next Due Date",
                  <input
                    style={inputStyle}
                    type="date"
                    value={nextDueDate}
                    onChange={(e) => setNextDueDate(e.target.value)}
                  />
                )}

                {field(
                  "Veterinarian",
                  <input
                    style={inputStyle}
                    value={vaccineVet}
                    onChange={(e) => setVaccineVet(e.target.value)}
                    placeholder="Veterinarian's name"
                  />
                )}
              </div>

              {field(
                "Notes",
                <textarea
                  style={inputStyle}
                  rows={2}
                  value={vaccineNotes}
                  onChange={(e) => setVaccineNotes(e.target.value)}
                  placeholder="Optional notes"
                />
              )}

              <button style={buttonStyle} disabled={loading} type="submit">
                <Plus size={17} />
                {loading ? "Saving..." : "Save Vaccination"}
              </button>
            </form>
          </section>

          <section className="panel" style={{ marginTop: "20px" }}>
            <h2>
              Vaccination History
              {selectedPet ? ` — ${selectedPet.name}` : ""}
            </h2>

            {vaccinations.length === 0 ? (
              <p>No vaccination records for this pet.</p>
            ) : (
              vaccinations.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: "14px 0",
                    borderBottom: "1px solid #edf1ee",
                  }}
                >
                  <h3>
                    <Syringe
                      size={18}
                      style={{ verticalAlign: "middle" }}
                    />{" "}
                    {item.vaccine_name}
                  </h3>
                  <p>
                    Vaccination Date: {formatDate(item.vaccination_date)}
                  </p>
                  <p>
                    Next Due:{" "}
                    {item.next_due_date
                      ? formatDate(item.next_due_date)
                      : "Not specified"}
                  </p>
                  <p>
                    Veterinarian: {item.veterinarian_name || "Not specified"}
                  </p>
                  {item.notes && <p>Notes: {item.notes}</p>}
                </div>
              ))
            )}
          </section>
        </>
      )}
    </>
  );

  // MEDICAL RECORDS
  const renderRecords = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Medical Records</h1>
          <p>Keep your pet's veterinary visits and treatment history.</p>
        </div>
      </div>

      {pets.length === 0 ? (
        emptyPets
      ) : (
        <>
          <section className="panel">
            <h2>Add Medical Record</h2>
            {petSelector}

            <form onSubmit={handleMedicalSubmit}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "15px",
                }}
              >
                {field(
                  "Visit Date *",
                  <input
                    style={inputStyle}
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    required
                  />
                )}

                {field(
                  "Diagnosis *",
                  <input
                    style={inputStyle}
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    required
                    placeholder="Diagnosis given by veterinarian"
                  />
                )}

                {field(
                  "Veterinarian",
                  <input
                    style={inputStyle}
                    value={recordVet}
                    onChange={(e) => setRecordVet(e.target.value)}
                    placeholder="Veterinarian's name"
                  />
                )}

                {field(
                  "Medicines",
                  <input
                    style={inputStyle}
                    value={medicines}
                    onChange={(e) => setMedicines(e.target.value)}
                    placeholder="Medicines prescribed by the vet"
                  />
                )}
              </div>

              {field(
                "Treatment",
                <textarea
                  style={inputStyle}
                  rows={2}
                  value={treatment}
                  onChange={(e) => setTreatment(e.target.value)}
                  placeholder="Treatment details"
                />
              )}

              {field(
                "Additional Notes",
                <textarea
                  style={inputStyle}
                  rows={2}
                  value={recordNotes}
                  onChange={(e) => setRecordNotes(e.target.value)}
                  placeholder="Optional notes"
                />
              )}

              <button style={buttonStyle} disabled={loading} type="submit">
                <Plus size={17} />
                {loading ? "Saving..." : "Save Medical Record"}
              </button>
            </form>
          </section>

          <section className="panel" style={{ marginTop: "20px" }}>
            <h2>
              Medical History
              {selectedPet ? ` — ${selectedPet.name}` : ""}
            </h2>

            {medicalRecords.length === 0 ? (
              <p>No medical records found for this pet.</p>
            ) : (
              medicalRecords.map((record) => (
                <div
                  key={record.id}
                  style={{
                    padding: "15px 0",
                    borderBottom: "1px solid #edf1ee",
                  }}
                >
                  <h3>{record.diagnosis}</h3>
                  <p>Visit Date: {formatDate(record.visit_date)}</p>
                  <p>
                    Veterinarian: {record.veterinarian_name || "Not specified"}
                  </p>
                  {record.treatment && <p>Treatment: {record.treatment}</p>}
                  {record.medicines && <p>Medicines: {record.medicines}</p>}
                  {record.notes && <p>Notes: {record.notes}</p>}
                </div>
              ))
            )}
          </section>
        </>
      )}
    </>
  );

  // AI CHAT
  const renderChat = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>VetVision AI Chat</h1>
          <p>Ask questions about pet care, symptoms and animal health.</p>
        </div>
      </div>

      <section
        className="panel"
        style={{
          display: "flex",
          flexDirection: "column",
          minHeight: "450px",
        }}
      >
        <div
          style={{
            background: "#edf6ef",
            borderRadius: "12px",
            padding: "15px",
            marginBottom: "15px",
          }}
        >
          <strong>Welcome to VetVision AI</strong>
          <p style={{ marginBottom: 0 }}>
            You can ask in English or Hinglish. AI guidance is preliminary
            and cannot replace a veterinarian.
          </p>
        </div>

        <div
          style={{
            flex: 1,
            minHeight: "250px",
            maxHeight: "450px",
            overflowY: "auto",
            padding: "5px",
          }}
        >
          {chatMessages.length === 0 && (
            <p style={{ textAlign: "center", padding: "30px 10px" }}>
              Try asking: "My dog is not eating. What should I observe?"
            </p>
          )}

          {chatMessages.map((message, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                justifyContent:
                  message.sender === "user" ? "flex-end" : "flex-start",
                marginBottom: "14px",
              }}
            >
              <div
                style={{
                  maxWidth: "85%",
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  padding: "13px 15px",
                  borderRadius: "12px",
                  background:
                    message.sender === "user" ? "#237c58" : "#f0f4f1",
                  color: message.sender === "user" ? "#fff" : "#263b32",
                }}
              >
                <strong>
                  {message.sender === "user" ? "You" : "VetVision AI"}
                </strong>
                <p style={{ marginBottom: 0 }}>{message.text}</p>
              </div>
            </div>
          ))}

          {chatLoading && <p>VetVision AI is thinking...</p>}
        </div>

        <form
          onSubmit={handleChatSubmit}
          style={{ display: "flex", gap: "10px", marginTop: "15px" }}
        >
          <input
            style={inputStyle}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask about your pet..."
            required
          />

          <button style={buttonStyle} type="submit" disabled={chatLoading}>
            <Send size={17} /> Send
          </button>
        </form>

        <button
          style={{
            ...secondaryButtonStyle,
            marginTop: "12px",
            alignSelf: "flex-start",
          }}
          onClick={() => setChatMessages([])}
        >
          Clear Chat
        </button>
      </section>
    </>
  );

  // FIND VETERINARIAN
  const renderVets = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Find Veterinarian</h1>
          <p>Find nearby veterinary clinics and hospitals.</p>
        </div>
      </div>

      <section className="panel">
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <Stethoscope size={32} />
          <div>
            <h2 style={{ margin: 0 }}>Search Veterinary Clinics</h2>
            <p>Search for veterinary care using your city or area.</p>
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();

            if (!vetLocation.trim()) {
              showNotice("Please enter a city or area.", "error");
              return;
            }

            const query = [
              "veterinarian",
              vetSearch.trim(),
              vetLocation.trim(),
            ]
              .filter(Boolean)
              .join(" ");

            const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

            window.open(url, "_blank", "noopener,noreferrer");
          }}
          style={{ marginTop: "20px" }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "15px",
            }}
          >
            {field(
              "City or Area *",
              <input
                style={inputStyle}
                value={vetLocation}
                onChange={(e) => setVetLocation(e.target.value)}
                placeholder="e.g. Nagpur"
                required
              />
            )}

            {field(
              "Search Preference",
              <select
                style={inputStyle}
                value={vetSearch}
                onChange={(e) => setVetSearch(e.target.value)}
              >
                <option value="">All veterinary clinics</option>
                <option value="emergency veterinary hospital">
                  Emergency veterinary hospital
                </option>
                <option value="pet vaccination clinic">
                  Pet vaccination clinic
                </option>
                <option value="animal skin specialist">
                  Animal skin specialist
                </option>
                <option value="government veterinary hospital">
                  Government veterinary hospital
                </option>
              </select>
            )}
          </div>

          <button style={buttonStyle} type="submit">
            <Search size={17} />
            Search Nearby Clinics
            <ExternalLink size={15} />
          </button>
        </form>

        <div
          style={{
            background: "#edf6ef",
            padding: "15px",
            borderRadius: "10px",
            marginTop: "20px",
          }}
        >
          <MapPin size={19} />
          <p>
            Search results open in Google Maps. Check the clinic's current
            opening hours, contact details and availability before visiting.
          </p>
        </div>
      </section>
    </>
  );

  // SETTINGS
  const renderSettings = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your profile and application preferences.</p>
        </div>
      </div>

      <section className="panel">
        <h2>Profile Information</h2>

        <form onSubmit={handleSettingsSubmit}>
          {field(
            "Full Name",
            <input
              style={inputStyle}
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              required
            />
          )}

          {field(
            "Email Address",
            <input
              style={inputStyle}
              type="email"
              value={profileEmail}
              onChange={(e) => setProfileEmail(e.target.value)}
              required
            />
          )}

          <button style={buttonStyle} type="submit">
            Save Profile
          </button>
        </form>

        <p style={{ marginTop: "15px", fontSize: "13px" }}>
          Note: These profile changes are stored in this browser only.
          Your backend currently does not have an API for updating account
          details.
        </p>
      </section>

      <section className="panel" style={{ marginTop: "20px" }}>
        <h2>Application Information</h2>
        <p>Application: VetVision AI</p>
        <p>Version: 1.0.0</p>
        <p>Signed in as: {user?.email}</p>

        <button
          style={{ ...buttonStyle, background: "#b93838" }}
          onClick={handleLogout}
        >
          <LogOut size={17} /> Sign Out
        </button>
      </section>
    </>
  );

  // SUPPORT TEAM PAGE
  const renderSupport = () => {
    const team = [
      {
        name: "Shrinal Vairagade",
        role: "Project & Support Coordinator",
        initials: "SV",
        emoji: "👩🏻‍💻",
        description: "Helps users navigate VetVision AI and submit support requests.",
      },
      {
        name: "Suhani Kshirsagar",
        role: "User Assistance",
        initials: "SK",
        emoji: "🩺",
        description: "Can help route general questions about using the application.",
      },
      {
        name: "Saniya Hussain",
        role: "Application Support",
        initials: "SH",
        emoji: "🐾",
        description: "Supports questions about pet profiles and health records.",
      },
      {
        name: "Aarti Shahu",
        role: "Support & Coordination",
        initials: "AS",
        emoji: "💚",
        description: "Helps coordinate non-emergency user support requests.",
      },
    ];

    return (
      <>
        <div className="page-heading">
          <div>
            <h1>Support Team</h1>
            <p>Connect with the VetVision AI team or submit a support request.</p>
          </div>
        </div>

        <section className="support-emergency-banner" role="alert">
          <div className="support-emergency-icon"><AlertTriangle size={25} /></div>
          <div className="support-emergency-copy">
            <h2>Is your pet showing emergency symptoms?</h2>
            <p>
              Difficulty breathing, collapse, seizures, heavy bleeding, suspected poisoning,
              or inability to urinate can be emergencies. Do not wait for a support reply.
              Contact an emergency veterinarian or go to the nearest veterinary hospital now.
            </p>
            <div className="support-emergency-actions">
              <button
                type="button"
                className="support-button support-button-danger"
                onClick={() => setCurrentPage("vets")}
              >
                <MapPin size={17} /> Find Veterinary Care
              </button>
              <button
                type="button"
                className="support-button support-button-light"
                onClick={() => {
                  setSupportRiskLevel("Critical / Emergency");
                  setSupportCategory("Urgent pet-health concern");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  showNotice("The form below can record your concern, but it is not an emergency service.", "info");
                }}
              >
                <MessageCircle size={17} /> Record a Concern
              </button>
            </div>
          </div>
        </section>

        <div className="support-section-heading">
          <div>
            <h2>Meet Our Support Team</h2>
            <p>Contact the support team through WhatsApp or by calling the configured support number.</p>
          </div>
        </div>

        <div className="support-team-grid">
          {team.map((member, index) => (
            <article className="support-team-card" key={member.name}>
              <div className={`support-avatar support-avatar-${index + 1}`} aria-hidden="true">
                <span>{member.emoji}</span>
                <small>{member.initials}</small>
              </div>
              <div className="support-team-info">
                <h3>{member.name}</h3>
                <span className="support-team-role">{member.role}</span>
                <p>{member.description}</p>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginTop: "12px",
                }}
              >
                <button
                  type="button"
                  className="support-button support-button-whatsapp"
                  onClick={() => contactSupportWhatsApp(member.name)}
                >
                  <MessageCircle size={17} />
                  WhatsApp
                </button>

                <button
                  type="button"
                  className="support-button support-button-light"
                  onClick={callSupportMember}
                >
                  <Stethoscope size={17} />
                  Call Support
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="support-content-grid">
          <section className="panel support-form-panel">
            <div className="support-panel-heading">
              <div className="support-heading-icon"><Send size={20} /></div>
              <div>
                <h2>Request Support / Consultation</h2>
                <p>Describe your question so the team can understand what you need.</p>
              </div>
            </div>

            <form onSubmit={handleSupportRequest}>
              <div className="support-form-grid">
                <label style={fieldStyle}>
                  <span>Your Name</span>
                  <input style={inputStyle} value={supportName} onChange={(e) => setSupportName(e.target.value)} required placeholder="Enter your name" />
                </label>
                <label style={fieldStyle}>
                  <span>Email Address</span>
                  <input style={inputStyle} type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} required placeholder="you@example.com" />
                </label>
                <label style={fieldStyle}>
                  <span>Pet Name (optional)</span>
                  <input style={inputStyle} value={supportPetName} onChange={(e) => setSupportPetName(e.target.value)} placeholder="Your pet's name" />
                </label>
                <label style={fieldStyle}>
                  <span>Request Type</span>
                  <select style={inputStyle} value={supportCategory} onChange={(e) => setSupportCategory(e.target.value)}>
                    <option>General question</option>
                    <option>App or account help</option>
                    <option>Pet profile or medical record</option>
                    <option>AI health check question</option>
                    <option>Consultation request</option>
                    <option>Urgent pet-health concern</option>
                  </select>
                </label>
                <label style={fieldStyle}>
                  <span>Risk Level</span>
                  <select style={inputStyle} value={supportRiskLevel} onChange={(e) => setSupportRiskLevel(e.target.value)}>
                    <option>Normal</option>
                    <option>High</option>
                    <option>Critical / Emergency</option>
                  </select>
                </label>
              </div>
              <label style={fieldStyle}>
                <span>How can we help?</span>
                <textarea
                  style={{ ...inputStyle, minHeight: "120px", resize: "vertical" }}
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                  required
                  minLength={8}
                  placeholder="Describe your question or concern. For medical emergencies, contact a veterinarian immediately."
                />
              </label>
              <div className="support-form-footer">
                <p><ShieldCheck size={15} /> This demo saves requests only in this browser.</p>
                <button type="submit" style={buttonStyle}><Send size={16} /> Save Support Request</button>
              </div>
            </form>
          </section>

          <section className="panel support-contact-panel">
            <div className="support-panel-heading">
              <div className="support-heading-icon support-heading-icon-green"><HeartPulse size={20} /></div>
              <div>
                <h2>Contact Options</h2>
                <p>Choose the next step based on your concern.</p>
              </div>
            </div>
            <div className="support-contact-option">
              <span className="support-option-symbol support-option-red"><AlertTriangle size={20} /></span>
              <div><strong>Critical / Emergency</strong><p>Go to an emergency veterinary clinic immediately. Do not rely on this form.</p></div>
            </div>
            <div className="support-contact-option">
              <span className="support-option-symbol"><Stethoscope size={20} /></span>
              <div><strong>High risk or worsening symptoms</strong><p>Contact a veterinarian promptly and use Find Veterinary Care.</p></div>
            </div>
            <div className="support-contact-option">
              <span className="support-option-symbol"><MessageCircle size={20} /></span>
              <div><strong>General app help</strong><p>Use the form or configure the team's verified WhatsApp number.</p></div>
            </div>
            <button type="button" className="support-button support-button-light support-full-button" onClick={() => setCurrentPage("vets")}>
              <Stethoscope size={17} /> Open Find Veterinarian
            </button>
          </section>
        </div>

        <section className="panel support-requests-panel">
          <div className="support-section-heading support-requests-heading">
            <div><h2>Saved Support Requests</h2><p>Requests saved on this device: {supportRequests.length}</p></div>
            <span className="support-local-badge">Browser only</span>
          </div>
          {supportRequests.length === 0 ? (
            <div className="support-empty-state"><MessageCircle size={28} /><p>No support requests saved yet.</p></div>
          ) : (
            <div className="support-request-list">
              {supportRequests.map((request) => (
                <article className="support-request-card" key={request.id}>
                  <div className="support-request-topline">
                    <div><h3>{request.category}</h3><span className={`support-risk-badge ${request.riskLevel.toLowerCase().includes("critical") || request.riskLevel === "High" ? "support-risk-high" : "support-risk-normal"}`}>{request.riskLevel}</span></div>
                    <button type="button" className="support-delete-button" onClick={() => removeSupportRequest(request.id)} aria-label={`Remove support request from ${request.name}`}><Trash2 size={16} /></button>
                  </div>
                  <p>{request.message}</p>
                  <div className="support-request-meta"><span>{request.name} · {request.email}</span><span>{request.createdAt}</span></div>
                  {request.petName && <p className="support-pet-label">Pet: {request.petName}</p>}
                  <small>{request.status} — not sent to the backend.</small>
                </article>
              ))}
            </div>
          )}
        </section>
      </>
    );
  };

  // PAGE ROUTER
  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return renderDashboard();

      case "pets":
        return renderPets();

      case "ai":
        return renderAI();

      case "urgency":
        return renderUrgency();

      case "vets":
        return renderVets();

      case "appointments":
        return renderAppointments();

      case "vaccinations":
        return renderVaccinations();

      case "records":
        return renderRecords();

      case "chat":
        return renderChat();

      case "support":
        return renderSupport();

      case "settings":
        return renderSettings();

      default:
        return renderDashboard();
    }
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <PawPrint size={25} />
          </div>

          <div>
            <strong>VetVision</strong>
            <span>AI Veterinary Care</span>
          </div>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${active ? "active" : ""}`}
                onClick={() => setCurrentPage(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div
          style={{
            marginTop: "auto",
            padding: "20px 12px",
            fontSize: "12px",
            opacity: 0.8,
          }}
        >
          <ShieldCheck size={19} />
          <p>Smart care for healthier pets.</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>
              {menuItems.find((item) => item.id === currentPage)?.label}
            </h2>
            <p>Welcome to your pet healthcare dashboard.</p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <button
              type="button"
              title="Refresh data"
              style={secondaryButtonStyle}
              onClick={() => {
                void fetchPets();
                void fetchAppointments();
              }}
            >
              <RefreshCw size={17} />
            </button>

            <Bell size={20} />

            <div>
              <strong>{user.name}</strong>
              <p style={{ margin: 0, fontSize: "12px" }}>Pet Parent</p>
            </div>
          </div>
        </header>

        <div className="content-area">
          {notice && (
            <div
              role="status"
              style={{
                padding: "13px 16px",
                borderRadius: "10px",
                marginBottom: "18px",
                background:
                  notice.type === "error"
                    ? "#fff0f0"
                    : notice.type === "info"
                      ? "#eef5ff"
                      : "#eaf7ed",
                color:
                  notice.type === "error"
                    ? "#a32929"
                    : notice.type === "info"
                      ? "#234f8a"
                      : "#246b3c",
              }}
            >
              {notice.text}
            </div>
          )}

          {renderPage()}
        </div>

        <footer
          style={{
            padding: "18px 25px",
            fontSize: "12px",
            color: "#718078",
            borderTop: "1px solid #e8eee9",
          }}
        >
          VetVision AI · AI guidance is not a substitute for professional
          veterinary care.
        </footer>
      </main>
    </div>
  );
}

export default App;