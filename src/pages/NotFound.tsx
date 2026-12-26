import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import AsciiText from "@/components/fx/AsciiText";
import Seo from "@/components/Seo";

export default function NotFound() {
  return (
    <div className="shell flex min-h-[calc(100svh-var(--nav))] flex-col items-center justify-center py-16 text-center">
      <Seo title="Page not found" description="The page you're looking for doesn't exist." noindex />
      <AsciiText word="404" label="404, drawn in text characters" className="block h-[clamp(190px,32vw,400px)] w-full max-w-[820px]" />
      <h1 className="display mt-8">This page isn't here</h1>
      <p className="lede mt-4 max-w-[480px]">The link may be old, or the address has a typo. The search at the top of the page covers the whole site.</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
        <Button asChild size="lg"><Link to="/">Go to the homepage</Link></Button>
        <Link to="/events" className="quiet-link">Browse events</Link>
      </div>
    </div>
  );
}
