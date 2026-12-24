import type { Metadata } from "next";
import PrintHead from "@/components/home/PrintHead";
import Lost from "@/components/home/Lost";

export const metadata: Metadata = { title: "Page not found · Arzoo Rai" };

export default function NotFound() {
  return (
    <>
      <PrintHead />
      <Lost />
    </>
  );
}
