import { useState } from "react";

export default function KnowledgeTransferChecklist({ checklist }) {
  const [items, setItems] = useState(checklist);

  const toggleItem = (index) => {
    const updated = [...items];
    updated[index].completed = !updated[index].completed;
    setItems(updated);
  };

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200">
      <h3 className="text-lg font-medium text-gray-800 mb-2">
        Knowledge Transfer Checklist
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        These are suggestions to help maintain continuity. Check them off if they're helpful, or skip any that don't apply.
      </p>
      
      <div className="space-y-3">
        {items.map((item, index) => (
          <label
            key={index}
            className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
          >
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => toggleItem(index)}
              className="mt-1 w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <span className={`text-sm flex-1 ${item.completed ? 'text-gray-500 line-through' : 'text-gray-700'}`}>
              {item.item}
            </span>
          </label>
        ))}
      </div>
      
      <p className="text-xs text-gray-500 mt-4 italic">
        Remember: This is completely optional. Only do what feels helpful.
      </p>
    </div>
  );
}
