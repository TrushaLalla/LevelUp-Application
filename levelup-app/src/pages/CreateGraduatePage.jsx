// useNavigate lets us send the user to another page from code.
import { useNavigate } from "react-router";
import GraduateForm from "../components/graduates/GraduateForm.jsx";
import PageHeading from "../components/layout/PageHeading.jsx";
import { paths } from "../routes/paths.js";
import { graduateService } from "../services/graduateService.js";

// A blank form to start with.
const emptyGraduate = { firstName: "", lastName: "", phoneNumber: "", emailAddress: "", dateOfBirth: "" };

/**
 * Form for adding a graduate. Connects to: POST /api/graduates
 * Design: levelup-designs/{desktop,mobile}/create_graduate_page.png
 */
function CreateGraduatePage() {
  const navigate = useNavigate();

  // Called by the form once its checks pass. If the API rejects it, the error goes back to the form.
  async function handleSubmit(values) {
    await graduateService.create(values);
    // Success: go to the list, where the new graduate now appears.
    navigate(paths.graduates);
  }

  return (
    <section className="px-6 pb-16 pt-10 md:px-16">
      <PageHeading title="Create Graduate" />

      <div className="mt-10 md:mt-14">
        <GraduateForm
          initialValues={emptyGraduate}
          submitLabel="Add new graduate"
          submittingLabel="Adding..."
          onSubmit={handleSubmit}
        />
      </div>
    </section>
  );
}

export default CreateGraduatePage;