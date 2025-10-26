import { FaDownload } from "react-icons/fa";
import { MdDelete } from "react-icons/md";

function FormCard({ form, onDownload, onDelete }) {
  const formatDate = (date) => {
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getFormName = () => {
    return `${form.formName}`;
  };

  return (
    <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-medium text-gray-900 truncate mb-1">
            {getFormName()}
          </h3>
          <p className="text-sm text-gray-600">{formatDate(form.date)}</p>
        </div>

        <div className="flex gap-1">
          <button
            className="w-8 h-8 rounded-md flex items-center justify-center text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-all"
            onClick={() => onDownload(form.key)}
            title="Download"
          >
            <FaDownload className="w-5 h-5" />
          </button>

          <button
            className="w-8 h-8 rounded-md flex items-center justify-center text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all"
            onClick={() => {
              if (confirm("Delete this form capture?")) {
                onDelete(form.key);
              }
            }}
            title="Delete"
          >
            <MdDelete className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default FormCard;
