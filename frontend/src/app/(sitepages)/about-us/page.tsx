import type { Metadata } from "next";
import { AboutUs } from "./AboutUs";

export const metadata: Metadata = {
  title: "About Us | MyWebsite",
  description:
    "Learn about our mission, vision, and values.",
};

export default function AboutUsPage() {
  return <AboutUs />;
}