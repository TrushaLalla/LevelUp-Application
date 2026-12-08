import { useState } from "react";
import { ApiError } from "../../services/apiClient.js";
import { getTodayIso, getYesterdayIso } from "../../utils/date.js";

// The five fields, in the order the design shows them.
const fieldNames = ["firstName", "lastName", "phoneNumber", "emailAddress", "dateOfBirth"];

// Something@something.something with no spaces. The API does the thorough check.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The same rules the API enforces, so most mistakes are caught before any request is sent.
function validate(values) {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = "Name is required.";
  if (!values.lastName.trim()) errors.lastName = "Surname is required.";
  if (!values.phoneNumber.trim()) errors.phoneNumber = "Phone number is required.";
  if (!emailPattern.test(values.emailAddress.trim())) errors.emailAddress = "Enter a valid email address.";
  if (!values.dateOfBirth) errors.dateOfBirth = "Date of birth is required.";
  else if (values.dateOfBirth >= getTodayIso()) errors.dateOfBirth = "Date of birth must be before today.";
  return errors;
}

// Turns the API's 400 response ({ errors: { firstName: ["..."] } }) into per-field messages.
// Anything that doesn't match one of our fields goes into "general".
function readServerErrors(body) {
  const fieldErrors = {};
  const general = [];
  for (const [key, messages] of Object.entries(body?.errors ?? {})) {
    const cleanKey = key.replace(/^\$\./, "").toLowerCase();
    const field = fieldNames.find((name) => name.toLowerCase() === cleanKey);
    if (field) fieldErrors[field] = messages[0];
    else general.push(messages[0]);
  }
  return { fieldErrors, general: general[0] ?? "" };
}

/** One labelled input with its error message underneath. Defined outside the form so typing never loses focus. */
function FormField({ label, name, type = "text", value, onChange, error, ...inputProps }) {
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-extrabold uppercase tracking-widest text-solar-gold">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        // Lets screen readers know the field is invalid and which message explains it.
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : undefined}
        // Underline-only input like the design. The line turns gold on focus and red when invalid.
        className={`border-b-2 bg-transparent py-3 text-lg outline-none transition-colors duration-200 ${
          error ? "border-rocket-red" : "border-stardust focus:border-solar-gold"
        }`}
        {...inputProps}
      />
      {/* A fixed-height slot, so the layout doesn't jump when a message appears. */}
      <div className="min-h-5">
        {error && (
          <p id={errorId} role="alert" className="text-sm text-rocket-red">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * The graduate form used by both Create and Update.
 * Props: initialValues (the five fields), submitLabel / submittingLabel (button text),
 * onSubmit(values) (async: calls the API; throwing an error shows it in the form).
 */
function GraduateForm({ initialValues, submitLabel, submittingLabel, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Updates the one field being typed in, and clears its error message.
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    // Stop the browser reloading the page.
    event.preventDefault();
    setGeneralError("");

    // 1. Check the form here first.
    const foundErrors = validate(values);
    setErrors(foundErrors);
    const firstInvalid = fieldNames.find((name) => foundErrors[name]);
    if (firstInvalid) {
      // Move the cursor to the first problem so keyboard and screen reader users land on it.
      event.currentTarget.elements.namedItem(firstInvalid)?.focus();
      return;
    }

    // 2. Send it. The API still has the final say on every rule.
    setSubmitting(true);
    try {
      await onSubmit({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        phoneNumber: values.phoneNumber.trim(),
        emailAddress: values.emailAddress.trim(),
        dateOfBirth: values.dateOfBirth,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        // The API rejected the data: show its messages under the right fields.
        const { fieldErrors, general } = readServerErrors(error.body);
        setErrors(fieldErrors);
        setGeneralError(general || (Object.keys(fieldErrors).length ? "" : "Please check the details and try again."));
      } else if (error instanceof ApiError && error.status === 404) {
        setGeneralError("This graduate no longer exists.");
      } else {
        // Network down, API stopped, server error...
        setGeneralError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    // noValidate turns off the browser's own pop-up messages, so ours are shown instead.
    <form onSubmit={handleSubmit} noValidate className="grid gap-x-16 md:grid-cols-2">
      <FormField label="Name" name="firstName" value={values.firstName} onChange={handleChange} error={errors.firstName} autoComplete="given-name" />
      <FormField label="Surname" name="lastName" value={values.lastName} onChange={handleChange} error={errors.lastName} autoComplete="family-name" />
      <FormField label="Phone number" name="phoneNumber" type="tel" value={values.phoneNumber} onChange={handleChange} error={errors.phoneNumber} autoComplete="tel" />
      <FormField label="Email address" name="emailAddress" type="email" value={values.emailAddress} onChange={handleChange} error={errors.emailAddress} autoComplete="email" />
      {/* "max" stops the date picker offering today or any future date. */}
      <FormField label="Date of birth" name="dateOfBirth" type="date" value={values.dateOfBirth} onChange={handleChange} error={errors.dateOfBirth} max={getYesterdayIso()} />

      {/* Bottom right on desktop (next to Date of birth), centred under the fields on mobile. */}
      <div className="flex flex-col items-center gap-3 pt-4 md:items-end md:justify-end md:pb-6 md:pt-0">
        {generalError && (
          <p role="alert" className="text-sm text-rocket-red">
            {generalError}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="text-pixel group inline-flex items-center justify-center gap-4 rounded-full bg-rocket-red px-8 py-3 text-2xl text-orbit-green transition duration-200 hover:scale-105 hover:brightness-110 active:scale-95 disabled:cursor-wait disabled:opacity-60"
        >
          {submitting ? submittingLabel : submitLabel}
          <img
            src="/assets/icons/rocket_white.webp"
            alt=""
            className="h-6 w-auto transition-transform duration-200 group-hover:translate-x-1"
          />
        </button>
      </div>
    </form>
  );
}

export default GraduateForm;