"use client";

import { useState, useEffect } from "react";
import { getEmployees } from "@/lib/supabase/server";
import Link from "next/link";

interface EmployeeData {
  id: string;
  fullName: string;
  email: string;
  position: string;
  transcript: string | null;
  createdAt: string;
}

interface EmployeesTabProps {
  trainingId: string;
  refreshTrigger?: number;
}

export default function EmployeesTab({ trainingId, refreshTrigger }: EmployeesTabProps) {
  const [employees, setEmployees] = useState<EmployeeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const { data, error } = await getEmployees(trainingId);
        
        if (error) {
          console.error("Error fetching employees:", error);
          setError("Failed to load employees");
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

    fetchEmployees();
  }, [trainingId, refreshTrigger]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-center min-h-[200px]">
          <p className="text-gray-500 dark:text-gray-400">Loading employees...</p>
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
            No employees added yet. Click &quot;Add Employee&quot; to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map((employee) => (
          <Link href={`/trainings/${trainingId}/employees/${employee.id}`} key={employee.id}>
            <div
              key={employee.id}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Employee Image Placeholder */}
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center mr-4">
                  <svg
                    className="w-8 h-8 text-gray-400 dark:text-gray-500"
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
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {employee.fullName}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {employee.email}
                  </p>
                </div>
              </div>

              {/* Status */}
              <div className="mb-3">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    employee.transcript
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                  }`}
                >
                  {employee.transcript ? "Training Completed" : "Waiting for Training"}
                </span>
              </div>

              {/* Experience Preview */}
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <p className="line-clamp-3">
                  {employee.position.length > 100
                    ? `${employee.position.substring(0, 100)}...`
                    : employee.position}
                </p>
              </div>

              {/* Created Date */}
              <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Added: {new Date(employee.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
