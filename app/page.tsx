import { Hero } from "@/components/home/Hero";
import { Manifesto } from "@/components/home/Manifesto";
import { ServicesStack } from "@/components/home/ServicesStack";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Process } from "@/components/home/Process";
import { Results } from "@/components/home/Results";
import { Clients } from "@/components/home/Clients";

export default function Home() {
  return (
    <>
      <Hero />
      <Manifesto />
      <ServicesStack />
      <SelectedWork />
      <Process />
      <Results />
      <Clients />
    </>
  );
}
