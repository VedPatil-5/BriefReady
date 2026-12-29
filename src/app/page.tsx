
export default function Home() {
  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#17232d]">
      <nav className="flex items-center justify-between px-8 py-6">
        <h1 className="text-2xl font-bold tracking-tight">
          BriefReady<span className="text-red-500">.</span>
        </h1>

        <a
          href="/workspace"
          className="rounded-full bg-[#17232d] px-6 py-3 text-sm text-white hover:bg-[#293b49]"
        >
          Open Workspace →
        </a>
      </nav>

      <section className="mx-auto flex min-h-[75vh] max-w-5xl flex-col items-center justify-center px-6 text-center">
        <p className="mb-6 text-sm font-medium uppercase tracking-[0.2em] text-red-500">
          Your AI project brief assistant
        </p>

        <h2 className="max-w-3xl text-5xl font-semibold leading-tight md:text-7xl">
          Turn vague ideas into
          <span className="text-red-500"> clear plans.</span>
        </h2>

        <p className="mt-8 max-w-xl text-lg leading-relaxed text-gray-600">
          BriefReady helps freelancers transform unclear client requests
          into structured, actionable website project briefs.
        </p>

        <a
          href="/workspace"
          className="mt-10 rounded-full bg-red-500 px-8 py-4 font-medium text-white transition hover:bg-red-600"
        >
          Create a project brief →
        </a>
      </section>
    </main>
  );
}
