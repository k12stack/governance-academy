import type { Metadata } from "next";
import Link from "next/link";
import { loadContext } from "@/lib/views";
import { findCertificate } from "@/lib/lms/certificates";
import { formatDay } from "@/lib/engine/dates";

export const metadata: Metadata = { title: "Verify a certificate" };

export default async function VerifyPage(props: PageProps<"/verify">) {
  const sp = await props.searchParams;
  const id = typeof sp.id === "string" ? sp.id.slice(0, 20) : "";
  const ctx = await loadContext();
  const cert = id ? findCertificate(ctx, id) : null;
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-[2rem] font-semibold">Verify a certificate</h1>
      <p>A district or another provider can check that a certificate is real by its verification id.</p>
      <form method="get" className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          Verification id
          <input
            name="id"
            defaultValue={id}
            className="min-h-11 rounded-md border border-rule bg-surface px-3 font-mono"
            placeholder="GA-XXXXXXX"
            autoComplete="off"
          />
        </label>
        <button type="submit" className="min-h-11 rounded-md bg-accent px-4 font-semibold text-accent-ink">
          Check
        </button>
      </form>
      {id ? (
        <div role="status" data-testid="verify-result" className="rounded-md border-l-4 border-rule bg-surface p-4">
          {cert ? (
            <p>
              Valid. {cert.trusteeName} completed {cert.course.title} ({cert.course.hours}{" "}
              {cert.course.hours === 1 ? "hour" : "hours"}) on {formatDay(cert.day)}.{" "}
              <Link href={`/certificates/${cert.id}`}>View the certificate</Link>
            </p>
          ) : (
            <p>No certificate with that id was found. In this demo, certificates exist only in the browser that earned them.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
