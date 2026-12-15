import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { projects } from "@/content/work";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/work", "/services", "/about", "/contact"].map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.8,
  }));
  const cases = projects.map((p) => ({ url: `${site.url}/work/${p.slug}`, priority: 0.6 }));
  return [...pages, ...cases];
}
