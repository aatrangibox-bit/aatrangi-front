import { PageHeader } from "@/components/PageHeader";

export default function ReturnsPage() {
  return (
    <div className="page-wrap py-8">
      <PageHeader>
        <h1 className="h-display text-4xl font-extrabold text-plum">Returns</h1>
      </PageHeader>
      <p className="mt-4 max-w-2xl text-ink/70">Unused items can come back within 7 days in original packaging. Personalised pieces are final unless damaged. This demo does not process real returns.</p>
    </div>
  );
}
