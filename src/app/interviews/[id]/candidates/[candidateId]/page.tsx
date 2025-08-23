"use client";

import Link from "next/link";
import { useState, useEffect, use } from "react";
import { getCandidateDetails } from "@/lib/supabase/server";

interface CandidateData {
  id: string;
  full_name: string;
  email: string;
  experience: string;
  transcript: string | null;
  created_at: string;
}

interface InterviewScore {
  id: string;
  total_score: number;
  detail_scores: Array<{
    id: string;
    question: string;
    score: number;
    reasoning: string;
  }>;
}

interface CandidateDetailProps {
  params: Promise<{ id: string; candidateId: string }>;
}

export default function CandidateDetail({ params }: CandidateDetailProps) {
  const resolvedParams = use(params);
  const [candidate, setCandidate] = useState<CandidateData | null>(null);
  const [interviewScore, setInterviewScore] = useState<InterviewScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCandidateData() {
      try {
        const { data, error, interview_scores, interview_scores_error } = await getCandidateDetails(resolvedParams.candidateId);
        
        if (error) {
          console.error("Error fetching candidate:", error);
          setError("Failed to load candidate details");
          return;
        }

        setCandidate(data);
        
        // Set interview score if available
        if (interview_scores && !interview_scores_error) {
          console.log('Raw interview scores:', interview_scores);
          console.log('Detail scores type:', typeof interview_scores.detail_scores);
          console.log('Detail scores value:', interview_scores.detail_scores);
          
          // Parse detail_scores if it's a string
          let parsedDetailScores;
          try {
            parsedDetailScores = typeof interview_scores.detail_scores === 'string' 
              ? JSON.parse(interview_scores.detail_scores)
              : interview_scores.detail_scores;
            
            console.log('Parsed detail scores:', parsedDetailScores);
          } catch (parseError) {
            console.error('Error parsing detail scores:', parseError);
            parsedDetailScores = [];
          }
          
          const parsedScore = {
            ...interview_scores,
            detail_scores: parsedDetailScores
          };
          setInterviewScore(parsedScore);
        }
      } catch (err) {
        console.error("Unexpected error:", err);
        setError("An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchCandidateData();
  }, [resolvedParams.candidateId]);

  if (loading) {
    return (
      <div className="font-sans min-h-screen">
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-500 dark:text-gray-400">Loading candidate details...</p>
        </div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="font-sans min-h-screen">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-red-500 mb-4">
              {error || "Candidate not found"}
            </p>
            <Link href={`/interviews/${resolvedParams.id}`}>
              <button className="text-purple-600 hover:text-purple-700 underline">
                Back to Interview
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
          <Link href={`/interviews/${resolvedParams.id}`}>
            <button className="rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 transition-colors flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 font-medium text-sm h-10 px-4 cursor-pointer">
              <span className="text-gray-700 dark:text-gray-300">← Back to Interview</span>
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
              {/* Candidate Avatar */}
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
              
              {/* Candidate Info */}
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  {candidate.full_name}
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-3">
                  {candidate.email}
                </p>
                
                {/* Status Badge */}
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    candidate.transcript
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                  }`}
                >
                  {candidate.transcript ? "Interview Completed" : "Waiting for Interview"}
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
                    {candidate.full_name}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Email Address
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">
                    {candidate.email}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Application Date
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">
                    {new Date(candidate.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Interview Status
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">
                    {candidate.transcript ? "Completed" : "Pending"}
                  </p>
                </div>
              </div>
            </div>

            {/* Experience */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Experience & Background
              </h2>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {candidate.experience}
                </p>
              </div>
            </div>

            {/* Interview Scoring */}
            {interviewScore && (
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Interview Scoring
                </h2>
                
                {/* Total Score */}
                <div className="mb-6">
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-200 dark:border-purple-700">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Total Score
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Overall interview performance
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                        {interviewScore.total_score}/100
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {interviewScore.total_score >= 80 ? 'Excellent' : 
                         interviewScore.total_score >= 60 ? 'Good' : 
                         interviewScore.total_score >= 40 ? 'Fair' : 'Poor'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detail Scores */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    Question-by-Question Breakdown
                  </h3>
                  <div className="space-y-4">
                    {Array.isArray(interviewScore.detail_scores) && interviewScore.detail_scores.map((detail, index) => (
                      <div key={detail.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center mb-2">
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mr-2">
                                Question {detail.id}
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
                              {detail.question}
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

            {/* Interview Transcript */}
            {candidate.transcript && (
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Interview Transcript
                </h2>
                <div className="prose dark:prose-invert max-w-none">
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                      {candidate.transcript}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Interview Not Completed Message */}
            {!candidate.transcript && (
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
                      Interview Pending
                    </h3>
                    <p className="text-yellow-700 dark:text-yellow-300 mt-1">
                      This candidate is waiting for their interview to be conducted. The transcript will appear here once the interview is completed.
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
