export default function Footer() {
  return (
    <footer className="mt-10 border-t border-zinc-200 dark:border-zinc-800">
      <div className="container mx-auto px-6 py-8 text-sm text-zinc-600 dark:text-zinc-400">
        © {new Date().getFullYear()} Oktay Evrensel
      </div>
    </footer>
  );
}