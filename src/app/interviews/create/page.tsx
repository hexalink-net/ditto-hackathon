"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createNewInterview } from "@/lib/supabase/server";
import { useRouter } from 'next/navigation';

interface Question {
  id: string;
  question: string;
  expectedAnswer: string;
  weight: number;
}

export default function CreateInterview() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scoringRules, setScoringRules] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);

  const addQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      question: "",
      expectedAnswer: "",
      weight: 1,
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, field: keyof Question, value: string | number) => {
    setQuestions(questions.map(q => 
      q.id === id ? { ...q, [field]: value } : q
    ));
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    const interview = {
      title,
      description,
      scoringRules,
      questions,
    };

    console.log(interview);
    const { data, error, questions: insertedQuestions, questionsError } = await createNewInterview(interview);
    if (error) {
      console.error(error);
    }
    if (questionsError) {
      console.error(questionsError);
    }
    if (data) {
      console.log(data);
    }
    if (insertedQuestions) {
      console.log(insertedQuestions);
    }
    router.push(`/interviews`);
  };

  return (
    <div className="font-sans min-h-screen">
      {/* Fixed Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center">
          <Link href="/interviews">
            <button className="rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 transition-colors flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 font-medium text-sm h-10 px-4 cursor-pointer">
              <span className="text-gray-700 dark:text-gray-300">← Back</span>
            </button>
          </Link>
        </div>
      </nav>

      {/* Main Content with top padding to account for fixed nav */}
      <div className="pt-16 grid grid-rows-[20px_1fr_20px] items-center justify-items-center p-8 pb-20 gap-16">
        <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start w-full max-w-4xl">
          <h1 className="text-5xl font-bold text-center">Create Interview</h1>
          
          <form onSubmit={handleSubmit} className="w-full space-y-6">
            {/* Title Field */}
            <div className="space-y-2">
              <label htmlFor="title" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Title:
              </label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter interview title"
                required
              />
            </div>

            {/* Description Field */}
            <div className="space-y-2">
              <label htmlFor="description" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Description:
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter interview description"
                rows={3}
                className="file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex w-full min-w-0 rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive resize-vertical"
                required
              />
            </div>

            {/* Scoring Rules Field */}
            <div className="space-y-2">
              <label htmlFor="scoringRules" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Scoring rules:
              </label>
              <textarea
                id="scoringRules"
                value={scoringRules}
                onChange={(e) => setScoringRules(e.target.value)}
                placeholder="Enter Scoring rules for the interview"
                rows={4}
                className="file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex w-full min-w-0 rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive resize-vertical"
              />
            </div>

            {/* Questions Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Questions:
                </label>
                <Button
                  type="button"
                  onClick={addQuestion}
                  variant="outline"
                  size="sm"
                >
                  Add New Question
                </Button>
              </div>

              {questions.length === 0 && (
                <div className="flex items-center justify-center min-h-[100px] border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                  <p className="font-mono text-gray-500 dark:text-gray-400 text-center">
                    No questions added yet. Click &quot;Add New Question&quot; to get started.
                  </p>
                </div>
              )}

              {questions.map((question, index) => (
                <div key={question.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-4 bg-gray-50 dark:bg-gray-800/50">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      Question {index + 1}
                    </h3>
                    <Button
                      type="button"
                      onClick={() => removeQuestion(question.id)}
                      variant="destructive"
                      size="sm"
                    >
                      Remove
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {/* Question Field */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Question:
                      </label>
                      <Input
                        type="text"
                        value={question.question}
                        onChange={(e) => updateQuestion(question.id, "question", e.target.value)}
                        placeholder="Enter the interview question"
                        required
                      />
                    </div>

                    {/* Expected Answer Field */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Expected Answer:
                      </label>
                      <textarea
                        value={question.expectedAnswer}
                        onChange={(e) => updateQuestion(question.id, "expectedAnswer", e.target.value)}
                        placeholder="Enter the expected answer or key points"
                        rows={3}
                        className="file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex w-full min-w-0 rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive resize-vertical"
                        required
                      />
                    </div>

                    {/* Weight Field */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Weight (importance for scoring):
                      </label>
                      <Input
                        type="number"
                        min="1"
                        max="10"
                        value={question.weight}
                        onChange={(e) => updateQuestion(question.id, "weight", parseInt(e.target.value) || 1)}
                        placeholder="1-10"
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-6">
              <Button onClick={handleSubmit} type="submit" size="lg">
                Create Interview
              </Button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}