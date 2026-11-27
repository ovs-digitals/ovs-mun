import Hero from "../components/Hero";
import Committees from "../components/Committees";
import Fees from "../components/Fees";
import About from "../components/About";
import HowToRegister from "../components/HowToRegister";
import Ambassadors from "../components/Ambassadors";
import FAQ from "../components/FAQ";
import CTA from "../components/CTA";

export default function Home() {
  return (
    <>
      <Hero />
      <Committees />
      <Fees />
      <About />
      <HowToRegister />
      <Ambassadors />
      <FAQ />
      <CTA />
    </>
  );
}
