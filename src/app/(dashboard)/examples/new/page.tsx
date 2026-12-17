import { ExampleForm } from "@/features/examples/components/example-form";

export const metadata = {
  title: "Create Example Post | FLUX Enterprise",
  description: "Create a new post entity with Next.js Server Action and Zod validation",
};

export default function CreateExamplePage() {
  return (
    <div className="space-y-6">
      <ExampleForm mode="create" />
    </div>
  );
}
