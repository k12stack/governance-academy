import type { Metadata } from "next";
import Link from "next/link";
import { loadContext, CATEGORY_TITLE } from "@/lib/views";
import { findCertificate } from "@/lib/lms/certificates";
import { formatDay } from "@/lib/engine/dates";
import { PrintButton } from "@/components/PrintButton";
import { NotAvailable } from "@/components/NotAvailable";

export const metadata: Metadata = { title: "Certificate" };

export default async function CertificatePage(props: PageProps<"/certificates/[certId]">) {
  const { certId } = await props.params;
  const ctx = await loadContext();
  const cert = findCertificate(ctx, certId);
  if (!cert) {
    return (
      <NotAvailable
        title="Certificate not found"
        note="Certificates in this demo exist only in the browser that earned them. Finish a course from the catalog to see one."
      />
    );
  }
  const provider = ctx.ds.providers.find((p) => p.id === "p-academy");
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <article
        data-testid="certificate"
        className="space-y-4 rounded-lg border-4 border-double border-rule bg-surface p-8 text-center print:border-black"
      >
        <p className="text-[0.9rem] uppercase tracking-wide text-ink-muted">Certificate of completion (demo)</p>
        <h1 className="font-serif text-[2rem] font-semibold">{cert.trusteeName}</h1>
        <p>completed</p>
        <p className="font-serif text-[1.5rem] font-semibold">{cert.course.title}</p>
        <p>
          {cert.course.hours} {cert.course.hours === 1 ? "hour" : "hours"}, {CATEGORY_TITLE.get(cert.course.creditCategory)}
          <br />
          Completed {formatDay(cert.day)} with {cert.score} of {cert.of} on the knowledge check
        </p>
        <p className="text-[0.95rem]">
          Provider: {provider?.name ?? "Governance Academy course team (demo)"}, registration number{" "}
          {provider?.registrationNumber ?? "DEMO-R-1001"} (fictional)
        </p>
        <p className="text-[0.95rem]">
          Verification id <span className="font-mono font-semibold">{cert.id}</span>. Check it at{" "}
          <Link href={`/verify?id=${cert.id}`}>/verify</Link>.
        </p>
      </article>
      <p className="text-[0.9rem] text-ink-muted">
        The credit is already on the trustee&apos;s record. Nobody has to upload this certificate.
      </p>
      <div className="no-print flex flex-wrap gap-3">
        <PrintButton label="Print or save as PDF" />
        <Link className="inline-flex min-h-11 items-center" href="/record">
          Back to the record
        </Link>
      </div>
    </div>
  );
}
