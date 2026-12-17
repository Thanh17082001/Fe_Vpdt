import { notFound } from "next/navigation";
import { ExampleService } from "@/features/examples/services/example-service";
import { ExampleDetail } from "@/features/examples/components/example-detail";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return {
    title: `Post #${id} Details | FLUX Enterprise`,
  };
}

export default async function ExampleDetailPage({ params }: PageProps) {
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
      <ExampleDetail item={item} />
    </div>
  );
}
