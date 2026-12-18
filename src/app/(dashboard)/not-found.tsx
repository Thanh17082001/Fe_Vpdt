import { NotFoundState } from "@/components/feedback/not-found-state";

/** `notFound()` inside the app (missing record, unbuilt module): keeps the sidebar and header. */
export default function DashboardNotFound() {
  return <NotFoundState />;
}
