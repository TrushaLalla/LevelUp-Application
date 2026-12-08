import { useEffect, useRef } from "react";

/**
 * Confirmation popup shown before a graduate is deleted. Design: delete_graduate_popup.png
 * Uses the browser's built-in <dialog>, which gives us the dimmed backdrop, focus trapping
 * and the Escape key for free.
 * Props: graduate (null = closed), deleting (request in progress), error (message or ""),
 * onConfirm (user clicked Delete), onCancel (user backed out).
 */
function DeleteGraduateDialog({ graduate, deleting, error, onConfirm, onCancel }) {
  // A handle on the real <dialog> element so we can open and close it.
  const dialogRef = useRef(null);

  // Open the dialog when a graduate is chosen, close it when the choice is cleared.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (graduate && !dialog.open) dialog.showModal();
    if (!graduate && dialog.open) dialog.close();
  }, [graduate]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-dialog-title"
      // Escape key: stop the browser closing it by itself, so our state stays in step.
      onCancel={(event) => {
        event.preventDefault();
        if (!deleting) onCancel();
      }}
      // Clicking the dimmed area (the dialog element itself, not its content) also cancels.
      onClick={(event) => {
        if (event.target === dialogRef.current && !deleting) onCancel();
      }}
      className="m-auto w-[calc(100%-3rem)] max-w-lg bg-orbit-green p-0 text-black-hole backdrop:bg-black-hole/80"
    >
      <div className="flex flex-col items-center gap-3 px-8 py-10 text-center md:px-16">
        <p id="delete-dialog-title" className="text-pixel text-lg">
          Delete graduate
        </p>

        <p className="text-5xl font-extrabold uppercase md:text-6xl">Delete</p>

        {/* The full name, first name bold and surname regular, as in the design. */}
        <p className="text-xl md:text-2xl">
          <span className="font-extrabold">{graduate?.firstName}</span> {graduate?.lastName}
        </p>

        {/* Shown only if the delete request failed. */}
        {error && (
          <p role="alert" className="text-sm font-extrabold text-rocket-red">
            {error}
          </p>
        )}

        <div className="mt-6 flex w-full flex-col gap-4">
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="text-pixel cursor-pointer rounded-full border-2 border-rocket-red py-2 text-xl text-rocket-red transition-colors duration-200 hover:bg-rocket-red hover:text-orbit-green disabled:cursor-wait disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>

          {/* Cancel is focused first, so pressing Enter by accident doesn't delete anyone. */}
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            autoFocus
            className="text-pixel cursor-pointer rounded-full border-2 border-alien-green py-2 text-xl text-alien-green transition-colors duration-200 hover:bg-alien-green hover:text-black-hole disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default DeleteGraduateDialog;