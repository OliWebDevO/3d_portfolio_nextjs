import { notFound } from "next/navigation";

// Unknown URL under /fr or /en: show the site's own 404 page ([lang]/not-found.tsx), with navbar and footer
export default function CatchAll() {
  notFound();
}
