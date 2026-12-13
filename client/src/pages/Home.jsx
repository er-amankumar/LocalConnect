
import { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Star,
  Sparkles,
  Wrench,
  Zap,
  Paintbrush,
  Hammer,
  Refrigerator,
  Menu,
  MapPin,
  CalendarCheck,
  Headset,
} from "lucide-react";

const categories = [
  {
    name: "Cleaning",
    icon: Sparkles,
    color: "bg-sky-50 text-sky-600",
  },
  {
    name: "Plumbing",
    icon: Wrench,
    color: "bg-orange-50 text-orange-600",
  },
  {
    name: "Electrical",
    icon: Zap,
    color: "bg-amber-50 text-amber-600",
  },
  {
    name: "Painting",
    icon: Paintbrush,
    color: "bg-purple-50 text-purple-600",
  },
  {
    name: "Appliance Repair",
    icon: Refrigerator,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    name: "Carpentry",
    icon: Hammer,
    color: "bg-rose-50 text-rose-600",
  },
];

const popularServices = [
  {
    name: "Home Cleaning",
    category: "Cleaning",
    price: "₹799",
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=700&q=80",
    tag: "Popular",
  },
  {
    name: "Plumbing Service",
    category: "Plumbing",
    price: "₹499",
    image:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=700&q=80",
    tag: "Quick booking",
  },
  {
    name: "Electrical Repair",
    category: "Electrical",
    price: "₹599",
    image:
      "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=700&q=80",
    tag: "Trusted service",
  },
];

export default function Home() {
    
  const [popularServices, setPopularServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  useEffect(() => {
    async function loadServices() {
      try {
        const response = await api.get("/services");

        const services = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];

        setPopularServices(services.slice(0, 3));
      } catch (error) {
        console.error("Failed to load services:", error);
      } finally {
        setServicesLoading(false);
      }
    }

    loadServices();
  }, []);

  return (
    
    <div className="min-h-screen bg-white text-slate-800">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Wrench size={23} />
            </div>
            <span className="text-xl font-extrabold tracking-tight">
              Local<span className="text-blue-600">Connect</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link to="/" className="font-medium text-blue-600">
              Home
            </Link>
            <Link
              to="/services"
              className="font-medium text-slate-600 hover:text-blue-600"
            >
              Services
            </Link>
            <a
              href="#how-it-works"
              className="font-medium text-slate-600 hover:text-blue-600"
            >
              How It Works
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden rounded-lg px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 sm:block"
            >
              Login
            </Link>
            <Link
              to="/services"
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 sm:px-5"
            >
              Book a Service
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
              <Sparkles size={16} />
              Your home, in good hands
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Your home deserves
              <span className="block text-blue-600">
                the best care.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              From everyday repairs to a sparkling clean home, find
              local professionals you can count on. Easy booking,
              reliable service, peace of mind.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                Explore Services
                <ArrowRight size={19} />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-6 py-4 font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
              >
                How It Works
              </a>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-600" />
                Simple booking
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-600" />
                Convenient services
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-blue-200/50 blur-2xl" />
            <div className="absolute -bottom-5 -left-5 h-32 w-32 rounded-full bg-indigo-200/60 blur-2xl" />

            <div className="relative rounded-3xl border border-white bg-white p-3 shadow-2xl shadow-blue-100">
              <img
                src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85"
                alt="Beautiful, well-maintained modern home"
                className="h-72 w-full rounded-2xl object-cover sm:h-96"
              />

              <div className="absolute bottom-7 left-6 right-6 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-xl backdrop-blur sm:bottom-9 sm:left-8 sm:right-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <ShieldCheck size={26} />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-900">
                      Home care made easy
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Find a service for your needs
                    </p>
                  </div>
                  <ArrowRight className="text-blue-600" size={22} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:grid-cols-3 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ShieldCheck size={23} />
            </div>
            <div>
              <p className="font-bold">Reliable Service</p>
              <p className="mt-1 text-sm text-slate-500">
                Find help for your home
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Clock size={23} />
            </div>
            <div>
              <p className="font-bold">Easy Scheduling</p>
              <p className="mt-1 text-sm text-slate-500">
                Choose a convenient time
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Headset size={23} />
            </div>
            <div>
              <p className="font-bold">Simple Booking</p>
              <p className="mt-1 text-sm text-slate-500">
                Book in just a few steps
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-blue-600">
              What do you need?
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Browse by category
            </h2>
            <p className="mt-3 text-slate-500">
              Find the right help for every corner of your home.
            </p>
          </div>

          <Link
            to="/services"
            className="inline-flex items-center gap-2 font-bold text-blue-600 hover:text-blue-700"
          >
            All services <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.name}
                to="/services"
                className="group rounded-2xl border border-slate-100 bg-white p-5 text-center transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-50"
              >
                <div
                  className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${category.color} transition group-hover:scale-110`}
                >
                  <Icon size={27} />
                </div>
                <h3 className="text-sm font-bold text-slate-800">
                  {category.name}
                </h3>
                <p className="mt-2 text-xs text-slate-500">
                  Explore services
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Services */}
      <section className="bg-slate-50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-widest text-blue-600">
                Handpicked for you
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Popular services
              </h2>
              <p className="mt-3 text-slate-500">
                Get started with some of our home service options.
              </p>
            </div>

            <Link
              to="/services"
              className="inline-flex items-center gap-2 font-bold text-blue-600 hover:text-blue-700"
            >
              View all <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {popularServices.map((service) => (
              <article
                key={service.name}
                className="group overflow-hidden rounded-2xl border border-slate-100 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-blue-700 shadow-sm">
                    {service.tag}
                  </span>
                </div>

                <div className="p-5">
                  <p className="text-sm font-medium text-blue-600">
                    {service.category}
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                    {service.name}
                  </h3>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-500">Starting from</p>
                      <p className="mt-1 text-xl font-extrabold text-slate-900">
                        {service.price}
                      </p>
                    </div>

                    <Link
                      to="/services"
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                    >
                      Book now <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-5 text-center text-xs text-slate-400">
            Prices shown are illustrative. Check the Services page for
            current service prices.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20"
      >
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-blue-600">
            Three simple steps
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            How Local Connect works
          </h2>
          <p className="mt-3 leading-7 text-slate-500">
            Getting help for your home shouldn't be complicated.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 p-7 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <MapPin size={29} />
            </div>
            <p className="mt-5 text-sm font-bold text-blue-600">STEP 01</p>
            <h3 className="mt-2 text-xl font-bold">Choose a service</h3>
            <p className="mt-3 leading-7 text-slate-500">
              Browse available services and choose the one that suits
              your needs.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 p-7 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <CalendarCheck size={29} />
            </div>
            <p className="mt-5 text-sm font-bold text-orange-600">STEP 02</p>
            <h3 className="mt-2 text-xl font-bold">Schedule a booking</h3>
            <p className="mt-3 leading-7 text-slate-500">
              Select your preferred date, time and service address.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 p-7 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={29} />
            </div>
            <p className="mt-5 text-sm font-bold text-emerald-600">STEP 03</p>
            <h3 className="mt-2 text-xl font-bold">You're all set</h3>
            <p className="mt-3 leading-7 text-slate-500">
              View your booking and track its status from your account.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-16 lg:px-8 lg:pb-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-700 p-8 text-white sm:p-12 md:flex-row md:items-center">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-blue-200">
              A better way to care for your home
            </p>
            <h2 className="max-w-2xl text-3xl font-extrabold sm:text-4xl">
              Ready to make your home care easier?
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-blue-100">
              Explore our services and find the right solution for
              your next home project.
            </p>
          </div>

          <Link
            to="/services"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-4 font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Get Started <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <Link to="/" className="flex items-center gap-2 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
                <Wrench size={20} />
              </div>
              <span className="text-lg font-extrabold">
                LocalConnect
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-7 text-slate-400">
              Connecting you with convenient home services in one place.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white">Explore</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <Link to="/" className="hover:text-white">Home</Link>
              <Link to="/services" className="hover:text-white">All Services</Link>
              <a href="#how-it-works" className="hover:text-white">
                How It Works
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white">Your Account</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <Link to="/login" className="hover:text-white">Login</Link>
              <Link to="/register" className="hover:text-white">Create Account</Link>
              <Link to="/services" className="hover:text-white">Book a Service</Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white">Our Promise</h3>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              A simpler way to discover, schedule and manage everyday
              home service needs.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-800 px-5 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Local Connect. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
