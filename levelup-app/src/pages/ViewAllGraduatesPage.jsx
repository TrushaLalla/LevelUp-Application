import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import DeleteGraduateDialog from "../components/graduates/DeleteGraduateDialog.jsx";
import { paths } from "../routes/paths.js";
import { graduateService } from "../services/graduateService.js";
import { getCurrentYear } from "../utils/date.js";

// Shared look for the three outlined pill buttons in each row.
const buttonBase =
  "text-pixel cursor-pointer rounded-full border px-6 py-1.5 text-center text-sm transition-colors duration-200";
const viewButton = `${buttonBase} border-solar-gold text-solar-gold hover:bg-solar-gold hover:text-black-hole`;
const updateButton = `${buttonBase} border-alien-green text-alien-green hover:bg-alien-green hover:text-black-hole`;
const deleteButton = `${buttonBase} border-rocket-red text-rocket-red hover:bg-rocket-red hover:text-orbit-green`;

// Column layout: name | contact | actions on desktop, name | actions on mobile (contact is hidden).
const rowGrid = "grid grid-cols-[1fr_9rem] items-center gap-4 px-4 md:grid-cols-[1.3fr_1.3fr_26rem] md:px-6";

// What each sortable column sorts by.
const sortValues = {
  name: (graduate) => `${graduate.firstName} ${graduate.lastName}`,
  contact: (graduate) => graduate.emailAddress ?? "",
};

/**
 * Lists every graduate. Connects to: GET /api/graduates
 * Design: levelup-designs/{desktop,mobile}/view_all_graduates_page.png
 * Deleting is done from this page with a confirmation popup, which connects to: DELETE /api/graduates/{id}
 */
function ViewAllGraduatesPage() {
  const [graduates, setGraduates] = useState([]);
  // "loading" | "ready" | "error" decides which of the screens below is shown.
  const [status, setStatus] = useState("loading");
  // Changing this number makes the loading effect run again (used by "Try again").
  const [reloadKey, setReloadKey] = useState(0);
  // Which column is sorted and which way. key null = the order the API sent.
  const [sort, setSort] = useState({ key: null, direction: "asc" });
  // The graduate waiting in the delete popup (null = popup closed).
  const [graduateToDelete, setGraduateToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Load the graduates from the API when the page opens (and again on "Try again").
  useEffect(() => {
    // Stops a late response from updating the page after we've left it.
    let ignore = false;

    async function load() {
      try {
        const data = await graduateService.getAll();
        if (!ignore) {
          setGraduates(data);
          setStatus("ready");
        }
      } catch {
        if (!ignore) setStatus("error");
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setStatus("loading");
    setReloadKey((key) => key + 1);
  }

  // Clicking a column's icon sorts by it; clicking again flips the direction.
  function toggleSort(key) {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: "asc" },
    );
  }

  // The list in display order. useMemo avoids re-sorting unless the data or sort changes.
  const sortedGraduates = useMemo(() => {
    if (!sort.key) return graduates;
    const getValue = sortValues[sort.key];
    const sorted = [...graduates].sort((a, b) =>
      getValue(a).localeCompare(getValue(b), undefined, { sensitivity: "base" }),
    );
    return sort.direction === "asc" ? sorted : sorted.reverse();
  }, [graduates, sort]);

  function openDeleteDialog(graduate) {
    setDeleteError("");
    setGraduateToDelete(graduate);
  }

  function closeDeleteDialog() {
    setGraduateToDelete(null);
    setDeleteError("");
  }

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await graduateService.delete(graduateToDelete.graduateId);
      // Remove the row straight away so the page matches the API without another request.
      setGraduates((current) => current.filter((g) => g.graduateId !== graduateToDelete.graduateId));
      setGraduateToDelete(null);
    } catch (error) {
      if (error.status === 404) {
        // Already gone (deleted somewhere else), so just drop it from the list.
        setGraduates((current) => current.filter((g) => g.graduateId !== graduateToDelete.graduateId));
        setGraduateToDelete(null);
      } else {
        setDeleteError("Could not delete this graduate. Please try again.");
      }
    } finally {
      setDeleting(false);
    }
  }

  // A header cell with a sort button: label plus the rocket icon, which turns with the direction.
  function SortHeader({ sortKey, label }) {
    const active = sort.key === sortKey;
    return (
      <button
        type="button"
        onClick={() => toggleSort(sortKey)}
        aria-label={`Sort by ${label}`}
        className="text-pixel flex cursor-pointer items-center gap-3 text-left text-sm md:text-lg"
      >
        {label}
        <img
          src="/assets/icons/rocket_black.webp"
          alt=""
          className={`h-5 w-auto transition-transform duration-300 ${
            active ? (sort.direction === "asc" ? "-rotate-90" : "rotate-90") : ""
          }`}
        />
      </button>
    );
  }

  return (
    <section className="px-6 pb-16 pt-10 md:px-16">
      <p className="fade-up text-lg">Level Up {getCurrentYear()}</p>

      {/* Heading plus the retro stripes running off the right edge of the screen. */}
      <div className="fade-up flex items-center gap-6">
        <h1 className="text-4xl md:text-7xl">Graduate List</h1>
        <div aria-hidden="true" className="retro-stripes -mr-6 h-8 flex-1 md:-mr-16 md:h-14" />
      </div>

      <div className="mt-10 md:mt-14">
        {status === "loading" && (
          <p role="status" className="text-pixel text-xl">
            Loading graduates...
          </p>
        )}

        {status === "error" && (
          <div role="alert" className="flex flex-col items-start gap-4">
            <p className="text-pixel text-xl text-rocket-red">Could not load the graduates.</p>
            <button type="button" onClick={handleRetry} className={`${viewButton} text-lg`}>
              Try again
            </button>
          </div>
        )}

        {status === "ready" && graduates.length === 0 && (
          <div className="flex flex-col items-start gap-4">
            <p className="text-pixel text-xl">No graduates yet.</p>
            <Link to={paths.createGraduate} className={`${updateButton} text-lg`}>
              Create the first one
            </Link>
          </div>
        )}

        {status === "ready" && graduates.length > 0 && (
          <div className="overflow-hidden rounded-sm border border-stardust">
            {/* Header row: light green bar with the column names. */}
            <div className={`${rowGrid} bg-orbit-green py-3 text-black-hole`}>
              <SortHeader sortKey="name" label="Full name/names" />
              <div className="hidden md:block">
                <SortHeader sortKey="contact" label="Contact details" />
              </div>
              <p className="text-pixel text-center text-sm md:text-lg">Actions</p>
            </div>

            <ul className="divide-y divide-stardust">
              {sortedGraduates.map((graduate, index) => (
                <li
                  key={graduate.graduateId}
                  // Rows fade in one after another (capped so a long list doesn't wait forever).
                  className={`${rowGrid} fade-up py-5 transition-colors duration-200 hover:bg-white/5`}
                  style={{ animationDelay: `${Math.min(index, 10) * 60}ms` }}
                >
                  {/* First name bold, surname regular. */}
                  <p className="text-lg md:text-xl">
                    <span className="font-extrabold">{graduate.firstName}</span> {graduate.lastName}
                  </p>

                  {/* Contact details: hidden on mobile, red "Field Empty" if there's no email. */}
                  <p className="hidden break-all text-sm md:block">
                    {graduate.emailAddress || <span className="text-rocket-red">Field Empty</span>}
                  </p>

                  {/* Stacked on mobile, side by side on desktop. */}
                  <div className="flex flex-col gap-3 md:flex-row md:gap-4">
                    <Link to={paths.viewGraduate(graduate.graduateId)} className={`${viewButton} md:flex-1`}>
                      View more
                    </Link>
                    <Link to={paths.updateGraduate(graduate.graduateId)} className={`${updateButton} md:flex-1`}>
                      Update
                    </Link>
                    <button type="button" onClick={() => openDeleteDialog(graduate)} className={`${deleteButton} md:flex-1`}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <DeleteGraduateDialog
        graduate={graduateToDelete}
        deleting={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={closeDeleteDialog}
      />
    </section>
  );
}

export default ViewAllGraduatesPage;