import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Resources",
  description: "Curated design engineering, iOS, typography, and motion references.",
};

export default function ResourcesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
