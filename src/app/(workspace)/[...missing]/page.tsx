import { notFound } from "next/navigation";

// Unknown URLs render the 404 page inside the Workspace window.
export default function Page() {
  notFound();
}
