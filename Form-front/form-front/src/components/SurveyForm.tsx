import { useState, useRef, useEffect, type FormEvent } from "react";
import { t } from "../translations";
import type { Language } from "../translations";
import LocationPicker from "./LocationPicker";
import rideHailingLogo from "../assets/ridehailling1.png";

type LocationCoordinate = {
  lat: number | null;
  lng: number | null;
};

type UserRole =
  | ""
  | "As a Customer (Rider/Ordering Delivery)"
  | "As a Driver/Rider Partner"
  | "Both (Customer and Driver)";

type SurveyPayload = {
  residesInColombo: boolean;
  ageRange: string;
  gender: string;
  primaryOccupation: string;
  userRole: UserRole;
  homeLocation: LocationCoordinate;
  primaryPurpose: string;
  primaryPurposeOther: string;
  frequentTransportMode: string;
  frequentTimeOfDay: string[];
  averageTripCost: string;
  distanceToTransit: string;
  transitRelianceAgreement: string;
  deliveryFrequency: string;
  deliveryTimeOfDay: string[];
  averageDeliveryFee: string;
  customerPreferredApp: string;
  customerPreferredAppOther: string;
  customerMostImportantFactor: string;
  customerMostImportantFactorOther: string;
  averageWaitTime: string;
  customerIssues: string[];
  customerIssuesOther: string;
  driverPreferredPlatform: string;
  driverPreferredPlatformOther: string;
  driverAppPreferenceReasons: string[];
  driverAppPreferenceReasonsOther: string;
  driverOperatingArea: LocationCoordinate;
  averageDailyEarnings: string;
  driverIssues: string[];
  driverIssuesOther: string;
};

const initialPayload: SurveyPayload = {
  residesInColombo: true,
  ageRange: "",
  gender: "",
  primaryOccupation: "",
  userRole: "",
  homeLocation: { lat: null, lng: null },
  primaryPurpose: "",
  primaryPurposeOther: "",
  frequentTransportMode: "",
  frequentTimeOfDay: [],
  averageTripCost: "",
  distanceToTransit: "",
  transitRelianceAgreement: "",
  deliveryFrequency: "",
  deliveryTimeOfDay: [],
  averageDeliveryFee: "",
  customerPreferredApp: "",
  customerPreferredAppOther: "",
  customerMostImportantFactor: "",
  customerMostImportantFactorOther: "",
  averageWaitTime: "",
  customerIssues: [],
  customerIssuesOther: "",
  driverPreferredPlatform: "",
  driverPreferredPlatformOther: "",
  driverAppPreferenceReasons: [],
  driverAppPreferenceReasonsOther: "",
  driverOperatingArea: { lat: null, lng: null },
  averageDailyEarnings: "",
  driverIssues: [],
  driverIssuesOther: "",
};

// --- Options Arrays ---
const ageRanges = [
  "18 - 24 years",
  "25-34 years",
  "35-44 years",
  "45-54 years",
  "55 years and above",
];
const genders = ["Male", "Female", "Prefer not to say"];
const occupations = [
  "Student",
  "Employed - Private Sector",
  "Employed - Public Sector",
  "Self-employed",
  "Unemployed",
];
const userRoles: UserRole[] = [
  "As a Customer (Rider/Ordering Delivery)",
  "As a Driver/Rider Partner",
  "Both (Customer and Driver)",
];
const tripPurposes = [
  "Commuting to work",
  "Commuting to Institute(Campus/School/Class)",
  "Shopping",
  "Medical/Emergency",
  "No specific purpose",
  "Other",
];
const transportModes = [
  "Motorbike",
  "Three-wheeler (Tuk)",
  "Car (Mini/Hatchback)",
  "Car (Sedan)",
  "Van",
];
const timeOfDayOptions = [
  "Morning Peak",
  "Off-Peak Midday",
  "Evening Peak",
  "Night",
  "No specific time",
];
const tripCostRanges = [
  "Less than LKR 500",
  "LKR 501 - LKR 1,000",
  "LKR 1,001- LKR 2,000",
  "More than LKR 2,000",
];

const transitDistanceOptions = [
  "Less than 500m",
  "500m - 1km",
  "1km - 2km",
  "More than 2km",
];
const agreementOptions = [
  "Strongly Agree",
  "Agree",
  "Neutral",
  "Disagree",
  "Strongly Disagree",
];

const deliveryFrequencyOptions = [
  "Daily",
  "Several times a week",
  "Once a week",
  "Rarely",
  "Never",
];
const deliveryTimeOfDayOptions = [
  "Morning/Breakfast",
  "Midday/Lunch",
  "Evening/Dinner",
  "Late Night",
  "No specific time",
];
const deliveryFeeRanges = [
  "Less than LKR 100",
  "LKR 100 – LKR 250",
  "LKR 251 – LKR 400",
  "More than LKR 400",
];

const importantFactors = [
  "Price/Affordability",
  "Fast pickup time",
  "App reliability",
  "Other",
];
const waitTimeRanges = [
  "Less than 5 mins",
  "5-10 mins",
  "10-20 mins",
  "More than 20 mins",
];
const customerIssuesOptions = [
  "High prices or frequent surge pricing",
  "Drivers frequently canceling rides",
  "Long wait times for driver allocation",
  "App glitches or inaccurate GPS routing",
  "Unprofessional driver behavior",
  "Other",
];

const platforms = ["PickMe", "Uber", "HelaGo", "Other"];
const driverAppPreferReasonsOptions = [
  "Higher passenger demand / More frequent ride requests",
  "Lower platform commission rates / Better take-home pay",
  "Better bonus structures and incentive programs",
  "More flexibility (e.g., ability to see destination before accepting)",
  "Better app usability and navigation accuracy",
  "Other",
];
const dailyEarningsRanges = [
  "Less than LKR 3,000",
  "LKR 3,000 – LKR 6,000",
  "LKR 6,001 – LKR 10,000",
  "More than LKR 10,000",
];
const driverIssueOptions = [
  "High platform commission fees",
  "Inaccurate app navigation/routing",
  "Difficult or unresponsive customers",
  "Unfair ratings or account suspensions",
  "High fuel costs impacting profit",
  "Other",
];

// --- Custom Multi-Select Dropdown Component ---
const MultiSelect = ({
  options,
  selectedValues,
  onChange,
  disabled,
  placeholder,
  lang,
}: {
  options: string[];
  selectedValues: string[];
  onChange: (val: string) => void;
  disabled: boolean;
  placeholder?: string;
  lang: Language;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayText =
    selectedValues.length === 0
      ? placeholder || t[lang].select.options
      : selectedValues.length === 1
        ? t[lang].opt[selectedValues[0]] || selectedValues[0]
        : selectedValues.length +
          (lang === "si" ? " අයිතම තෝරා ඇත" : " items selected");
  return (
    <div className="relative mt-2" ref={dropdownRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-4 py-3 text-left text-sm shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${disabled ? "cursor-not-allowed bg-slate-50 opacity-75" : "hover:border-slate-400"}`}
      >
        <span
          className={
            selectedValues.length === 0
              ? "text-slate-500"
              : "text-slate-900 font-medium"
          }
        >
          {displayText}
        </span>
        <svg
          className={`h-5 w-5 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg focus:outline-none">
          {options.map((option) => {
            const isSelected = selectedValues.includes(option);
            return (
              <label
                key={option}
                className={`flex cursor-pointer items-center px-4 py-2.5 text-sm hover:bg-indigo-50 transition-colors ${isSelected ? "bg-indigo-50/50" : ""}`}
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  checked={isSelected}
                  onChange={() => onChange(option)}
                />
                <span
                  className={`ml-3 ${isSelected ? "font-medium text-indigo-900" : "text-slate-700"}`}
                >
                  {t[lang].opt[option] || option}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
};

// --- Main Form Component ---
const SurveyForm = () => {
  const [lang, setLang] = useState<Language>("en");
  const [formData, setFormData] = useState<SurveyPayload>(initialPayload);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const isFormDisabled = formData.residesInColombo === false;
  const locationWrapperClass = isFormDisabled
    ? "pointer-events-none opacity-50"
    : "";
  const showCustomerSections =
    formData.userRole === "As a Customer (Rider/Ordering Delivery)" ||
    formData.userRole === "Both (Customer and Driver)";
  const showDriverSections =
    formData.userRole === "As a Driver/Rider Partner" ||
    formData.userRole === "Both (Customer and Driver)";

  // Validation Logic
  const isBasicInfoValid =
    formData.ageRange !== "" &&
    formData.gender !== "" &&
    formData.primaryOccupation !== "" &&
    formData.userRole !== "";

  const isCustomerValid =
    formData.homeLocation.lat !== null &&
    formData.primaryPurpose !== "" &&
    (formData.primaryPurpose !== "Other" ||
      formData.primaryPurposeOther.trim() !== "") &&
    formData.frequentTransportMode !== "" &&
    formData.frequentTimeOfDay.length > 0 &&
    formData.averageTripCost !== "" &&
    formData.distanceToTransit !== "" &&
    formData.transitRelianceAgreement !== "" &&
    formData.deliveryFrequency !== "" &&
    (formData.deliveryFrequency === "Never" ||
      (formData.deliveryTimeOfDay.length > 0 &&
        formData.averageDeliveryFee !== "")) &&
    formData.customerPreferredApp !== "" &&
    (formData.customerPreferredApp !== "Other" ||
      formData.customerPreferredAppOther.trim() !== "") &&
    formData.customerMostImportantFactor !== "" &&
    (formData.customerMostImportantFactor !== "Other" ||
      formData.customerMostImportantFactorOther.trim() !== "") &&
    formData.averageWaitTime !== "" &&
    formData.customerIssues.length > 0 &&
    (!formData.customerIssues.includes("Other") ||
      formData.customerIssuesOther.trim() !== "");

  const isDriverValid =
    formData.driverPreferredPlatform !== "" &&
    (formData.driverPreferredPlatform !== "Other" ||
      formData.driverPreferredPlatformOther.trim() !== "") &&
    formData.driverAppPreferenceReasons.length > 0 &&
    (!formData.driverAppPreferenceReasons.includes("Other") ||
      formData.driverAppPreferenceReasonsOther.trim() !== "") &&
    formData.driverOperatingArea.lat !== null &&
    formData.averageDailyEarnings !== "" &&
    formData.driverIssues.length > 0 &&
    (!formData.driverIssues.includes("Other") ||
      formData.driverIssuesOther.trim() !== "");

  let isFormValid = formData.residesInColombo && isBasicInfoValid;
  if (showCustomerSections) {
    isFormValid = isFormValid && isCustomerValid;
  }
  if (showDriverSections) {
    isFormValid = isFormValid && isDriverValid;
  }
  if (!formData.residesInColombo) {
    isFormValid = false;
  }

  const handleInputChange = (field: keyof SurveyPayload, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleArrayValue = (
    field:
      | "frequentTimeOfDay"
      | "deliveryTimeOfDay"
      | "customerIssues"
      | "driverAppPreferenceReasons"
      | "driverIssues",
    value: string,
  ) => {
    setFormData((prev) => {
      const current = prev[field];
      const exists = current.includes(value);
      return {
        ...prev,
        [field]: exists
          ? current.filter((item) => item !== value)
          : [...current, value],
      };
    });
  };

  const handleLocationChange = (
    field: "homeLocation" | "driverOperatingArea",
    coords: LocationCoordinate,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: coords }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isFormDisabled || !isFormValid || hasSubmitted) return;

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    // Transform payload to replace "Other" with the custom text and remove temporary fields
    const payloadToSubmit = { ...formData };

    if (payloadToSubmit.deliveryFrequency === "Never") {
      payloadToSubmit.deliveryTimeOfDay = [];
      payloadToSubmit.averageDeliveryFee = "";
    }

    if (
      payloadToSubmit.primaryPurpose === "Other" &&
      payloadToSubmit.primaryPurposeOther
    ) {
      payloadToSubmit.primaryPurpose = payloadToSubmit.primaryPurposeOther;
    }

    if (
      payloadToSubmit.customerPreferredApp === "Other" &&
      payloadToSubmit.customerPreferredAppOther
    ) {
      payloadToSubmit.customerPreferredApp =
        payloadToSubmit.customerPreferredAppOther;
    }

    if (
      payloadToSubmit.customerMostImportantFactor === "Other" &&
      payloadToSubmit.customerMostImportantFactorOther
    ) {
      payloadToSubmit.customerMostImportantFactor =
        payloadToSubmit.customerMostImportantFactorOther;
    }
    if (
      payloadToSubmit.driverPreferredPlatform === "Other" &&
      payloadToSubmit.driverPreferredPlatformOther
    ) {
      payloadToSubmit.driverPreferredPlatform =
        payloadToSubmit.driverPreferredPlatformOther;
    }

    if (
      payloadToSubmit.driverAppPreferenceReasons.includes("Other") &&
      payloadToSubmit.driverAppPreferenceReasonsOther
    ) {
      payloadToSubmit.driverAppPreferenceReasons =
        payloadToSubmit.driverAppPreferenceReasons.map((reason) =>
          reason === "Other"
            ? payloadToSubmit.driverAppPreferenceReasonsOther
            : reason,
        );
    }

    if (
      payloadToSubmit.customerIssues.includes("Other") &&
      payloadToSubmit.customerIssuesOther
    ) {
      payloadToSubmit.customerIssues = payloadToSubmit.customerIssues.map(
        (issue) =>
          issue === "Other" ? payloadToSubmit.customerIssuesOther : issue,
      );
    }
    if (
      payloadToSubmit.driverIssues.includes("Other") &&
      payloadToSubmit.driverIssuesOther
    ) {
      payloadToSubmit.driverIssues = payloadToSubmit.driverIssues.map(
        (issue) =>
          issue === "Other" ? payloadToSubmit.driverIssuesOther : issue,
      );
    }

    // Clean up temporary "Other" text fields
    delete (payloadToSubmit as any).primaryPurposeOther;
    delete (payloadToSubmit as any).customerPreferredAppOther;
    delete (payloadToSubmit as any).customerMostImportantFactorOther;
    delete (payloadToSubmit as any).driverPreferredPlatformOther;
    delete (payloadToSubmit as any).driverAppPreferenceReasonsOther;
    delete (payloadToSubmit as any).customerIssuesOther;
    delete (payloadToSubmit as any).driverIssuesOther;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const backendUrl =
        import.meta.env.VITE_BACKEND_URL ||
        "http://localhost:8080/api/surveys";
      const response = await fetch(backendUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadToSubmit),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Failed to submit survey.");
      }
      setSubmitSuccess(t[lang].common.submitSuccess);
      setHasSubmitted(true);
      setFormData(initialPayload);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        setSubmitError("Request timed out. Please check your connection.");
      } else {
        setSubmitError(
          error instanceof Error ? error.message : t[lang].common.submitError,
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reusable input class for standard selects
  const selectClass =
    "mt-2 w-full appearance-none rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-75";

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-75";

  return (
    <div className="min-h-screen bg-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <img
            src={rideHailingLogo}
            alt="Ride Hailing App"
            className="w-full h-[100px] sm:h-[150px] object-cover"
          />
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <label className="text-sm font-semibold text-slate-900 block mb-3 text-center">
            {t[lang].langSelect}
          </label>
          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-lg border p-3 text-sm font-medium transition-colors ${lang === "en" ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
            >
              {t[lang].en}
            </button>
            <button
              type="button"
              onClick={() => setLang("si")}
              className={`rounded-lg border p-3 text-sm font-medium transition-colors ${lang === "si" ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
            >
              {t[lang].si}
            </button>
          </div>
        </div>

        <div className="mb-8 text-left bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-center mb-6">
            {t[lang].title}
          </h1>
          <div className="space-y-4 text-sm text-slate-700">
            <p>{t[lang].introGreeting}</p>
            <p>{t[lang].introPurpose}</p>
            <p>{t[lang].introGoal}</p>
            <p>
              <strong>{t[lang].privacyTitle}</strong> {t[lang].introPrivacy}
            </p>
            <p>{t[lang].thanks}</p>
          </div>
        </div>

        <form className="space-y-8" onSubmit={handleSubmit}>
          {/* Section 1 */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 border-b border-slate-100 pb-4">
              <h2 className="text-xl font-semibold text-slate-900">
                {t[lang].sections.screening}
              </h2>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold text-slate-900">
                  {t[lang].q.colombo}
                </label>
                <div className="mt-3 grid grid-cols-2 gap-4">
                  <label
                    className={`flex cursor-pointer items-center justify-center rounded-lg border p-4 text-sm font-medium transition-colors ${formData.residesInColombo ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
                  >
                    <input
                      type="radio"
                      className="sr-only"
                      checked={formData.residesInColombo === true}
                      onChange={() =>
                        setFormData((p) => ({ ...p, residesInColombo: true }))
                      }
                    />
                    {t[lang].common.yes}
                  </label>
                  <label
                    className={`flex cursor-pointer items-center justify-center rounded-lg border p-4 text-sm font-medium transition-colors ${!formData.residesInColombo ? "border-rose-600 bg-rose-50 text-rose-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
                  >
                    <input
                      type="radio"
                      className="sr-only"
                      checked={formData.residesInColombo === false}
                      onChange={() =>
                        setFormData((p) => ({ ...p, residesInColombo: false }))
                      }
                    />
                    {t[lang].common.no}
                  </label>
                </div>
                {isFormDisabled && (
                  <p className="mt-3 rounded-lg bg-rose-50 p-4 text-sm text-rose-800 border border-rose-100">
                    {t[lang].sections.screeningWarning}
                  </p>
                )}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-slate-900">
                    {t[lang].q.age}
                  </label>
                  <select
                    className={selectClass}
                    value={formData.ageRange}
                    onChange={(e) =>
                      handleInputChange("ageRange", e.target.value)
                    }
                    disabled={isFormDisabled}
                  >
                    <option value="">{t[lang].select.age}</option>
                    {ageRanges.map((range) => (
                      <option key={range} value={range}>
                        {t[lang].opt[range] || range}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-900">
                    {t[lang].q.gender}
                  </label>
                  <select
                    className={selectClass}
                    value={formData.gender}
                    onChange={(e) =>
                      handleInputChange("gender", e.target.value)
                    }
                    disabled={isFormDisabled}
                  >
                    <option value="">{t[lang].select.gender}</option>
                    {genders.map((option) => (
                      <option key={option} value={option}>
                        {t[lang].opt[option] || option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-900">
                    {t[lang].q.occupation}
                  </label>
                  <select
                    className={selectClass}
                    value={formData.primaryOccupation}
                    onChange={(e) =>
                      handleInputChange("primaryOccupation", e.target.value)
                    }
                    disabled={isFormDisabled}
                  >
                    <option value="">{t[lang].select.occupation}</option>
                    {occupations.map((option) => (
                      <option key={option} value={option}>
                        {t[lang].opt[option] || option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-900">
                    {t[lang].q.role}
                  </label>
                  <select
                    className={selectClass}
                    value={formData.userRole}
                    onChange={(e) =>
                      handleInputChange("userRole", e.target.value)
                    }
                    disabled={isFormDisabled}
                  >
                    <option value="">{t[lang].select.role}</option>
                    {userRoles.map((role) => (
                      <option key={role} value={role}>
                        {t[lang].opt[role] || role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Customer Sections */}
          {showCustomerSections && !isFormDisabled && (
            <>
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 border-b border-slate-100 pb-4">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {t[lang].sections.customerTrip}
                  </h2>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-semibold text-slate-900">
                      {t[lang].q.home}
                    </label>
                    <div
                      className={`mt-2 overflow-hidden rounded-lg border border-slate-300 ${locationWrapperClass}`}
                    >
                      <LocationPicker
                        onLocationSelect={(coords) =>
                          handleLocationChange("homeLocation", coords)
                        }
                      />
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label className="text-sm font-semibold text-slate-900">
                        {t[lang].q.purpose}
                      </label>
                      <select
                        className={selectClass}
                        value={formData.primaryPurpose}
                        onChange={(e) =>
                          handleInputChange("primaryPurpose", e.target.value)
                        }
                        disabled={isFormDisabled}
                      >
                        <option value="">{t[lang].select.purpose}</option>
                        {tripPurposes.map((o: string) => (
                          <option key={o} value={o}>
                            {t[lang].opt[o] || o}
                          </option>
                        ))}
                      </select>
                      {formData.primaryPurpose === "Other" && (
                        <input
                          type="text"
                          placeholder={t[lang].select.other || "Please specify"}
                          className={inputClass}
                          value={formData.primaryPurposeOther}
                          onChange={(e) =>
                            handleInputChange(
                              "primaryPurposeOther",
                              e.target.value,
                            )
                          }
                          disabled={isFormDisabled}
                        />
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-slate-900">
                        {t[lang].q.mode}
                      </label>
                      <select
                        className={selectClass}
                        value={formData.frequentTransportMode}
                        onChange={(e) =>
                          handleInputChange(
                            "frequentTransportMode",
                            e.target.value,
                          )
                        }
                        disabled={isFormDisabled}
                      >
                        <option value="">{t[lang].select.mode}</option>
                        {transportModes.map((o) => (
                          <option key={o} value={o}>
                            {t[lang].opt[o] || o}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-900">
                      {t[lang].q.time}
                    </label>
                    <MultiSelect
                      lang={lang}
                      options={timeOfDayOptions}
                      selectedValues={formData.frequentTimeOfDay}
                      onChange={(val) =>
                        toggleArrayValue("frequentTimeOfDay", val)
                      }
                      disabled={isFormDisabled}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-900">
                      {t[lang].q.cost}
                    </label>
                    <select
                      className={selectClass}
                      value={formData.averageTripCost}
                      onChange={(e) =>
                        handleInputChange("averageTripCost", e.target.value)
                      }
                      disabled={isFormDisabled}
                    >
                      <option value="">{t[lang].select.cost}</option>
                      {tripCostRanges.map((o) => (
                        <option key={o} value={o}>
                          {t[lang].opt[o] || o}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 border-b border-slate-100 pb-4">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {t[lang].sections.customerPublicTransit ||
                      "{t[lang].sections.customerPublicTransit}"}
                  </h2>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-semibold text-slate-900">
                      {t[lang].q.distance}
                    </label>
                    <select
                      className={selectClass}
                      value={formData.distanceToTransit}
                      onChange={(e) =>
                        handleInputChange("distanceToTransit", e.target.value)
                      }
                      disabled={isFormDisabled}
                    >
                      <option value="">{t[lang].select.distance}</option>
                      {transitDistanceOptions.map((o) => (
                        <option key={o} value={o}>
                          {t[lang].opt[o] || o}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-900">
                      {t[lang].q.reliance}
                    </label>
                    <select
                      className={selectClass}
                      value={formData.transitRelianceAgreement}
                      onChange={(e) =>
                        handleInputChange(
                          "transitRelianceAgreement",
                          e.target.value,
                        )
                      }
                      disabled={isFormDisabled}
                    >
                      <option value="">{t[lang].select.reliance}</option>
                      {agreementOptions.map((o) => (
                        <option key={o} value={o}>
                          {t[lang].opt[o] || o}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 border-b border-slate-100 pb-4">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {t[lang].sections.customerDelivery}
                  </h2>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-semibold text-slate-900">
                      {t[lang].q.dFreq}
                    </label>
                    <select
                      className={selectClass}
                      value={formData.deliveryFrequency}
                      onChange={(e) =>
                        handleInputChange("deliveryFrequency", e.target.value)
                      }
                      disabled={isFormDisabled}
                    >
                      <option value="">{t[lang].select.freq}</option>
                      {deliveryFrequencyOptions.map((o) => (
                        <option key={o} value={o}>
                          {t[lang].opt[o] || o}
                        </option>
                      ))}
                    </select>
                  </div>
                  {formData.deliveryFrequency !== "Never" && (
                    <>
                      <div>
                        <label className="text-sm font-semibold text-slate-900">
                          {t[lang].q.dTime}
                        </label>
                        <MultiSelect
                          lang={lang}
                          options={deliveryTimeOfDayOptions}
                          selectedValues={formData.deliveryTimeOfDay}
                          onChange={(val) =>
                            toggleArrayValue("deliveryTimeOfDay", val)
                          }
                          disabled={isFormDisabled}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-slate-900">
                          {t[lang].q.dFee}
                        </label>
                        <select
                          className={selectClass}
                          value={formData.averageDeliveryFee}
                          onChange={(e) =>
                            handleInputChange(
                              "averageDeliveryFee",
                              e.target.value,
                            )
                          }
                          disabled={isFormDisabled}
                        >
                          <option value="">{t[lang].select.fee}</option>
                          {deliveryFeeRanges.map((o) => (
                            <option key={o} value={o}>
                              {t[lang].opt[o] || o}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 border-b border-slate-100 pb-4">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {t[lang].sections.customerApp}
                  </h2>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-semibold text-slate-900">
                      {t[lang].q.cApp}
                    </label>
                    <select
                      className={selectClass}
                      value={formData.customerPreferredApp}
                      onChange={(e) =>
                        handleInputChange(
                          "customerPreferredApp",
                          e.target.value,
                        )
                      }
                      disabled={isFormDisabled}
                    >
                      <option value="">{t[lang].select.platform}</option>
                      {platforms.map((o) => (
                        <option key={o} value={o}>
                          {t[lang].opt[o] || o}
                        </option>
                      ))}
                    </select>
                    {formData.customerPreferredApp === "Other" && (
                      <input
                        type="text"
                        placeholder="Please specify"
                        className={inputClass}
                        value={formData.customerPreferredAppOther}
                        onChange={(e) =>
                          handleInputChange(
                            "customerPreferredAppOther",
                            e.target.value,
                          )
                        }
                        disabled={isFormDisabled}
                      />
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-900">
                      {t[lang].q.cFactor}
                    </label>
                    <select
                      className={selectClass}
                      value={formData.customerMostImportantFactor}
                      onChange={(e) =>
                        handleInputChange(
                          "customerMostImportantFactor",
                          e.target.value,
                        )
                      }
                      disabled={isFormDisabled}
                    >
                      <option value="">{t[lang].select.factor}</option>
                      {importantFactors.map((o) => (
                        <option key={o} value={o}>
                          {t[lang].opt[o] || o}
                        </option>
                      ))}
                    </select>
                    {formData.customerMostImportantFactor === "Other" && (
                      <input
                        type="text"
                        placeholder="Please specify"
                        className={inputClass}
                        value={formData.customerMostImportantFactorOther}
                        onChange={(e) =>
                          handleInputChange(
                            "customerMostImportantFactorOther",
                            e.target.value,
                          )
                        }
                        disabled={isFormDisabled}
                      />
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-900">
                      {t[lang].q.cWait}
                    </label>
                    <select
                      className={selectClass}
                      value={formData.averageWaitTime}
                      onChange={(e) =>
                        handleInputChange("averageWaitTime", e.target.value)
                      }
                      disabled={isFormDisabled}
                    >
                      <option value="">
                        {t[lang].select.time || "Select time..."}
                      </option>
                      {waitTimeRanges.map((o) => (
                        <option key={o} value={o}>
                          {t[lang].opt[o] || o}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-900">
                      {t[lang].q.cIssues}
                    </label>
                    <MultiSelect
                      lang={lang}
                      options={customerIssuesOptions}
                      selectedValues={formData.customerIssues}
                      onChange={(val) =>
                        toggleArrayValue("customerIssues", val)
                      }
                      disabled={isFormDisabled}
                    />
                    {formData.customerIssues.includes("Other") && (
                      <input
                        type="text"
                        placeholder="Please specify"
                        className={inputClass}
                        value={formData.customerIssuesOther}
                        onChange={(e) =>
                          handleInputChange(
                            "customerIssuesOther",
                            e.target.value,
                          )
                        }
                        disabled={isFormDisabled}
                      />
                    )}
                  </div>
                </div>
              </section>
            </>
          )}

          {/* Driver Sections */}
          {showDriverSections && !isFormDisabled && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 border-l-4 border-l-indigo-500">
              <div className="mb-6 border-b border-slate-100 pb-4">
                <h2 className="text-xl font-semibold text-slate-900">
                  {t[lang].sections.driverApp}
                </h2>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-semibold text-slate-900">
                    {t[lang].q.drPlatform}
                  </label>
                  <select
                    className={selectClass}
                    value={formData.driverPreferredPlatform}
                    onChange={(e) =>
                      handleInputChange(
                        "driverPreferredPlatform",
                        e.target.value,
                      )
                    }
                    disabled={isFormDisabled}
                  >
                    <option value="">{t[lang].select.platform}</option>
                    {platforms.map((o) => (
                      <option key={o} value={o}>
                        {t[lang].opt[o] || o}
                      </option>
                    ))}
                  </select>
                  {formData.driverPreferredPlatform === "Other" && (
                    <input
                      type="text"
                      placeholder="Please specify"
                      className={inputClass}
                      value={formData.driverPreferredPlatformOther}
                      onChange={(e) =>
                        handleInputChange(
                          "driverPreferredPlatformOther",
                          e.target.value,
                        )
                      }
                      disabled={isFormDisabled}
                    />
                  )}
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-900">
                    {t[lang].q.drReason}
                  </label>
                  <MultiSelect
                    lang={lang}
                    options={driverAppPreferReasonsOptions}
                    selectedValues={formData.driverAppPreferenceReasons}
                    onChange={(val) =>
                      toggleArrayValue("driverAppPreferenceReasons", val)
                    }
                    disabled={isFormDisabled}
                  />
                  {formData.driverAppPreferenceReasons.includes("Other") && (
                    <input
                      type="text"
                      placeholder="Please specify"
                      className={inputClass}
                      value={formData.driverAppPreferenceReasonsOther}
                      onChange={(e) =>
                        handleInputChange(
                          "driverAppPreferenceReasonsOther",
                          e.target.value,
                        )
                      }
                      disabled={isFormDisabled}
                    />
                  )}
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-900">
                    {t[lang].q.drArea}
                  </label>
                  <div
                    className={`mt-2 overflow-hidden rounded-lg border border-slate-300 ${locationWrapperClass}`}
                  >
                    <LocationPicker
                      onLocationSelect={(coords) =>
                        handleLocationChange("driverOperatingArea", coords)
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-900">
                    {t[lang].q.drEarnings}
                  </label>
                  <select
                    className={selectClass}
                    value={formData.averageDailyEarnings}
                    onChange={(e) =>
                      handleInputChange("averageDailyEarnings", e.target.value)
                    }
                    disabled={isFormDisabled}
                  >
                    <option value="">{t[lang].select.earnings}</option>
                    {dailyEarningsRanges.map((o) => (
                      <option key={o} value={o}>
                        {t[lang].opt[o] || o}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-900">
                    {t[lang].q.drIssues}
                  </label>
                  <MultiSelect
                    lang={lang}
                    options={driverIssueOptions}
                    selectedValues={formData.driverIssues}
                    onChange={(val) => toggleArrayValue("driverIssues", val)}
                    disabled={isFormDisabled}
                  />
                  {formData.driverIssues.includes("Other") && (
                    <input
                      type="text"
                      placeholder="Please specify"
                      className={inputClass}
                      value={formData.driverIssuesOther}
                      onChange={(e) =>
                        handleInputChange("driverIssuesOther", e.target.value)
                      }
                      disabled={isFormDisabled}
                    />
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Submit Section */}
          <section className="rounded-2xl bg-slate-900 p-6 shadow-lg sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {t[lang].common.submitReady}
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  {t[lang].common.submitNote}
                </p>
                {!isFormValid && !hasSubmitted && !isFormDisabled && (
                  <p className="text-sm text-rose-400 mt-2 font-medium">
                    {t[lang].common.submitValidation}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={
                  isSubmitting || isFormDisabled || !isFormValid || hasSubmitted
                }
                className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-500 px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
              >
                {isSubmitting
                  ? t[lang].common.submitting
                  : hasSubmitted
                    ? t[lang].common.submitted
                    : t[lang].common.submit}
              </button>
            </div>

            {submitSuccess && (
              <div className="mt-6 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-4 text-sm text-emerald-400">
                {submitSuccess}
              </div>
            )}
            {submitError && (
              <div className="mt-6 rounded-lg bg-rose-500/10 border border-rose-500/20 p-4 text-sm text-rose-400">
                {submitError}
              </div>
            )}
          </section>
        </form>
      </div>
    </div>
  );
};

export default SurveyForm;
