"use client";

import Link from "next/link";
import { useState, useEffect, use } from "react";
import { getEmployeeDetails } from "@/lib/supabase/server";

interface EmployeeData {
  id: string;
  full_name: string;
  email: string;
  position: string;
  transcript: string | null;
  created_at: string;
}

interface TrainingScore {
  id: string;
  total_score: number;
  detail_scores: Array<{
    id: string;
    task: string;
    score: number;
    reasoning: string;
  }>;
}

interface EmployeeDetailProps {
  params: Promise<{ id: string; employeeId: string }>;
}

export default function EmployeeDetail({ params }: EmployeeDetailProps) {
  const resolvedParams = use(params);
  const [employee, setEmployee] = useState<EmployeeData | null>(null);
  const [trainingScore, setTrainingScore] = useState<TrainingScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEmployeeData() {
      try {
        const { data, error, training_scores, training_scores_error } = await getEmployeeDetails(resolvedParams.employeeId);
        
        if (error) {
          console.error("Error fetching employee:", error);
          setError("Failed to load employee details");
          return;
        }

        setEmployee(data || null);
        
        // Set training score if available
        if (training_scores && !training_scores_error) {
          console.log('Raw training scores:', training_scores);
          console.log('Detail scores type:', typeof training_scores.detail_scores);
          console.log('Detail scores value:', training_scores.detail_scores);
          
          // Parse detail_scores if it's a string
          let parsedDetailScores;
          try {
            parsedDetailScores = typeof training_scores.detail_scores === 'string' 
              ? JSON.parse(training_scores.detail_scores)
              : training_scores.detail_scores;
            
            console.log('Parsed detail scores:', parsedDetailScores);
          } catch (parseError) {
            console.error('Error parsing detail scores:', parseError);
            parsedDetailScores = [];
          }
          
          const parsedScore = {
            ...training_scores,
            detail_scores: parsedDetailScores
          };
          setTrainingScore(parsedScore);
        }
      } catch (err) {
        console.error("Unexpected error:", err);
        setError("An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchEmployeeData();
  }, [resolvedParams.employeeId]);

  if (loading) {
    return (
      <div className="font-sans min-h-screen">
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-500 dark:text-gray-400">Loading employee details...</p>
        </div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="font-sans min-h-screen">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-red-500 mb-4">
              {error || "Employee not found"}
            </p>
            <Link href={`/trainings/${resolvedParams.id}`}>
              <button className="text-purple-600 hover:text-purple-700 underline">
                Back to Training
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="font-sans min-h-screen">
      {/* Fixed Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center">
          <Link href={`/trainings/${resolvedParams.id}`}>
            <button className="rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 transition-colors flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 font-medium text-sm h-10 px-4 cursor-pointer">
              <span className="text-gray-700 dark:text-gray-300">← Back to Training</span>
            </button>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-25 px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center mb-6">
              {/* Employee Avatar */}
              <div className="w-20 h-20 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center mr-6">
                <svg
                  className="w-12 h-12 text-gray-400 dark:text-gray-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              
              {/* Employee Info */}
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  {employee.full_name}
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-3">
                  {employee.email}
                </p>
                
                {/* Status Badge */}
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    employee.transcript
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                  }`}
                >
                  {employee.transcript ? "Training Completed" : "Waiting for Training"}
                </span>
              </div>
            </div>
          </div>

          {/* Content Sections */}
          <div className="space-y-8">
            {/* Basic Information */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Basic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Full Name
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">
                    {employee.full_name}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Email Address
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">
                    {employee.email}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Enrollment Date
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">
                    {new Date(employee.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Training Status
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">
                    {employee.transcript ? "Completed" : "Pending"}
                  </p>
                </div>
              </div>
            </div>

            {/* Experience */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Position
              </h2>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {employee.position}
                </p>
              </div>
            </div>

            {/* Training Scoring */}
            {trainingScore && (
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Training Scoring
                </h2>
                
                {/* Total Score */}
                <div className="mb-6">
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-200 dark:border-purple-700">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Total Score
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Overall training performance
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                        {trainingScore.total_score}/100
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {trainingScore.total_score >= 80 ? 'Excellent' : 
                         trainingScore.total_score >= 60 ? 'Good' : 
                         trainingScore.total_score >= 40 ? 'Fair' : 'Poor'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detail Scores */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    Task-by-Task Breakdown
                  </h3>
                  <div className="space-y-4">
                    {Array.isArray(trainingScore.detail_scores) && trainingScore.detail_scores.map((detail, index) => (
                      <div key={detail.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center mb-2">
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mr-2">
                                Task {detail.id}
                              </span>
                              <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                                detail.score >= 80 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                                detail.score >= 60 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                                detail.score >= 40 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                              }`}>
                                {detail.score}/100
                              </div>
                            </div>
                            <p className="text-gray-900 dark:text-gray-100 font-medium">
                              {detail.task}
                            </p>
                          </div>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            <span className="font-medium text-gray-900 dark:text-gray-100">Reasoning:</span> {detail.reasoning}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Training Transcript */}
            {employee.transcript && (
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Training Transcript
                </h2>
                <div className="prose dark:prose-invert max-w-none">
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                      {employee.transcript}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Training Not Completed Message */}
            {!employee.transcript && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
                <div className="flex items-center">
                  <svg
                    className="w-6 h-6 text-yellow-600 dark:text-yellow-400 mr-3"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <h3 className="text-lg font-medium text-yellow-800 dark:text-yellow-200">
                      Training Pending
                    </h3>
                    <p className="text-yellow-700 dark:text-yellow-300 mt-1">
                      This employee is waiting for their training to be conducted. The transcript will appear here once the training is completed.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
