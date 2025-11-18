"use client";

import Link from "next/link";
import { useState } from "react";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <nav className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="container mx-auto px-6 py-3 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold">CV Builder</Link>
        <button aria-label="Menüyü aç/kapat" className="md:hidden rounded p-2 focus:outline-none focus-visible:ring-2" onClick={() => setOpen(!open)}>☰</button>
        <ul className="hidden md:flex gap-6 items-center">
          <li><Link className="hover:underline" href="/">Ana Sayfa</Link></li>
          <li><Link className="hover:underline" href="/cv">CV</Link></li>
          <li><Link className="hover:underline" href="/ai">AI Asistan</Link></li>
          <li><ThemeToggle /></li>
        </ul>
      </div>
        {open && (
          <div className="md:hidden px-6 pb-4">
            <ul className="flex flex-col gap-2">
              <li><Link className="py-2" href="/">Ana Sayfa</Link></li>
              <li><Link className="py-2" href="/cv">CV</Link></li>
              <li><Link className="py-2" href="/ai">AI Asistan</Link></li>
              <li><ThemeToggle /></li>
            </ul>
          </div>
        )}
    </nav>
  );
}
