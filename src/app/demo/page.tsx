import { PageShell } from "@/components/layout/PageShell";
import { SecondDatasetTable } from "@/features/demo/SecondDatasetTable";
import { ServerModeTable } from "@/features/demo/ServerModeTable";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-12">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-500">{description}</p>
      </div>
      {children}
    </section>
  );
}

export default function DemoPage() {
  return (
    <PageShell active="demo">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Component demo
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          The same <code className="rounded bg-slate-100 px-1">DataTable</code>{" "}
          component, proving it is reusable — not hard-coded to the timetable.
        </p>
      </div>

      <Section
        title="Server-side sort & pagination + on-demand rows"
        description="This table runs in controlled mode: it emits sort and page changes, and a mocked API returns the matching page and total count. Attendees are fetched lazily when a row is expanded, each with its own loading and error state. Use “Simulate fetch error” to see the table-level error + retry, and expand a class whose id ends in 7 to see a recoverable child-fetch error."
      >
        <ServerModeTable />
      </Section>

      <Section
        title="A differently-shaped dataset"
        description="A product catalog with an entirely different row type and column set, running fully client-side with a pinned SKU column. Nothing about the table changed — only the column definitions and data."
      >
        <SecondDatasetTable />
      </Section>
    </PageShell>
  );
}
