import { useState, useEffect } from "react";
import { FaShieldAlt, FaQuestionCircle, FaCog, FaArrowLeft, FaUserCircle, FaTimes } from "react-icons/fa";
import apiClient from "../services/apiClient";

const readLocalExaminerFallback = () => {
  let bank = {};
  try {
    const raw = localStorage.getItem("examiner_bank_details");
    if (raw) bank = JSON.parse(raw) || {};
  } catch {
    bank = {};
  }

  return {
    examiner_id: bank.examinerId || localStorage.getItem("examiner_id") || localStorage.getItem("examinerUserId") || "",
    name: bank.evaluatorName || localStorage.getItem("examinerName") || localStorage.getItem("userName") || "",
    email: bank.email || "",
    phone: bank.mobile || "",
    institute_id: localStorage.getItem("institute_id") || "",
    bank,
  };
};

const DetailRow = ({ label, value }) => (
  <div className="flex items-start justify-between gap-4 py-2 border-b border-slate-100 last:border-b-0">
    <span className="text-xs font-medium text-slate-500 uppercase tracking-wide shrink-0">{label}</span>
    <span className="text-sm font-medium text-slate-800 text-right break-all">{value || "—"}</span>
  </div>
);

function Navbar({ onBack, showExaminerProfile = false }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profile, setProfile] = useState(null);

  const isExaminerContext =
    showExaminerProfile ||
    (typeof window !== "undefined" &&
      window.location.pathname.startsWith("/examiner") &&
      Boolean(localStorage.getItem("examinerToken")?.trim() || localStorage.getItem("examiner_token")?.trim()));

  useEffect(() => {
    if (!isProfileOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsProfileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    const localFallback = readLocalExaminerFallback();
    setProfile((prev) => ({ ...(prev || {}), ...localFallback }));
    setProfileLoading(true);

    apiClient
      .get("/examiner/me/assignment")
      .then((res) => {
        const data = res?.data || {};
        const latestLocal = readLocalExaminerFallback();
        setProfile({
          ...latestLocal,
          ...data,
          examiner_id: data.examiner_id || latestLocal.examiner_id,
          name: data.name || latestLocal.name,
          email: data.email || latestLocal.email,
          phone: data.phone || latestLocal.phone,
          institute_id: data.institute_id || latestLocal.institute_id,
          bank: latestLocal.bank,
        });
      })
      .catch(() => {
        // Keep local fallback if API fails
      })
      .finally(() => setProfileLoading(false));

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isProfileOpen]);

  const bank = profile?.bank || {};
  const hasBankDetails = Boolean(bank.bankName || bank.ifsc || bank.accountNumber);

  return (
    <>
      <nav className="h-16 shrink-0 border-b bg-white flex justify-between items-center px-8">

        {/* Left Logo & Back Navigation */}
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 transition cursor-pointer flex items-center justify-center"
              title="Back to Portal Selection"
            >
              <FaArrowLeft className="text-sm" />
            </button>
          )}

          {onBack && <div className="h-5 w-px bg-slate-200"></div>}

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <FaShieldAlt className="text-blue-700 text-lg" />
            </div>

            <h1 className="text-2xl font-bold text-slate-800">
              OSM Portal
            </h1>
          </div>
        </div>

        {/* Right Icons */}
        <div className="flex items-center gap-6">

          <button className="text-gray-500 hover:text-blue-700 transition duration-200" title="Help">
            <FaQuestionCircle size={28} />
          </button>

          <button className="text-gray-500 hover:text-blue-700 transition duration-200" title="Settings">
            <FaCog size={28} />
          </button>

          {isExaminerContext && (
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className="text-gray-600 hover:text-blue-700 transition duration-200 cursor-pointer flex items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              title="Examiner Profile"
              aria-label="Examiner Profile"
            >
              <FaUserCircle size={30} />
            </button>
          )}

        </div>

      </nav>

      {/* Examiner Profile Dialog */}
      {isExaminerContext && isProfileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4"
          onClick={() => setIsProfileOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Examiner Profile Details"
          >
            {/* Dialog Header */}
            <div className="bg-gradient-to-r from-blue-700 to-blue-800 px-6 py-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center text-white">
                  <FaUserCircle size={32} />
                </div>
                <div>
                  <h2 className="text-lg font-bold leading-tight">
                    {profile?.name || "Examiner Profile"}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/20 font-medium">
                      {profile?.role || "EXAMINER"}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${profile?.is_active === false ? "bg-red-500/80" : "bg-emerald-500/80"}`}>
                      {profile?.is_active === false ? "Inactive" : "Active"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition cursor-pointer"
                aria-label="Close profile dialog"
              >
                <FaTimes size={18} />
              </button>
            </div>

            {/* Dialog Body */}
            <div className="px-6 py-4 max-h-[70vh] overflow-y-auto">
              {profileLoading && !profile?.examiner_id ? (
                <p className="text-sm text-slate-500 text-center py-6">Loading examiner details...</p>
              ) : (
                <>
                  <div className="mb-3">
                    <h3 className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1">
                      Account Details
                    </h3>
                    <DetailRow label="Examiner ID" value={profile?.examiner_id} />
                    <DetailRow label="Full Name" value={profile?.name} />
                    <DetailRow label="Email" value={profile?.email} />
                    <DetailRow label="Phone" value={profile?.phone} />
                    <DetailRow label="Date of Birth" value={profile?.dob} />
                    <DetailRow label="Institute ID" value={profile?.institute_id} />
                    <DetailRow label="Assigned Subject" value={profile?.assigned_subject} />
                    <DetailRow label="Session" value={profile?.session} />
                    {profile?.created_at && (
                      <DetailRow
                        label="Member Since"
                        value={new Date(profile.created_at).toLocaleDateString("en-GB")}
                      />
                    )}
                  </div>

                  {hasBankDetails && (
                    <div className="mt-4 pt-3 border-t border-slate-200">
                      <h3 className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1">
                        Banking Details
                      </h3>
                      <DetailRow label="Account Holder" value={bank.bankNameAsPerAccount} />
                      <DetailRow label="Bank Name" value={bank.bankName} />
                      <DetailRow label="Branch" value={bank.branch} />
                      <DetailRow label="IFSC Code" value={bank.ifsc} />
                      <DetailRow label="Account Number" value={bank.accountNumber} />
                      <DetailRow label="Bank Address" value={bank.bankAddress} />
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Dialog Footer */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                className="px-4 py-1.5 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;