import React from "react";
import { FaTimes, FaUserClock } from "react-icons/fa";

export function getSavedLogins(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRecentLogin(storageKey, entry, idField) {
  try {
    const existing = getSavedLogins(storageKey);
    const entryId = (entry?.[idField] || "").trim().toLowerCase();
    const filtered = existing.filter(
      (item) => (item?.[idField] || "").trim().toLowerCase() !== entryId
    );
    const updated = [{ ...entry, savedAt: Date.now() }, ...filtered].slice(0, 5);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function removeSavedLogin(storageKey, idValue, idField) {
  try {
    const existing = getSavedLogins(storageKey);
    const targetId = (idValue || "").trim().toLowerCase();
    const updated = existing.filter(
      (item) => (item?.[idField] || "").trim().toLowerCase() !== targetId
    );
    localStorage.setItem(storageKey, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

/**
 * Displays recently saved credentials for a portal and fills all login fields on click.
 */
function SavedLoginDropdown({
  items,
  visible,
  idField,
  subtitleFn,
  onSelect,
  onRemove,
  onClose,
}) {
  if (!visible || !items || items.length === 0) {
    return null;
  }

  return (
    <div
      className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl bg-slate-900 text-white shadow-2xl border border-slate-700 overflow-hidden"
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800 text-xs text-slate-300 font-medium">
        <span className="flex items-center gap-1.5">
          <FaUserClock className="text-blue-400" />
          Saved info
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
          title="Close"
        >
          <FaTimes className="text-xs" />
        </button>
      </div>

      <div className="max-h-52 overflow-y-auto divide-y divide-slate-800/80">
        {items.map((item, idx) => {
          const primaryId = item[idField];
          const subtitle = subtitleFn ? subtitleFn(item) : "";
          return (
            <div
              key={`${primaryId}-${idx}`}
              onClick={() => onSelect(item)}
              className="flex items-center justify-between px-3.5 py-2.5 hover:bg-slate-800 cursor-pointer transition"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white truncate">
                    {primaryId}
                  </span>
                  {idx === 0 && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-600/30 text-blue-300 border border-blue-500/40">
                      Last used
                    </span>
                  )}
                </div>
                {subtitle && (
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {subtitle}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(primaryId);
                }}
                className="text-slate-500 hover:text-red-400 p-1 ml-2 shrink-0 cursor-pointer"
                title="Remove saved login"
              >
                <FaTimes className="text-xs" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SavedLoginDropdown;
