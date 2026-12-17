import { notFound } from "next/navigation";
import { ExampleService } from "@/features/examples/services/example-service";
import { ExampleForm } from "@/features/examples/components/example-form";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return {
    title: `Edit Post #${id} | FLUX Enterprise`,
  };
}

export default async function EditExamplePage({ params }: PageProps) {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) {
    notFound();
  }

  const item = await ExampleService.getById(numId);
  if (!item) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ExampleForm initialData={item} mode="edit" />
    </div>
  );
}
