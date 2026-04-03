import { useState } from "react";
import { trackInteraction } from "../../services/interactionApi";
import AIReasoning from "../journey/AIReasoning";

export default function AdaptiveStarterTasks({ tasks, userId, explanations }) {
  const [skippedTasks, setSkippedTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);

  const handleTaskAction = async (taskIndex, action) => {
    if (action === "skip") {
      setSkippedTasks([...skippedTasks, taskIndex]);
      await trackInteraction(userId, "task_interaction", {
        taskId: String(taskIndex),
        action: "skipped"
      });
    } else if (action === "complete") {
      setCompletedTasks([...completedTasks, taskIndex]);
      await trackInteraction(userId, "task_interaction", {
        taskId: String(taskIndex),
        action: "completed"
      });
    }
  };

  const visibleTasks = tasks.filter((_, index) => !skippedTasks.includes(index));

  return (
    <div className="mb-8">
      <h3 className="text-lg font-medium text-gray-800 mb-2">
        Gentle ways to get started
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Low-risk activities to help you ease back in. Choose what feels comfortable.
      </p>

      {/* AI Reasoning */}
      {explanations && explanations.length > 0 && (
        <AIReasoning explanations={explanations} className="mb-6" />
      )}

      <div className="bg-white rounded-lg p-5 border border-gray-200">
        <ul className="space-y-3">
          {visibleTasks.map((task, idx) => {
            const taskIndex = tasks.indexOf(task);
            const isCompleted = completedTasks.includes(taskIndex);
            const taskText = typeof task === 'string' ? task : task.task;
            
            return (
              <li key={idx} className="flex items-start gap-3">
                <span className="text-primary-500 mt-1">•</span>
                <div className="flex-1">
                  <div className={`text-sm ${isCompleted ? 'text-gray-500 line-through' : 'text-gray-700'}`}>
                    {taskText}
                  </div>
                  {typeof task === 'object' && task.risk && (
                    <div className="text-xs text-gray-500 mt-1">
                      Risk: {task.risk} • {task.support}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!isCompleted && (
                    <>
                      <button
                        onClick={() => handleTaskAction(taskIndex, "complete")}
                        className="text-xs text-green-600 hover:text-green-700 px-2 py-1 rounded hover:bg-green-50 transition-colors"
                      >
                        Done
                      </button>
                      <button
                        onClick={() => handleTaskAction(taskIndex, "skip")}
                        className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
                      >
                        Skip
                      </button>
                    </>
                  )}
                  {isCompleted && (
                    <span className="text-xs text-green-600">✓ Completed</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        
        {skippedTasks.length > 0 && (
          <p className="text-xs text-gray-600 mt-4 italic">
            We've reshuffled suggestions based on what you've skipped. You can always come back to these.
          </p>
        )}
      </div>
    </div>
  );
}
