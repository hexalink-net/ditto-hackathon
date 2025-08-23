"use client";

import { useState, useEffect } from "react";
import { getCandidatesWithScores } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CandidateWithScore {
  id: string;
  fullName: string;
  email: string;
  totalScore: number;
}

interface RankingTabProps {
  interviewId: string;
}

export default function RankingTab({ interviewId }: RankingTabProps) {
  const [candidates, setCandidates] = useState<CandidateWithScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCandidatesWithScores() {
      try {
        setLoading(true);
        const { data, error } = await getCandidatesWithScores(interviewId);
        
        if (error) {
          console.error("Error fetching candidates with scores:", error);
          setError("Failed to load ranking data");
          return;
        }

        setCandidates(data || []);
      } catch (err) {
        console.error("Unexpected error:", err);
        setError("An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchCandidatesWithScores();
  }, [interviewId]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800 border-green-200";
    if (score >= 60) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    if (score >= 40) return "bg-orange-100 text-orange-800 border-orange-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Poor";
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-center min-h-[200px]">
          <p className="text-gray-500 dark:text-gray-400">Loading rankings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-center min-h-[200px]">
          <p className="text-red-500">{error}</p>
        </div>
      </div>
    );
  }

  if (candidates.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-center min-h-[200px]">
          <p className="text-gray-500 dark:text-gray-400 text-center">
            No rankings available. Candidates need to complete interviews to appear in the ranking.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Candidate Rankings
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {candidates.length} candidate{candidates.length !== 1 ? 's' : ''} ranked by performance
          </p>
        </div>
        <Badge variant="outline" className="px-3 py-1">
          {candidates.filter(c => c.totalScore > 0).length} scored
        </Badge>
      </div>

      {/* Rankings List */}
      <div className="space-y-4">
        {candidates.map((candidate, index) => (
          <Card key={candidate.id} className="p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              {/* Rank and Candidate Info */}
              <div className="flex items-center space-x-4">
                {/* Rank Badge */}
                <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                  index === 0 ? 'bg-yellow-100 text-yellow-800 border-2 border-yellow-300' :
                  index === 1 ? 'bg-gray-100 text-gray-800 border-2 border-gray-300' :
                  index === 2 ? 'bg-orange-100 text-orange-800 border-2 border-orange-300' :
                  'bg-purple-100 text-purple-800 border-2 border-purple-300'
                }`}>
                  {index + 1}
                </div>

                {/* Candidate Details */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {candidate.fullName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {candidate.email}
                  </p>
                </div>
              </div>

              {/* Score */}
              <div className="flex items-center space-x-3">
                {candidate.totalScore > 0 ? (
                  <>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {candidate.totalScore.toFixed(1)}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        out of 100
                      </div>
                    </div>
                    <Badge className={`${getScoreColor(candidate.totalScore)} border`}>
                      {getScoreLabel(candidate.totalScore)}
                    </Badge>
                  </>
                ) : (
                  <div className="text-right">
                    <div className="text-lg font-medium text-gray-400 dark:text-gray-500">
                      No Score
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">
                      Interview pending
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Summary Stats */}
      {candidates.filter(c => c.totalScore > 0).length > 0 && (
        <Card className="p-6 bg-gray-50 dark:bg-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Performance Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {candidates.filter(c => c.totalScore > 0).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Candidates Scored
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {candidates.filter(c => c.totalScore >= 60).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Passing Score (≥60)
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {(candidates.filter(c => c.totalScore > 0).reduce((sum, c) => sum + c.totalScore, 0) / 
                  candidates.filter(c => c.totalScore > 0).length).toFixed(1)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Average Score
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}