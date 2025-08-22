import Link from "next/link";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <h1 className="text-5xl font-bold text-center">Ditto.ai</h1>
        <p className="font-mono list-inside list-decimal text-lg text-center">
          Let Ditto help you with:
        </p>
        <div className="flex gap-4 items-center flex-col sm:flex-row">
          <Link href="/interviews">
            <div className="rounded-lg border-2 border-purple-500 bg-purple-100 dark:bg-purple-900/20 transition-colors flex items-center justify-center hover:bg-purple-200 dark:hover:bg-purple-900/40 font-medium text-sm sm:text-base h-20 sm:h-24 px-6 sm:px-8 w-full sm:w-auto min-w-[200px] cursor-pointer">
              <div className="text-center">
                <div className="text-purple-700 dark:text-purple-300 text-lg font-semibold">Interview</div>
                <div className="text-purple-600 dark:text-purple-400 text-sm">Conduct & Assess Interview</div>
              </div>
            </div>
          </Link>
          <Link href="/trainings">
            <div className="rounded-lg border-2 border-purple-500 bg-purple-100 dark:bg-purple-900/20 transition-colors flex items-center justify-center hover:bg-purple-200 dark:hover:bg-purple-900/40 font-medium text-sm sm:text-base h-20 sm:h-24 px-6 sm:px-8 w-full sm:w-auto min-w-[200px] cursor-pointer">
              <div className="text-center">
                <div className="text-purple-700 dark:text-purple-300 text-lg font-semibold">Training</div>
                <div className="text-purple-600 dark:text-purple-400 text-sm">Coach & Train Employees</div>
              </div>
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
