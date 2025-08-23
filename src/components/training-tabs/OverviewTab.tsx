import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Task {
  id: string;
  text: string;
  expectedAnswer: string;
  weight: number;
}

interface Training {
  id: string;
  title: string;
  description: string;
  scoringRules: string;
}

interface OverviewTabProps {
  training: Training;
  tasks: Task[];
}

export default function OverviewTab({ training, tasks }: OverviewTabProps) {
  const totalWeight = tasks.reduce((sum, task) => sum + task.weight, 0);

  return (
    <div className="space-y-6">
      {/* Training Information */}
      <Card className="p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Training Overview
        </h2>
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Description
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {training.description || "No description available"}
            </p>
          </div>
          
          {training.scoringRules && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Scoring Rules
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {training.scoringRules}
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Tasks Summary */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Tasks ({tasks.length})
          </h2>
          <Badge variant="outline" className="px-3 py-1">
            Total Weight: {totalWeight}
          </Badge>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">
              No tasks have been added to this training yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task, index) => (
              <div
                key={task.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                      Task {index + 1}
                    </Badge>
                    <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                      Weight: {task.weight}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-1">
                      Task:
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400">
                      {task.text}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-1">
                      Expected Answer:
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400">
                      {task.expectedAnswer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-purple-600 mb-2">
            {tasks.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Total Tasks
          </div>
        </Card>

        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">
            {totalWeight}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Total Weight
          </div>
        </Card>

        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">
            {tasks.length > 0 ? (totalWeight / tasks.length).toFixed(1) : 0}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Avg Weight
          </div>
        </Card>
      </div>
    </div>
  );
}
