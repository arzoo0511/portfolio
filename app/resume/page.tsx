import type { Metadata } from "next";
import PrintHead from "@/components/home/PrintHead";
import Resume from "@/components/resume/Resume";

export const metadata: Metadata = {
  title: "Résumé · Arzoo Rai",
  description: "Résumé of Arzoo Rai, AI and machine learning engineer: LLMs and RAG, speech, and computer vision. One page, as a PDF.",
};

export default function ResumePage() {
  return (
    <>
      <PrintHead />
      <Resume />
    </>
  );
}
