import { getCurrentYear } from "../../utils/date.js";

/** The heading block every inner page starts with: small year line, big title, retro stripes. */
function PageHeading({ title }) {
  return (
    <>
      <p className="fade-up text-lg">Level Up {getCurrentYear()}</p>

      {/* The stripes run off the right edge of the screen, hence the negative right margin. */}
      <div className="fade-up flex items-center gap-6">
        <h1 className="text-4xl md:text-7xl">{title}</h1>
        <div aria-hidden="true" className="retro-stripes -mr-6 h-8 flex-1 md:-mr-16 md:h-14" />
      </div>
    </>
  );
}

export default PageHeading;