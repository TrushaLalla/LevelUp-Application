import { useEffect, useState } from "react";
// useParams reads the :graduateId part of the URL, useNavigate sends the user to another page from code.
import { Link, useNavigate, useParams } from "react-router";
import GraduateForm from "../components/graduates/GraduateForm.jsx";
import PageHeading from "../components/layout/PageHeading.jsx";
import { paths } from "../routes/paths.js";
import { graduateService } from "../services/graduateService.js";

// Shared look for the outlined gold buttons used in the error screens.
const goldButton =
  "text-pixel cursor-pointer rounded-full border border-solar-gold px-6 py-1.5 text-lg text-solar-gold transition-colors duration-200 hover:bg-solar-gold hover:text-black-hole";

/**
 * Form for editing a graduate. Connects to: GET /api/graduates/{id} (to pre-fill) and PUT /api/graduates/{id}
 * Design: levelup-designs/{desktop,mobile}/update_graduate_page.png
 */
function UpdateGraduatePage() {
  const { graduateId } = useParams();
  const navigate = useNavigate();
  const [graduate, setGraduate] = useState(null);
  // "loading" | "ready" | "notFound" | "error" decides which screen is shown.
  const [status, setStatus] = useState("loading");
  // Changing this number makes the loading effect run again (used by "Try again").
  const [reloadKey, setReloadKey] = useState(0);

  // Load the graduate's current details when the page opens (and again on "Try again").
  useEffect(() => {
    // Stops a late response from updating the page after we've left it.
    let ignore = false;

    async function load() {
      try {
        const data = await graduateService.getById(graduateId);
        if (!ignore) {
          setGraduate(data);
          setStatus("ready");
        }
      } catch (error) {
        // 404 = no such graduate (or it was deleted). Anything else is a real failure.
        if (!ignore) setStatus(error.status === 404 ? "notFound" : "error");
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [graduateId, reloadKey]);

  function handleRetry() {
    setStatus("loading");
    setReloadKey((key) => key + 1);
  }

  // Called by the form once its checks pass. If the API rejects it, the error goes back to the form.
  async function handleSubmit(values) {
    await graduateService.update(graduateId, values);
    // Success: show the graduate's details, where "Last edited" now has a date.
    navigate(paths.viewGraduate(graduateId));
  }

  return (
    <section className="px-6 pb-16 pt-10 md:px-16">
      <PageHeading title="Update Graduate" />

      <div className="mt-10 md:mt-14">
        {status === "loading" && (
          <p role="status" className="text-pixel text-xl">
            Loading graduate...
          </p>
        )}

        {status === "notFound" && (
          <div role="alert" className="flex flex-col items-start gap-4">
            <p className="text-pixel text-xl text-rocket-red">This graduate could not be found.</p>
            <Link to={paths.graduates} className={goldButton}>
              Back to the list
            </Link>
          </div>
        )}

        {status === "error" && (
          <div role="alert" className="flex flex-col items-start gap-4">
            <p className="text-pixel text-xl text-rocket-red">Could not load this graduate.</p>
            <button type="button" onClick={handleRetry} className={goldButton}>
              Try again
            </button>
          </div>
        )}

        {/* The form only appears once the data has arrived, because it takes its starting values
            when it first appears. dateOfBirth is already "YYYY-MM-DD", which is what the date input wants. */}
        {status === "ready" && graduate && (
          <GraduateForm
            initialValues={{
              firstName: graduate.firstName,
              lastName: graduate.lastName,
              phoneNumber: graduate.phoneNumber,
              emailAddress: graduate.emailAddress,
              dateOfBirth: graduate.dateOfBirth,
            }}
            submitLabel="Update graduate"
            submittingLabel="Updating..."
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </section>
  );
}

export default UpdateGraduatePage;