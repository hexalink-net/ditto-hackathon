"use client";

import { useState, useEffect } from "react";
import { getCandidatesWithScores } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface EmployeeWithScore {
  id: string;
  fullName: string;
  email: string;
  totalScore: number;
}

interface RankingTabProps {
  trainingId: string;
}

export default function RankingTab({ trainingId }: RankingTabProps) {
  const [employees, setEmployees] = useState<EmployeeWithScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEmployeesWithScores() {
      try {
        setLoading(true);
        const { data, error } = await getCandidatesWithScores(trainingId);
        
        if (error) {
          console.error("Error fetching employees with scores:", error);
          setError("Failed to load ranking data");
          return;
        }

        setEmployees(data || []);
      } catch (err) {
        console.error("Unexpected error:", err);
        setError("An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchEmployeesWithScores();
  }, [trainingId]);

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

  if (employees.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-center min-h-[200px]">
          <p className="text-gray-500 dark:text-gray-400 text-center">
            No rankings available. Employees need to complete training to appear in the ranking.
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
            Training Rankings
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {employees.length} employee{employees.length !== 1 ? 's' : ''} ranked by performance
          </p>
        </div>
        <Badge variant="outline" className="px-3 py-1">
          {employees.filter(e => e.totalScore > 0).length} scored
        </Badge>
      </div>

      {/* Rankings List */}
      <div className="space-y-4">
        {employees.map((employee, index) => (
          <Card key={employee.id} className="p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              {/* Rank and Employee Info */}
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

                {/* Employee Details */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {employee.fullName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {employee.email}
                  </p>
                </div>
              </div>

              {/* Score */}
              <div className="flex items-center space-x-3">
                {employee.totalScore > 0 ? (
                  <>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {employee.totalScore.toFixed(1)}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        out of 100
                      </div>
                    </div>
                    <Badge className={`${getScoreColor(employee.totalScore)} border`}>
                      {getScoreLabel(employee.totalScore)}
                    </Badge>
                  </>
                ) : (
                  <div className="text-right">
                    <div className="text-lg font-medium text-gray-400 dark:text-gray-500">
                      No Score
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">
                      Training pending
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Summary Stats */}
      {employees.filter(e => e.totalScore > 0).length > 0 && (
        <Card className="p-6 bg-gray-50 dark:bg-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Performance Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {employees.filter(e => e.totalScore > 0).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Employees Scored
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {employees.filter(e => e.totalScore >= 60).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Passing Score (≥60)
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {(employees.filter(e => e.totalScore > 0).reduce((sum, e) => sum + e.totalScore, 0) / 
                  employees.filter(e => e.totalScore > 0).length).toFixed(1)}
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
