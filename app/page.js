"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Gigs from "@/components/Gigs";
import HowItWorks from "@/components/HowItWorks";

export default function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  return (
    <>
      <Navbar query={query} setQuery={setQuery} />
      <main>
        <Hero category={category} setCategory={setCategory} />
        <Gigs query={query} category={category} />
        <HowItWorks />
      </main>
    </>
  );
}
