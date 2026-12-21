import Notch from "@/components/notch/notch";

// In the layout, so the notch stays put while the skeleton gives way to the page.
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Notch available />
      {children}
    </>
  );
}
