import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SubjectAssignmentCard from "../../shared/components/SubjectAssignmentCard";

const checkBankDetailsComplete = () =>
  localStorage.getItem("examiner_bank_details_updated") === "true";

function ExaminerSubjectPage() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!checkBankDetailsComplete()) {
      alert("Filling Evaluator Profile & Bank Details is mandatory before accessing your Subject Assignment.");
      navigate("/examiner/bank-details", { replace: true });
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">

      <main className="flex-1 flex items-center justify-center px-6 py-6">
        <SubjectAssignmentCard />
      </main>

    </div>
  );
}

export default ExaminerSubjectPage;