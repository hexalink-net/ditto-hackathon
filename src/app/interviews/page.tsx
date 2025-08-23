import Link from "next/link";
import { getInterviews } from "@/lib/supabase/server";

export default async function Interviews() {
  const { data: interviews, error } = await getInterviews();

  if (error) {
    console.error("Error fetching interviews:", error);
  }

  return (
    <div className="font-sans min-h-screen">
      {/* Fixed Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center">
          <Link href="/">
            <button className="rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 transition-colors flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 font-medium text-sm h-10 px-4 cursor-pointer">
              <span className="text-gray-700 dark:text-gray-300">← Back</span>
            </button>
          </Link>
        </div>
      </nav>

      {/* Main Content with top padding to account for fixed nav */}
      <div className="pt-10 grid grid-rows-[20px_1fr_20px] items-center justify-items-center p-8 pb-20 gap-16">
        <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start w-full max-w-4xl">
          <h1 className="text-5xl font-bold text-center">Interviews</h1>
        
        <div className="flex justify-between items-center w-full">
          <p className="font-mono text-lg">
            Manage your interview sessions
          </p>
          <Link href="/interviews/create">
            <button className="rounded-lg border-2 border-purple-500 bg-purple-100 dark:bg-purple-900/20 transition-colors flex items-center justify-center hover:bg-purple-200 dark:hover:bg-purple-900/40 font-medium text-sm sm:text-base h-12 px-6 cursor-pointer">
              <span className="text-purple-700 dark:text-purple-300 font-semibold">Create</span>
            </button>
          </Link>
        </div>

        <div className="w-full">
          {interviews && interviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {interviews.map((interview) => (
                <Link href={`/interviews/${interview.id}`} key={interview.id}>
                  <div
                    className="bg-white dark:bg-gray-800 border-2 border-purple-500 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3">
                      {interview.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                      {interview.description && interview.description.length > 120 
                        ? `${interview.description.substring(0, 120)}...` 
                        : interview.description || "No description available"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center min-h-[200px] border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
              <p className="font-mono text-gray-500 dark:text-gray-400 text-center">
                There&apos;s no interview yet, let&apos;s create one
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  </div>
  );
}