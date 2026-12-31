"use client";

import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { motion, useReducedMotion } from "framer-motion";
import HomeExperience from "./HomeExperience";

export default function HomePage() {
  const reducedMotion = useReducedMotion();
  return (
    <>
      <section className="relative overflow-hidden bg-primary text-primary-content">
        <div className="absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full border border-white/10" aria-hidden="true" />
        <div className="absolute -right-8 -top-16 h-[24rem] w-[24rem] rounded-full border border-white/10" aria-hidden="true" />
        <div className="mx-auto grid min-h-[570px] max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <motion.div
            className="relative z-10 max-w-2xl"
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.55 }}
          >
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/85">
              <span className="h-2 w-2 rounded-full bg-accent" />
              Bangladesh's community marketplace
            </p>
            <h1 className="max-w-xl font-heading text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Good things, finding <span className="text-[#f4c778]">new homes.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-white/75 sm:text-lg">
              Find a pre-loved favorite. Pass along something you love. Make a little more room for good.
            </p>
            <form action="/listings" className="mt-9 flex max-w-xl rounded-2xl bg-base-100 p-2 shadow-xl shadow-black/10">
              <label className="sr-only" htmlFor="home-search">Search listings</label>
              <input id="home-search" name="search" type="search" placeholder="What are you looking for?" className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm text-base-content outline-none placeholder:text-base-content/45" />
              <button type="submit" className="btn btn-accent rounded-xl px-5">Search <FiArrowUpRight className="h-4 w-4" aria-hidden="true" /></button>
            </form>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/become-seller" className="btn btn-accent rounded-full px-6">Start selling <FiArrowUpRight aria-hidden="true" /></Link>
              <Link href="/listings" className="btn btn-outline rounded-full border-white/35 text-white hover:bg-white/10">Explore listings</Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-white/65">
              <span>Thoughtful local finds</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent" />
              <span>Simple, human connections</span>
            </div>
          </motion.div>
          <motion.div
            className="relative mx-auto w-full max-w-[500px]"
            initial={reducedMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.65, delay: reducedMotion ? 0 : 0.12 }}
          >
            <div className="absolute -left-7 top-8 z-10 rounded-2xl bg-base-100 p-4 text-base-content shadow-xl sm:-left-10">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-base-content/50">The good-find feeling</p>
              <p className="mt-1 font-heading text-lg font-semibold">Still feels like new.</p>
            </div>
            <div className="overflow-hidden rounded-[2rem] border border-white/15 bg-[#d6c7ad] p-3 shadow-2xl shadow-black/20">
              <div className="relative flex aspect-[4/4.5] items-end overflow-hidden rounded-[1.5rem] bg-cover bg-center" style={{ backgroundImage: "linear-gradient(180deg, transparent 48%, rgba(12, 31, 25, .75)), url('https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1200&q=85')" }} role="img" aria-label="Warm, sunlit living room with a wooden table and house plants">
                <div className="p-6 text-white sm:p-8"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">A better kind of find</p><p className="mt-2 max-w-xs font-heading text-3xl font-semibold leading-tight">Your next favorite might be right around the corner.</p></div>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-4 rounded-full bg-accent px-5 py-3 text-sm font-bold text-[#30200b] shadow-lg sm:-right-8">Buy well. Pass it on.</div>
          </motion.div>
        </div>
      </section>
      <HomeExperience />
    </>
  );
}
