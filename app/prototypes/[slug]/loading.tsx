import { ArrowLeft } from "lucide-react";
import { DitherSkeleton } from "@/components/dither/dither-skeleton";

const block = "motion-safe:animate-pulse dither-block rounded bg-muted";

// Mirrors app/prototypes/[slug]/page.tsx down to the stage, so the header doesn't jump.
export default function PrototypeLoading() {
  return (
    <DitherSkeleton aria-hidden="true" className="pt-16 pb-24 sm:pt-8">
      <div className="mb-8 inline-flex min-h-11 items-center text-muted-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" /> Prototypes
      </div>
      <div className="mb-2 flex h-9 items-center"><div className={`h-7 w-72 max-w-full ${block}`} /></div>
      <div className="flex h-4 items-center"><div className={`h-3 w-48 ${block}`} /></div>
      <div className="mt-3 max-w-[65ch]">
        <div className="flex h-5 items-center"><div className={`h-3.5 w-full ${block}`} /></div>
        <div className="flex h-5 items-center"><div className={`h-3.5 w-1/2 ${block}`} /></div>
      </div>
      <div className="mt-3 mb-6 flex h-8 items-center"><div className={`h-3 w-80 max-w-full ${block}`} /></div>
      <div className="mb-3 flex min-h-11 items-center"><div className={`h-4 w-64 ${block}`} /></div>
      <div className={`h-[28rem] rounded-xl ${block}`} />
    </DitherSkeleton>
  );
}
