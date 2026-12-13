import Nav from "@/components/Nav";
import Loader from "@/components/Loader";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import Materials from "@/components/Materials";
import Services from "@/components/Services";
import Process from "@/components/Process";
import Portfolio from "@/components/Portfolio";
import Difference from "@/components/Difference";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Loader />
      <Nav />
      <main id="conteudo">
        <Hero />
        <Intro />
        <Materials />
        <Services />
        <Process />
        <Portfolio />
        <Difference />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
