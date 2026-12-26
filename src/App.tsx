import { Toaster as Sonner } from "@/components/ui/sonner";
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { lazy, Suspense, useEffect, useRef } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { isApplicationsClosed } from "./data/recruitment";

// only fetched while applications are open
const RecruitmentBanner = isApplicationsClosed() ? null : lazy(() => import("./components/RecruitmentBanner"));
const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Teams = lazy(() => import("./pages/Teams"));
const Events = lazy(() => import("./pages/Events"));
const CompletedEventDetail = lazy(() => import("./pages/CompletedEventDetail"));
const InterruptHub = lazy(() => import("./pages/InterruptHub"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Join = lazy(() => import("./pages/Join"));
const NotFound = lazy(() => import("./pages/NotFound"));

/** New page: go to the top. Link with a #section: go to that section, waiting for a lazy page to arrive. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const how = useNavigationType();
  const lastPath = useRef(pathname);

  useEffect(() => {
    const newPath = lastPath.current !== pathname;
    lastPath.current = pathname;
    if (hash) {
      let raf = 0;
      let tries = 0;
      const find = () => {
        const el = document.getElementById(hash.slice(1));
        if (el) el.scrollIntoView({ behavior: newPath ? "auto" : "smooth" });
        else if (tries++ < 180) raf = requestAnimationFrame(find);
      };
      find();
      return () => cancelAnimationFrame(raf);
    }
    if (how === "PUSH" || newPath) window.scrollTo({ top: 0, behavior: newPath ? "auto" : "smooth" });
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}

/** Holds the page's shape while a route loads. */
const RouteSkeleton = () => (
  <div role="status" className="shell min-h-svh pt-20">
    <span className="sr-only">Loading page</span>
    <div className="skeleton h-16 w-3/5 rounded-lg" />
    <div className="skeleton mt-6 h-6 w-2/5 rounded-md" />
    <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="skeleton aspect-[4/3] rounded-lg" />
      ))}
    </div>
  </div>
);

const App = () => (
  <HelmetProvider>
    <BrowserRouter>
      <a
        href="#main"
        className="fixed left-4 top-3 z-[400] -translate-y-20 rounded-md bg-foreground px-5 py-2.5 font-semibold text-background focus:translate-y-0"
      >
        Skip to content
      </a>
      <div className="flex min-h-svh flex-col">
        <ScrollManager />
        <Navbar />
        {RecruitmentBanner && <Suspense fallback={null}><RecruitmentBanner /></Suspense>}
        <main id="main" tabIndex={-1} className="flex-grow outline-none">
          <Suspense fallback={<RouteSkeleton />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/teams" element={<Teams />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/interrupt/:year" element={<InterruptHub />} />
              <Route path="/events/completed/:slug" element={<CompletedEventDetail />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/join" element={<Join />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
      <Sonner />
    </BrowserRouter>
  </HelmetProvider>
);

export default App;
