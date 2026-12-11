import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../shared/components/Navbar";
import ExaminerLoginCard from "../../shared/components/ExaminerLoginCard";
import Footer from "../../shared/components/Footer";

const clearExaminerSession = () => {
  const exToken = localStorage.getItem("examinerToken") || localStorage.getItem("examiner_token");
  if (exToken && localStorage.getItem("access_token") === exToken) {
    localStorage.removeItem("access_token");
  }
  if (exToken && localStorage.getItem("token") === exToken) {
    localStorage.removeItem("token");
  }
  localStorage.removeItem("examinerToken");
  localStorage.removeItem("examiner_token");
  localStorage.removeItem("examiner_id");
  localStorage.removeItem("examinerUserId");
  localStorage.removeItem("examinerName");
  localStorage.removeItem("examinerInstituteId");
  localStorage.removeItem("examiner_instructions_accepted");
  localStorage.removeItem("examiner_bank_details_updated");
  localStorage.removeItem("examiner_bank_details");
};

function ExaminerLoginPage() {
  const navigate = useNavigate();

  useEffect(() => {
    clearExaminerSession();
    window.addEventListener("pageshow", clearExaminerSession);
    return () => window.removeEventListener("pageshow", clearExaminerSession);
  }, []);

  return (
    <div className="min-h-screen h-screen flex flex-col bg-white overflow-hidden">
      <Navbar onBack={() => navigate("/")} />

      <main className="flex-1 bg-gray-50 flex justify-center py-6 px-4 min-h-0 overflow-y-auto">
        <div className="my-auto w-full flex justify-center">
          <ExaminerLoginCard />
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ExaminerLoginPage;