import { useState, useEffect } from "react";
import FormCard from "./FormCard";
import SearchBar from "./SearchBar";

function App() {
  const [forms, setForms] = useState([]);
  const [groupedForms, setGroupedForms] = useState({});
  const [filteredForms, setFilteredForms] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("all"); // 'all' or 'grouped'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadForms();
  }, []);

  useEffect(() => {
    filterAndSortForms();
  }, [forms, searchQuery, sortBy, viewMode]);

  const loadForms = () => {
    setLoading(true);
    chrome.storage.local.get(null, (items) => {
      const formData = [];
      const grouped = {};

      for (const [key, value] of Object.entries(items)) {
        if (key.startsWith("formCapture_")) {
          const timestamp = parseInt(key.replace("formCapture_", ""));

          // Handle both old and new format
          const dataUrl = typeof value === "string" ? value : value.dataUrl;
          const formName = typeof value === "object" ? value.formName : "";
          const pageNumber =
            typeof value === "object" ? value.pageNumber : null;
          const pageLabel = typeof value === "object" ? value.pageLabel : "";
          const isMultiPage =
            typeof value === "object" ? value.isMultiPage : false;
          const sessionId = typeof value === "object" ? value.sessionId : key;

          const formItem = {
            key,
            dataUrl,
            formName,
            pageNumber,
            pageLabel,
            isMultiPage,
            sessionId,
            timestamp,
            date: new Date(timestamp),
          };

          formData.push(formItem);

          // Group by session ID for multi-page forms
          if (sessionId) {
            if (!grouped[sessionId]) {
              grouped[sessionId] = [];
            }
            grouped[sessionId].push(formItem);
          }
        }
      }

      // Sort pages within each group
      Object.keys(grouped).forEach((sessionId) => {
        grouped[sessionId].sort(
          (a, b) => (a.pageNumber || 0) - (b.pageNumber || 0)
        );
      });

      setForms(formData);
      setGroupedForms(grouped);
      setLoading(false);
    });
  };

  const filterAndSortForms = () => {
    let filtered = [...forms];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((form) => {
        const dateStr = form.date.toLocaleString().toLowerCase();
        const formNameMatch =
          form.formName && form.formName.toLowerCase().includes(query);
        const pageLabelMatch =
          form.pageLabel && form.pageLabel.toLowerCase().includes(query);
        return (
          dateStr.includes(query) ||
          form.key.toLowerCase().includes(query) ||
          formNameMatch ||
          pageLabelMatch
        );
      });
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === "newest") {
        return b.timestamp - a.timestamp;
      } else {
        return a.timestamp - b.timestamp;
      }
    });

    setFilteredForms(filtered);
  };

  const handleDownload = (key) => {
    chrome.runtime.sendMessage({ action: "downloadMHTML", key }, (response) => {
      if (response?.success) {
        console.log("Download initiated");
      }
    });
  };

  const handleDelete = (key) => {
    chrome.runtime.sendMessage({ action: "deleteMHTML", key }, (response) => {
      if (response?.success) {
        setForms(forms.filter((form) => form.key !== key));
      }
    });
  };

  const handleDeleteSession = (sessionId) => {
    chrome.runtime.sendMessage(
      { action: "deleteSession", sessionId },
      (response) => {
        if (response?.success) {
          setForms(forms.filter((form) => form.sessionId !== sessionId));
        }
      }
    );
  };

  const handleRefresh = () => {
    loadForms();
  };

  const getSessionForms = (sessionId) => {
    return groupedForms[sessionId] || [];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-5">
        <div className="text-center py-10 text-gray-600">Loading forms...</div>
      </div>
    );
  }

  // Get unique sessions for grouped view
  const uniqueSessions = [...new Set(forms.map((f) => f.sessionId))];

  return (
    <div className="min-h-screen bg-gray-50 p-5">
      <header className="mb-6">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-semibold text-gray-900">
            Form Captures
          </h1>
          <button
            onClick={handleRefresh}
            className="px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm text-gray-700"
            title="Refresh forms"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </button>
        </div>
        <p className="text-sm text-gray-600">
          {forms.length} saved form{forms.length !== 1 ? "s" : ""}
        </p>
      </header>

      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setViewMode("all")}
          className={`px-4 py-2 rounded-lg text-sm transition-colors ${
            viewMode === "all"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          All Pages
        </button>
        <button
          onClick={() => setViewMode("grouped")}
          className={`px-4 py-2 rounded-lg text-sm transition-colors ${
            viewMode === "grouped"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          Grouped by Form
        </button>
      </div>

      <SearchBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />

      <div className="flex flex-col gap-4">
        {viewMode === "all" ? (
          // Show all forms individually
          filteredForms.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-lg text-gray-600 text-sm mt-5">
              {searchQuery
                ? "No forms found matching your search"
                : "No forms captured yet"}
            </div>
          ) : (
            filteredForms.map((form) => (
              <FormCard
                key={form.key}
                form={form}
                onDownload={handleDownload}
                onDelete={handleDelete}
              />
            ))
          )
        ) : // Show grouped by session
        uniqueSessions.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-lg text-gray-600 text-sm mt-5">
            No forms captured yet
          </div>
        ) : (
          uniqueSessions.map((sessionId) => {
            const sessionForms = getSessionForms(sessionId);
            if (sessionForms.length === 0) return null;

            const formName = sessionForms[0].formName || "Untitled Form";
            const hasMultiplePages = sessionForms.length > 1;

            return (
              <div
                key={sessionId}
                className="bg-white rounded-lg p-4 shadow-sm"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {formName}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {sessionForms.length} page
                      {sessionForms.length !== 1 ? "s" : ""} captured
                    </p>
                  </div>
                  {hasMultiplePages && (
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            `Delete all ${sessionForms.length} pages of this form?`
                          )
                        ) {
                          handleDeleteSession(sessionId);
                        }
                      }}
                      className="px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors"
                    >
                      Delete All
                    </button>
                  )}
                </div>
                <div className="space-y-3">
                  {sessionForms.map((form) => (
                    <FormCard
                      key={form.key}
                      form={form}
                      onDownload={handleDownload}
                      onDelete={handleDelete}
                      compact={true}
                    />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default App;
