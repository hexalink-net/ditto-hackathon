"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createNewTraining } from "@/lib/supabase/server";
import { useRouter } from 'next/navigation';

interface Task {
  id: string;
  text: string;
  expectedAnswer: string;
  weight: number;
}

export default function CreateTraining() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scoringRules, setScoringRules] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  const addTask = () => {
    const newTask: Task = {
      id: Date.now().toString(),
      text: "",
      expectedAnswer: "",
      weight: 1,
    };
    setTasks([...tasks, newTask]);
  };

  const updateTask = (id: string, field: keyof Task, value: string | number) => {
    setTasks(tasks.map(t => 
      t.id === id ? { ...t, [field]: value } : t
    ));
  };

  const removeTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    const training = {
      title,
      description,
      scoringRules,
      tasks,
    };

    console.log(training);
    const { data, error, tasks: insertedTasks, tasksError } = await createNewTraining(training);
    if (error) {
      console.error(error);
    }
    if (tasksError) {
      console.error(tasksError);
    }
    if (data) {
      console.log(data);
    }
    if (insertedTasks) {
      console.log(insertedTasks);
    }
    router.push(`/trainings`);
  };

  return (
    <div className="font-sans min-h-screen">
      {/* Fixed Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center">
          <Link href="/trainings">
            <button className="rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 transition-colors flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 font-medium text-sm h-10 px-4 cursor-pointer">
              <span className="text-gray-700 dark:text-gray-300">← Back</span>
            </button>
          </Link>
        </div>
      </nav>

      {/* Main Content with top padding to account for fixed nav */}
      <div className="pt-16 grid grid-rows-[20px_1fr_20px] items-center justify-items-center p-8 pb-20 gap-16">
        <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start w-full max-w-4xl">
          <h1 className="text-5xl font-bold text-center">Create Training</h1>
          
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
                placeholder="Enter training title"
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
                placeholder="Enter training description"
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
                placeholder="Enter scoring rules for the training"
                rows={4}
                className="file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex w-full min-w-0 rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive resize-vertical"
              />
            </div>

            {/* Tasks Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Tasks:
                </label>
                <Button
                  type="button"
                  onClick={addTask}
                  variant="outline"
                  size="sm"
                >
                  Add New Task
                </Button>
              </div>

              {tasks.length === 0 && (
                <div className="flex items-center justify-center min-h-[100px] border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                  <p className="font-mono text-gray-500 dark:text-gray-400 text-center">
                    No tasks added yet. Click &quot;Add New Task&quot; to get started.
                  </p>
                </div>
              )}

              {tasks.map((task, index) => (
                <div key={task.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-4 bg-gray-50 dark:bg-gray-800/50">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      Task {index + 1}
                    </h3>
                    <Button
                      type="button"
                      onClick={() => removeTask(task.id)}
                      variant="destructive"
                      size="sm"
                    >
                      Remove
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {/* Task Field */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Task:
                      </label>
                      <Input
                        type="text"
                        value={task.text}
                        onChange={(e) => updateTask(task.id, "text", e.target.value)}
                        placeholder="Enter the training task"
                        required
                      />
                    </div>

                    {/* Expected Answer Field */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Expected Answer:
                      </label>
                      <textarea
                        value={task.expectedAnswer}
                        onChange={(e) => updateTask(task.id, "expectedAnswer", e.target.value)}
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
                        value={task.weight}
                        onChange={(e) => updateTask(task.id, "weight", parseInt(e.target.value) || 1)}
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
                Create Training
              </Button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}