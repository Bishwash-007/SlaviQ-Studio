import { Hero } from "@/components/home/Hero";
import { Manifesto } from "@/components/home/Manifesto";
import { ServicesStack } from "@/components/home/ServicesStack";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Process } from "@/components/home/Process";
import { Results } from "@/components/home/Results";
import { Clients } from "@/components/home/Clients";
import { getProjects, getServices, getSiteSettings } from "@/lib/content";

export default async function Home() {
  const [services, projects, settings] = await Promise.all([getServices(), getProjects(), getSiteSettings()]);
  return (
    <>
      <Hero />
      <Manifesto />
      <ServicesStack services={services} />
      <SelectedWork projects={projects} />
      <Process steps={settings.steps} />
      <Results stats={settings.stats} />
      <Clients clients={settings.clients} />
    </>
  );
}
