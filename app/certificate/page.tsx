import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { getBlogPostList } from "@/app/helpers/file-helpers";
import { ArrowLeft } from "lucide-react";
import CertificateCard, {
  CertificateGrid,
} from "@/components/certificate-card";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Awards, courses, and competition certificates earned by Awan.",
};

export default async function Certificates() {
  const route = "certificate";
  const certificatePost = await getBlogPostList(route);

  return (
    <div className="mx-auto max-w-4xl pt-8">
      <Link
        href="/"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-zinc-500 transition-colors duration-150 ease-out hover:text-zinc-900 dark:text-muted-foreground dark:hover:text-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Home
      </Link>
      <div className="mb-8 flex items-center gap-2">
        <h1 className="text-3xl font-medium text-balance">Certificates</h1>
      </div>

      <CertificateGrid>
        {certificatePost.map(({ slug, ...delegated }) => (
          <CertificateCard
            key={slug}
            slug={slug}
            route={route}
            {...delegated}
          />
        ))}
      </CertificateGrid>
    </div>
  );
}
