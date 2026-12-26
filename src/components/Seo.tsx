import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

const SITE = "https://www.acesvce.in";
/** Share previews need full URLs, not paths. */
const absolute = (path: string) => (path.startsWith("http") ? path : `${SITE}${encodeURI(path)}`);

/** Search results and share cards cut long text anywhere, so end it at a whole word. */
const short = (s: string) => (s.length <= 160 ? s : `${s.slice(0, 157).replace(/[\s,;:.]+\S*$/, "")}…`);

interface SeoProps {
  title: string;
  description: string;
  image?: string;
  type?: string;
  structuredData?: object;
  noindex?: boolean;
}

export default function Seo({ title, description: text, image = "/og.jpg", type = "website", structuredData, noindex }: SeoProps) {
  const { pathname } = useLocation();
  const fullTitle = title.includes("| ACE") ? title : `${title} | ACE`;
  const url = absolute(pathname);
  const description = short(text);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex" />}

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={absolute(image)} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={absolute(image)} />

      {!noindex && <link rel="canonical" href={url} />}

      {structuredData && <script type="application/ld+json">{JSON.stringify(structuredData)}</script>}
    </Helmet>
  );
}
