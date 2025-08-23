"use client";

import Link from "next/link";
import { useState, useEffect, use } from "react";
import { Button } from "@/components/ui/button";
import { getTrainingDetails } from "@/lib/supabase/server";
import OverviewTab from "@/components/training-tabs/OverviewTab";
import CandidatesTab from "@/components/training-tabs/CandidatesTab";
import RankingTab from "@/components/training-tabs/RankingTab";
import AddCandidateModal from "@/components/AddCandidateModal";
import ConductInterviewModal from "@/components/ConductInterviewModal";
import { Task } from "@/types/training";

export default function TrainingDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [activeTab, setActiveTab] = useState("overview");
  const [training, setTraining] = useState<{id: string, title: string, description: string, scoringRules: string} | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddCandidateModalOpen, setIsAddCandidateModalOpen] = useState(false);
  const [isConductTrainingModalOpen, setIsConductTrainingModalOpen] = useState(false);
  const [refreshCandidates, setRefreshCandidates] = useState(0);

  useEffect(() => {
    async function fetchTrainingData() {
      try {
        const { data, error, tasks: taskData, tasksError } = await getTrainingDetails(resolvedParams.id);
        
        if (error) {
          console.error("Error fetching training:", error);
          setError("Failed to load training details");
          return;
        }

        if (tasksError) {
          console.error("Error fetching tasks:", tasksError);
        }

        setTraining(data || null);
        setTasks(taskData || []);
      } catch (err) {
        console.error("Unexpected error:", err);
        setError("An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchTrainingData();
  }, [resolvedParams.id]);

  if (loading) {
    return (
      <div className="font-sans min-h-screen">
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-500 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !training) {
    return (
      <div className="font-sans min-h-screen">
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-red-500">
            {error || "Training not found"}
          </p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "candidates", label: "Candidates" },
    { id: "ranking", label: "Ranking" },
  ];

  return (
    <div className="font-sans min-h-screen">
      {/* Fixed Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center">
          <Link href="/trainings">
            <button className="rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 transition-colors flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 font-medium text-sm h-10 px-4 cursor-pointer">
              <span className="text-gray-700 dark:text-gray-300">← Back</span>
            </button>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-16 px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="pt-15 text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              {training.title}
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
              {training.description}
            </p>
            
            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button 
                size="lg" 
                className="bg-purple-600 hover:bg-purple-700"
                onClick={() => setIsConductTrainingModalOpen(true)}
              >
                Conduct Training
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => setIsAddCandidateModalOpen(true)}
              >
                Add Candidate
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
            <nav className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? "border-purple-500 text-purple-600 dark:text-purple-400"
                      : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="min-h-[400px]">
            {activeTab === "overview" && (
              <OverviewTab training={training} tasks={tasks} />
            )}
            {activeTab === "candidates" && <CandidatesTab trainingId={resolvedParams.id} refreshTrigger={refreshCandidates} />}
            {activeTab === "ranking" && <RankingTab trainingId={resolvedParams.id} />}
          </div>
        </div>
      </div>

      {/* Add Candidate Modal */}
      <AddCandidateModal
        isOpen={isAddCandidateModalOpen}
        interviewId={resolvedParams.id}
        onClose={() => setIsAddCandidateModalOpen(false)}
        onSuccess={() => {
          // Refresh candidates list and switch to candidates tab
          setRefreshCandidates(prev => prev + 1);
          setActiveTab("candidates");
          console.log("Candidate added successfully!");
        }}
      />

      {/* Conduct Training Modal */}
      <ConductInterviewModal
        isOpen={isConductTrainingModalOpen}
        interviewId={resolvedParams.id}
        interviewTitle={training.title}
        onClose={() => setIsConductTrainingModalOpen(false)}
      />
    </div>
  );
}
