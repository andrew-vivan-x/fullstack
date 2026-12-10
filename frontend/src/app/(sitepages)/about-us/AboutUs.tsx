
"use client";

import { useState } from "react";
import Link from "next/link";

const values = [
  {
    title: "Our Mission",
    description:
      "To make information, opportunities, and resources accessible through simple and reliable digital solutions.",
  },
  {
    title: "Our Vision",
    description:
      "To build a connected digital ecosystem where people and businesses can discover opportunities and grow together.",
  },
  {
    title: "Our Values",
    description:
      "We believe in transparency, innovation, customer satisfaction, and long-term relationships built on trust.",
  },
];

export function AboutUs() {
  const [showMore, setShowMore] = useState(false);

  return (
    <div className="bg-white">
      <section className="bg-green-50">
        <div className="mx-auto max-w-7xl px-6 py-20 text-center sm:py-28">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            About Us
          </p>

          <h1 className="mx-auto mt-4 max-w-4xl text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            Connecting People, Creating Opportunities
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            We create digital experiences that bring people together,
            simplify challenges, and help businesses discover new
            opportunities.
          </p>

          <Link
            href="/"
            className="mt-8 inline-flex rounded-lg bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            Explore Our Website
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-2 md:items-center md:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            Who We Are
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Building meaningful connections in a digital world
          </h2>

          <p className="mt-6 leading-7 text-gray-600">
            We are focused on creating practical, accessible, and
            user-friendly digital solutions. Our goal is to help
            individuals and organizations connect with the right
            people, information, and opportunities.
          </p>

          {showMore && (
            <p className="mt-4 leading-7 text-gray-600">
              By combining technology with a customer-first approach,
              we aim to make discovering, sharing, and growing easier
              for everyone who uses our platform.
            </p>
          )}

          <button
            onClick={() => setShowMore(!showMore)}
            className="mt-5 font-semibold text-green-700 hover:text-green-800"
          >
            {showMore ? "Show Less ↑" : "Read More ↓"}
          </button>
        </div>

        <div className="flex min-h-72 items-center justify-center rounded-2xl border border-green-100 bg-gradient-to-br from-green-50 to-green-100 p-10">
          <div className="max-w-sm text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-4xl text-green-700 shadow-sm">
              ✦
            </div>

            <h3 className="mt-6 text-2xl font-bold text-gray-900">
              Ideas into Impact
            </h3>

            <p className="mt-3 leading-6 text-gray-600">
              Turning ideas into useful digital experiences that
              create lasting value.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-gray-50">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
              What Drives Us
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              The principles behind everything we do
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {values.map((value, index) => (
              <article
                key={value.title}
                className="rounded-2xl border border-gray-200 bg-white p-7 transition-shadow hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 font-bold text-green-700">
                  0{index + 1}
                </div>

                <h3 className="mt-5 text-xl font-semibold text-gray-900">
                  {value.title}
                </h3>

                <p className="mt-3 leading-7 text-gray-600">
                  {value.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <div className="rounded-2xl bg-green-800 px-6 py-12 text-center sm:px-12 sm:py-16">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Let&apos;s grow together
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-green-100">
            Have a question, an idea, or an opportunity to share?
            We would love to hear from you.
          </p>

          <Link
            href="/"
            className="mt-8 inline-flex rounded-lg bg-white px-6 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
          >
            Explore Our Website
          </Link>
        </div>
      </section>
    </div>
  );
}
