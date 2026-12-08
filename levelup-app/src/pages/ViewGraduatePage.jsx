import { useEffect, useState } from "react";
// useParams reads the :graduateId part of the URL (/graduates/123...).
import { Link, useParams } from "react-router";
import PageHeading from "../components/layout/PageHeading.jsx";
import { paths } from "../routes/paths.js";
import { graduateService } from "../services/graduateService.js";
import { formatDate } from "../utils/date.js";

/** One labelled value: a small gold label with the value underneath. */
function Detail({ label, children, className = "" }) {
  return (
    <div className={className}>
      <p className="text-sm font-extrabold uppercase tracking-widest text-solar-gold">{label}</p>
      <p className="mt-1 break-all text-lg md:text-xl">{children}</p>
    </div>
  );
}

/**
 * Shows one graduate's details. Connects to: GET /api/graduates/{id}
 * Design: levelup-designs/{desktop,mobile}/view_graduate_page.png
 */
function ViewGraduatePage() {
  const { graduateId } = useParams();
  const [graduate, setGraduate] = useState(null);
  // "loading" | "ready" | "notFound" | "error" decides which screen is shown.
  const [status, setStatus] = useState("loading");
  // Changing this number makes the loading effect run again (used by "Try again").
  const [reloadKey, setReloadKey] = useState(0);

  // Load the graduate when the page opens (and again on "Try again").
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

  return (
    <section className="px-6 pb-16 pt-10 md:px-16">
      <PageHeading title="View Graduate Details" />

      <div className="mt-10 md:mt-14">
        {status === "loading" && (
          <p role="status" className="text-pixel text-xl">
            Loading graduate...
          </p>
        )}

        {status === "notFound" && (
          <div role="alert" className="flex flex-col items-start gap-4">
            <p className="text-pixel text-xl text-rocket-red">This graduate could not be found.</p>
            <Link
              to={paths.graduates}
              className="text-pixel rounded-full border border-solar-gold px-6 py-1.5 text-lg text-solar-gold transition-colors duration-200 hover:bg-solar-gold hover:text-black-hole"
            >
              Back to the list
            </Link>
          </div>
        )}

        {status === "error" && (
          <div role="alert" className="flex flex-col items-start gap-4">
            <p className="text-pixel text-xl text-rocket-red">Could not load this graduate.</p>
            <button
              type="button"
              onClick={handleRetry}
              className="text-pixel cursor-pointer rounded-full border border-solar-gold px-6 py-1.5 text-lg text-solar-gold transition-colors duration-200 hover:bg-solar-gold hover:text-black-hole"
            >
              Try again
            </button>
          </div>
        )}

        {status === "ready" && graduate && (
          <div className="fade-up">
            {/* Full name in the light green bar: first name bold, surname regular. */}
            <p className="rounded-lg bg-orbit-green px-4 py-3 text-lg text-black-hole md:text-xl">
              <span className="font-extrabold">{graduate.firstName}</span> {graduate.lastName}
            </p>

            {/* Phone, email and age. Mobile: phone | age on one row, email below. Desktop: all three in a row. */}
            <div className="mt-8 grid grid-cols-2 gap-y-6 border-b border-stardust pb-6 md:flex md:gap-0">
              <Detail label="Phone number" className="order-1 md:pr-10">
                {graduate.phoneNumber}
              </Detail>
              <Detail label="Email address" className="order-3 col-span-2 border-t border-stardust pt-6 md:order-2 md:col-span-1 md:border-l md:border-t-0 md:px-10 md:pt-0">
                {graduate.emailAddress}
              </Detail>
              <Detail label="Age" className="order-2 border-l border-stardust pl-6 md:order-3 md:px-10">
                {graduate.age}
              </Detail>
            </div>

            {/* Dates, formatted MM.DD.YYYY. dateEdited is null until the first edit. */}
            <div className="mt-6 flex">
              <Detail label="Date created" className="pr-10">
                {formatDate(graduate.dateCreated)}
              </Detail>
              <Detail label="Last edited" className="border-l border-stardust pl-10">
                {graduate.dateEdited ? formatDate(graduate.dateEdited) : "Not edited yet"}
              </Detail>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default ViewGraduatePage;