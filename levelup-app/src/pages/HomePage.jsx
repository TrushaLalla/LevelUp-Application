// Link navigates inside the app without reloading the page.
import { Link } from "react-router";
// All URLs live in paths.js, so we never hard-code "/graduates".
import { paths } from "../routes/paths.js";

/** Landing page. Design: levelup-designs/{desktop,mobile}/landing_home_page.png */
function HomePage() {
  return (
    // "relative" lets the illustration and stripes be positioned inside this box. "bg-space" is the starfield.
    <main className="relative flex flex-1 flex-col overflow-hidden bg-space px-6 py-8 md:px-16 md:py-10">
      {/* Softserve logo, centred at the top. */}
      <img
        src="/assets/logos/softserve-logo.webp"
        alt="Softserve"
        className="fade-up h-9 w-auto self-center md:h-12"
      />

      {/* Heading and button. z-10 keeps them above the illustration. */}
      <div className="fade-up relative z-10 mt-10 flex flex-col items-start gap-8 md:mt-16" style={{ animationDelay: "150ms" }}>
        {/* The lettering is an image, so the h1 holds the image and its alt text carries the words. */}
        <h1>
          <img
            src="/assets/logos/time-to-level-up.webp"
            alt="Time to Level Up! The Graduate Experience"
            className="w-72 max-w-full md:w-[34rem]"
          />
        </h1>

        {/* Red pill button to the graduate list. It scales up on hover and the rocket nudges forward. */}
        <Link
          to={paths.graduates}
          className="text-pixel group inline-flex w-fit items-center gap-4 rounded-full bg-rocket-red px-8 py-3 text-2xl text-orbit-green transition duration-200 hover:scale-105 hover:brightness-110 active:scale-95"
        >
          View graduates
          <img
            src="/assets/icons/rocket_white.webp"
            alt=""
            className="h-6 w-auto transition-transform duration-200 group-hover:translate-x-1"
          />
        </Link>
      </div>

      {/* The four retro stripes along the bottom left, behind the astronauts. Decorative only. */}
      <div aria-hidden="true" className="retro-stripes absolute bottom-10 left-0 h-14 w-1/2 md:bottom-16 md:h-20 md:w-2/5" />

      {/* Astronaut illustration pinned to the bottom right. alt="" because it is decoration. */}
      <img
        src="/assets/illustrations/cover.webp"
        alt=""
        className="fade-up pointer-events-none absolute bottom-0 right-0 z-0 w-[85%] max-w-xl md:w-[48%] md:max-w-none"
        style={{ animationDelay: "300ms" }}
      />
    </main>
  );
}

export default HomePage;