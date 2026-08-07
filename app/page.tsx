import Hero from "@/components/Hero";
import Skills from "@/components/Skills";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Publications from "@/components/Publications";
import Leadership from "@/components/Leadership";
import Blog from "@/components/Blog";
import Connect from "@/components/Connect";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <Hero />
      <Skills />
      <Experience />
      <Projects />
      <Publications />
      <Leadership />
      <Blog />
      <Connect />
      <Footer />
    </main>
  );
}
