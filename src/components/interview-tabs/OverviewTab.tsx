"use client";

import { useState } from "react";
import { Question } from "@/types/interview";

interface InterviewData {
  id: string;
  title: string;
  description: string;
  scoringRules: string;
}

interface OverviewTabProps {
  interview: InterviewData | null;
  questions: Question[] | null;
}

export default function OverviewTab({ interview, questions }: OverviewTabProps) {
  const [showFullScoringRules, setShowFullScoringRules] = useState(false);
  const scoringRules = interview?.scoringRules || "No scoring rules defined";
  const maxHeight = 120; // pixels

  return (
    <div className="space-y-6">
      {/* Scoring Rules */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Scoring Rules
        </h3>
        <div className="relative">
          <div 
            className={`text-gray-700 dark:text-gray-300 whitespace-pre-wrap transition-all duration-300 ${
              showFullScoringRules ? '' : 'overflow-hidden'
            }`}
            style={!showFullScoringRules ? { maxHeight: `${maxHeight}px` } : {}}
          >
            {scoringRules}
          </div>
          {!showFullScoringRules && scoringRules.length > 200 && (
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white dark:from-gray-800 to-transparent"></div>
          )}
        </div>
        {scoringRules.length > 200 && (
          <button
            onClick={() => setShowFullScoringRules(!showFullScoringRules)}
            className="mt-3 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium text-sm transition-colors"
          >
            {showFullScoringRules ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      {/* Questions */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Questions ({questions?.length || 0})
        </h3>
        {questions && questions.length > 0 ? (
          <div className="space-y-4">
            {questions.map((question, index) => (
              <div key={question.id} className="border-l-4 border-purple-500 pl-4 py-2">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">
                    Question {index + 1}
                  </h4>
                  <span className="text-sm bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-1 rounded">
                    Weight: {question.weight}
                  </span>
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-3">
                  {question.question}
                </p>
                <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Expected Answer:
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    {question.expectedAnswer}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 italic">
            No questions added yet
          </p>
        )}
      </div>
    </div>
  );
}
