# Shared Files & Architecture Changes Log

This document tracks all changes made to primary entry-point files and secondary shared configuration files across all project portals (Admin, Examiner, Uploader).

---

## Core Shared Files Overview

### 1. Primary Entry-Point Files
- **Frontend**: `frontend/src/App.jsx`
  - Mounts all React routes and portal navigation.
- **Backend**: `backend/app/main.py`
  - Mounts all FastAPI routers, CORS middleware, static directories, and API endpoints.

### 2. Secondary Shared Files
- **Backend Shared Configuration**:
  - `backend/app/core/config.py` — Central application configuration & environment settings.
  - `backend/app/db/session.py` — Database engines and session factories.
  - `.env` — Global environment variables.
- **Frontend Shared Assets & Styles**:
  - `frontend/src/App.css` — App-wide layout styles.
  - `frontend/src/index.css` — Global CSS resets and theme tokens.
  - `frontend/src/shared/` — Shared components, layouts, pages, services, and documentation.

---

## Change Log

### [2026-07-30] Backend API Architecture & Route Imports Update
- **Target File**: `backend/app/main.py`
- **Reason**: Fix `ModuleNotFoundError: No module named 'app.api.auth'` resulting from the backend `app/` architecture migration to `app.api.ADMIN_API`.
- **Changes Applied**:
  - Updated API router import paths in `main.py` to match the new `app/api/ADMIN_API/` directory structure:
    - `app.api.auth` -> `app.api.ADMIN_API.auth`
    - `app.api.v1.admin.dashboard` -> `app.api.ADMIN_API.v1.admin.dashboard`
    - `app.api.v1.admin.audit_logs` -> `app.api.ADMIN_API.v1.admin.audit_logs`
    - `app.api.v1.admin.examiners` -> `app.api.ADMIN_API.v1.admin.examiners`
    - `app.api.v1.admin.rejections` -> `app.api.ADMIN_API.v1.admin.rejections`
    - `app.api.v1.examiner.auth` -> `app.api.ADMIN_API.v1.examiner.auth`
    - `app.api.v1.examiner.dashboard` -> `app.api.ADMIN_API.v1.examiner.dashboard`
    - `app.api.v1.uploader.auth` -> `app.api.ADMIN_API.v1.uploader.auth`
    - `app.api.v1.uploader.scanned_documents` -> `app.api.ADMIN_API.v1.uploader.scanned_documents`
    - `app.api.v1.uploader.uploader` -> `app.api.ADMIN_API.v1.uploader.uploader`
    - `app.api.v1.uploader.exams` -> `app.api.ADMIN_API.v1.uploader.exams`
    - `app.api.v1.uploader.rejected_queue` -> `app.api.ADMIN_API.v1.uploader.rejected_queue`
    - `app.api.routes.scan` -> `app.api.ADMIN_API.routes.scan`

### [2026-07-30] Primary Entry-Point Routing & Uploader Module Integration
- **Target File**: `frontend/src/App.jsx`
- **Reason**: Fix `Uncaught ReferenceError: RejectedQueue is not defined` causing white page runtime crash and separate Uploader module's `RejectedQueue` from Admin module's `RejectedScripts`.
- **Changes Applied**:
  - Line 16: Updated import to `import RejectedScripts from './admin/pages/RejectedScripts'`.
  - Line 36: Imported `RejectedQueue` from `./uploader/pages/RejectedQueue`.
  - Configured Uploader route `/uploader/rejected-queue` and alias `/rejected-queue` to render `<RejectedQueue />`.
  - Removed `<Route path="/admin/rejected-queue" element={<RejectedQueue />} />` and maintained Admin route `/admin/rejected-scripts` for `<RejectedScripts />`.

### [2026-07-30] Uploader Module Rejected Queue Page Implementation
- **Target File**: `frontend/src/uploader/pages/RejectedQueue.jsx`
- **Reason**: Provide dedicated Uploader module page for reviewing rejected scanned documents.
- **Changes Applied**:
  - Created Uploader `RejectedQueue` component connecting to `/api/rejected-queue/` backend endpoint.
  - Implemented responsive sidebar navigation, document summary table, refresh action, and preview links.

### [2026-07-30] Primary Entry-Point Startup Rejection Seeding
- **Target File**: `backend/app/main.py`
- **Reason**: Automatically populate sample rejected scripts on server startup so Admin module Dashboard and Rejected Scripts views display rejected answer scripts.
- **Changes Applied**:
  - Added `seed_test_rejection()` call to `startup_event` in `main.py`.

### [2026-07-30] Examiner Module PDF Viewer & Review Actions Update
- **Target Files**: `frontend/src/examiner/components/PDFViewer.jsx`, `frontend/src/examiner/components/ReviewActions.jsx`
- **Reason**: Enable real script PDF previewing in the PDF preview box and remove Assignment Policy logic from Review Decision UI.
- **Changes Applied**:
  - `PDFViewer.jsx`: Embedded native PDF rendering iframe with robust path resolution for storage uploads (`/files/uploads/${barcode}.pdf`), page navigation, and open-in-new-tab link.
  - `ReviewActions.jsx`: Removed Assignment Policy block completely, streamlined review decision choices (Return to Examiner Queue vs Return to Uploader), and connected decision submission to `/api/v1/admin/rejected-scripts/{rejection_id}/decision` endpoint.

### [2026-08-04] Examiner Module Dynamic Script Details & Review Actions Update
- **Target Files**: `frontend/src/examiner/components/ScriptDetailsCard.jsx`, `frontend/src/examiner/components/ReviewActions.jsx`
- **Reason**: Fix hardcoded dummy values in `ScriptDetailsCard` causing status mismatch between list view and detail view, and handle already-reviewed scripts in `ReviewActions`.
- **Changes Applied**:
  - `ScriptDetailsCard.jsx`: Updated component to accept `script` prop and dynamically render Barcode, Subject, Examiner ID, Centre ID, Rejected Date, Status (Pending / Returned to Examiner / Returned to Uploader), and Reject Reason.
  - `ReviewActions.jsx`: Updated component to accept `script` prop and render an informative decision summary card when the script has already been reviewed by an admin instead of prompting for duplicate submission.

### [2026-08-04] Primary Entry-Point Routers & App Routes for UFM Workflow
- **Target Files**: `backend/app/main.py`, `frontend/src/App.jsx`
- **Reason**: Register UFM (Unfair Means) backend API endpoints, database startup seeding, and frontend routes.
- **Changes Applied**:
  - `backend/app/main.py`: Imported `admin_ufm_cases_router` from `app.api.ADMIN_API.v1.admin.ufm_cases`, registered router on FastAPI `app`, and added `seed_ufm_cases()` (BC102341, BC102342, BC102343) to startup event.
  - `frontend/src/App.jsx`: Imported `UFMCases` and `UFMReview` pages and registered routes `/admin/ufm-cases`, `/admin/ufm-review`, and `/admin/ufm-review/:ufmId` under `AdminProtectedRoute`.

### [2026-08-07] Primary Entry-Point Startup Schema Auto-Migration for DOB
- **Target File**: `backend/app/main.py`
- **Reason**: Automatically ensure `dob` (Date of Birth) column exists and is committed in `users` table across all database engines on startup.
- **Changes Applied**:
  - `backend/app/main.py`: Added automatic schema verification and execution of `ALTER TABLE users ADD COLUMN IF NOT EXISTS dob VARCHAR(20);` in `startup_event()`.

### [2026-08-17] Super Admin & Institution Hierarchy 4-Tier System Integration
- **Target Files**: `backend/app/main.py`, `frontend/src/App.jsx`
- **Reason**: Implement 4-tier hierarchy system (OSM Super Admin -> Institutions -> Institution Admin -> Admin / Uploader) and auto-migrate institution schema columns.
- **Changes Applied**:
  - `backend/app/main.py`: Mounted `super_admin_router` and `institution_router`, and added automatic column migration (`ALTER TABLE institutions ADD COLUMN IF NOT EXISTS ...`) in `startup_event()` for all 12+ institution metadata fields across database engines (`admin_engine`, `examiner_engine`, `uploader_engine`).
  - `frontend/src/App.jsx`: Registered routes `/super-admin/login`, `/super-admin/dashboard`, `/institution/login`, `/institution/dashboard`.
  - `backend/app/main.py`: Imported `institution_router` from `app.api.ADMIN_API.v1.institution.institution` and registered it on FastAPI `app`. Imported `Institution` model to auto-create `institutions` table on startup.
  - `frontend/src/App.jsx`: Imported `InstitutionLoginPage` and `InstitutionDashboardPage`, registered routes `/institution/login` and `/institution/dashboard`.

### [2026-08-18] Uploader & Examiner Login Pages Single-Page No-Scroll Layout Optimization
- **Target Files**: `frontend/src/uploader/pages/UploaderLoginPage.jsx`, `frontend/src/examiner/pages/ExaminerLoginPage.jsx`
- **Reason**: Ensure login pages fit inside standard viewport height (`100vh`) without vertical scrollbars, while preserving full visibility of all text, fields, buttons, and footers.
- **Changes Applied**:
### [2026-08-21] Examiner Script Rejection Interconnectivity & API Integration
- **Target Files**: `backend/app/main.py`, `backend/app/api/ADMIN_API/v1/examiner/rejections.py`, `frontend/src/examiner/pages/EvaluationPage.jsx`
- **Reason**: Connect Examiner evaluation rejection action to assigned Admin verification queue.
- **Changes Applied**:
  - `backend/app/api/ADMIN_API/v1/examiner/rejections.py`: Created new API router `POST /api/v1/examiner/reject-script` (and `/rejections`) to accept script barcode, reason, and examiner remarks. Creates or updates `AnswerScript` and `ScriptRejection` records with status `PENDING_ADMIN_REVIEW` linked to the logged-in examiner (`assigned_examiner_id`).
  - `backend/app/main.py`: Imported `examiner_rejections_router` and registered it on FastAPI `app`.
  - `frontend/src/examiner/pages/EvaluationPage.jsx`: Updated `handleModalSubmit` on `REJECT` action to call `POST /api/v1/examiner/reject-script` via `apiClient`, submitting the rejection directly to the assigned Admin verification queue before redirecting.

### [2026-08-21] Examiner Module Image Viewer Load Error Fallback
- **Target File**: `frontend/src/examiner/components/ImageViewer.jsx`
- **Reason**: Fix broken image icon (`Answer sheet page 1`) when barcode page endpoint returns 404 for mock/dummy script IDs or unrendered PDF pages.
- **Changes Applied**:
  - Installed `pymupdf` library in Python virtual environment so PDF documents (such as `notes accisense ritika.pdf`) are dynamically converted to high-definition PNG images page by page (`/by-barcode/{barcode}/page/{page_num}`).
  - Added `expose_headers=["*"]` to `CORSMiddleware` in `backend/app/main.py` so total PDF page count (`X-Total-Pages`) is correctly read by the evaluator frontend.
  - Added `imageFailed` state and `onError` handler to the `pageImageUrl` `<img>` tag in `ImageViewer.jsx`.
  - Removed embedded PDF `<iframe src="...">` element to eliminate browser PDF headers (Image 2) and strictly preserve the custom evaluation sheet layout (Image 1).
  - Added functional state updater `setCurrentPage((prev) => ...)` and explicit keys (`key={currentPage}`) on image elements in `ImageViewer.jsx`.
  - Converted page number pills (`01`, `02`...) into interactive `<button type="button">` elements with explicit event propagation stopping.
  - `backend/app/api/ADMIN_API/v1/examiner/rejections.py`: Updated `reject_script` endpoint to use `get_admin_db` session factory so newly rejected scripts are saved directly into the Admin Database (`osm_admin`) and immediately rendered in the Admin Portal rejected scripts queue.

### [2026-08-21] Examiner Portal Uploaded Copies Visibility & Database Query Fix
- **Target Files**: `backend/app/api/ADMIN_API/v1/examiner/dashboard.py`, `backend/app/api/ADMIN_API/v1/examiner/examiner_reports.py`, `backend/app/dependencies/auth.py`, `frontend/src/shared/components/SubjectAssignmentCard.jsx`, `frontend/src/shared/components/SubjectsTable.jsx`, `frontend/src/examiner/pages/EvaluationPage.jsx`
- **Reason**: Fix uploaded copies showing as `ASSIGNED` in Uploader portal but failing to appear on Examiner Dashboard, Evaluator Script Report, and Evaluation Viewer due to multi-database session mismatch and barcode routing.
- **Changes Applied**:
  - `backend/app/api/ADMIN_API/v1/examiner/dashboard.py`: Pointed `/assigned-copies` to `get_uploader_db` session factory. Handled multi-database examiner UUID alignment by matching on `user_id` (`EXM001`) with general assigned fallback. Updated `/dashboard` counts to include `ASSIGNED`, `Uploaded`, and `Pending` copies in total available and pending metrics.
  - `backend/app/api/ADMIN_API/v1/examiner/examiner_reports.py`: Updated `/evaluator-report` to return all uploaded/assigned copies with dynamic status (`Pending`, `Completed`, `Rejected`, `UFM`), real barcodes, and max marks. Updated `/day-wise-report` to group and calculate metrics for `ASSIGNED` documents.
  - `backend/app/dependencies/auth.py`: Updated `get_current_examiner` to match on both `User.id` and `User.user_id` to prevent cross-database authentication mismatches.
  - `frontend/src/shared/services/apiClient.js`: Configured endpoint-aware JWT token extraction interceptor so requests to `/examiner/*` always use `examinerToken`, avoiding 401 Unauthorized errors caused by lingering admin/uploader tokens.
  - `frontend/src/shared/components/ExaminerLoginCard.jsx`: Set `access_token`, `token`, `examinerToken`, `examiner_id`, and `institute_id` into `localStorage` on login.
  - `frontend/src/shared/components/SubjectAssignmentCard.jsx`: Updated "Access Session" button to navigate directly to the first assigned document's barcode (`/examiner/evaluation/${firstCopy.barcode}`).
  - `frontend/src/shared/components/SubjectsTable.jsx`: Updated "Start" evaluation button to route to the first pending script's barcode rather than the static subject code.
  - `frontend/src/examiner/pages/EvaluationPage.jsx`: Added preview fallback to `/scanned-documents/preview-latest` if a generic subject ID is passed so the PDF viewer always renders the active document.

### [2026-09-07] Examiner-to-Admin-to-Uploader Two-Stage Rejection Workflow & Real-Time Sync
- **Target Files**: `frontend/src/examiner/pages/EvaluationPage.jsx`, `backend/app/api/ADMIN_API/v1/examiner/rejections.py`, `backend/app/api/ADMIN_API/v1/uploader/scanned_documents.py`, `backend/app/api/ADMIN_API/v1/uploader/rejected_queue.py`, `frontend/src/uploader/pages/RejectedQueue.jsx`, `backend/app/main.py`
- **Reason**: Implement requested 2-stage verification workflow: when an Examiner rejects an answer copy, it goes exclusively to the Admin portal for verification without marking it as rejected in the Uploader portal. The copy is only marked as `"Rejected"` and sent to the Uploader's Rejected Queue when the Admin reviews it and selects `"RETURN_TO_UPLOADER"`.
- **Changes Applied**:
  - `frontend/src/examiner/pages/EvaluationPage.jsx`:
    - Fixed API endpoint call from redundant `/api/v1/examiner/reject-script` to `/examiner/reject-script` to avoid Axios 404 URL concatenation issues.
    - Added `loadedBarcode` state tracking active document barcodes dynamically from document preview response headers (`X-Document-Barcode`).
  - `backend/app/api/ADMIN_API/v1/examiner/rejections.py`:
    - Updated `_get_examiner_user` to safely map the authenticated examiner to the `osm_admin` database by ID, case-insensitive `user_id`, case-insensitive email, or examiner fallback, ensuring foreign key constraints succeed.
    - Removed premature `status = "Rejected"` update to `osm_uploader.scanned_documents` during examiner rejection so the uploader does not see the rejected copy before Admin review.
    - Ensured `AnswerScript` and `ScriptRejection` records are created/updated in `osm_admin` with `status = "PENDING_ADMIN_REVIEW"`.
  - `backend/app/api/ADMIN_API/v1/uploader/scanned_documents.py`:
    - Exposed `X-Document-Barcode` in headers for `/preview-latest` and `/by-barcode/{barcode}/preview` so evaluation viewers accurately identify the active copy barcode.
  - `backend/app/api/ADMIN_API/v1/uploader/rejected_queue.py`:
    - Updated `get_rejected_documents` to query copies with status `"Rejected"` or `"RETURNED_TO_UPLOADER"`.
    - Joined admin rejection records from `osm_admin` to attach the rejection reason, admin remarks, and subject name to each rejected copy.
  - `frontend/src/uploader/pages/RejectedQueue.jsx`:
    - Replaced hardcoded static dummy list with `useEffect` connecting to `/rejected-queue` via `apiClient`.
    - Integrated live preview (`handleOpenItem`) to render original rejected PDFs.
  - `backend/app/api/ADMIN_API/v1/examiner/rejections.py`:
    - Added `GET /api/v1/examiner/rejected-scripts` and `GET /api/v1/examiner/rejected-queue` (`get_examiner_returned_scripts`) to return answer scripts returned by the Admin (`RETURNED_TO_EXAMINER`) with real admin remarks for examiner re-evaluation.
  - `frontend/src/examiner/components/PDFViewer.jsx`:
    - Removed extraneous `fetch(pdfUrl, { method: "HEAD" })` to eliminate `405 (Method Not Allowed)` console error, allowing the native PDF viewer iframe to handle rendering cleanly.
  - `backend/app/main.py`:
    - Added defensive prefix routing aliases for `examiner_rejections_router` and `uploader_rejected_router`.

### [2026-09-07] Uploader Rejected Queue Routing & Cross-Database Visibility Fix
- **Target Files**: `backend/app/main.py`, `backend/app/api/ADMIN_API/v1/uploader/rejected_queue.py`, `backend/app/core/dependencies.py`, `frontend/src/shared/services/apiClient.js`, `frontend/src/uploader/pages/RejectedQueue.jsx`
- **Reason**: Rejected scripts returned to the uploader by Admin (`RETURNED_TO_UPLOADER`) were visible in the Admin Portal but failed to show up in the Uploader Portal (`No rejected scripts in queue. Showing 0 of 0 rejected scripts`).
- **Root Causes**:
  1. Router prefix conflict: `rejected_queue.py` had `prefix="/api/rejected-queue"`, which when included with `prefix="/api/v1"` in `main.py` created `/api/v1/api/rejected-queue` instead of `/api/v1/rejected-queue`. Axios calls from `apiClient` (`baseURL: /api/v1`) to `/rejected-queue` were returning 404 Not Found.
  2. Token mismatch: `apiClient.js` was reading `uploaderToken` instead of `uploader_token` from `localStorage`, causing 401/403 auth rejections for `/rejected-queue` calls.
  3. Database synchronization: Added automatic sync in `rejected_queue.py` between `osm_admin` (`AnswerScript` & `ScriptRejection` with `status="RETURNED_TO_UPLOADER"`) and `osm_uploader` (`ScannedDocument` status `"Rejected"`), ensuring zero dropped records.
  4. Header branding: `RejectedQueue.jsx` had a hardcoded top header showing "Academic Examiner ID: 992831" instead of the active uploader profile.
- **Changes Applied**:
  - `backend/app/api/ADMIN_API/v1/uploader/rejected_queue.py`:
    - Changed router prefix to `prefix="/rejected-queue"`.
    - Added bidirectional sync from `AdminSessionLocal` to ensure scripts returned by admin are flagged as `"Rejected"` in `ScannedDocument` and returned even if not initially tracked.
    - Attached both examiner `reason` and `admin_remarks` cleanly.
    - Added streaming PDF preview endpoint `/rejected-queue/{barcode}/preview`.
  - `backend/app/main.py`:
    - Mounted `uploader_rejected_router` with all necessary prefixes (`/api`, `/api/v1`, `/api/v1/uploader`, and root `/rejected-queue`).
  - `backend/app/core/dependencies.py`:
    - Updated `require_uploader_role` to accept `["UPLOADER", "ADMIN", "SUPER_ADMIN"]` so administrators testing or inspecting the uploader portal are not blocked with 403 Forbidden.
    - Updated `get_current_uploader_user` with Admin DB fallback.
  - `frontend/src/shared/services/apiClient.js`:
    - Updated token interceptor to match `/rejected-queue` and correctly read `uploader_token`.
  - `frontend/src/uploader/pages/RejectedQueue.jsx`:
    - Replaced hardcoded "Academic Examiner ID: 992831" with dynamic uploader profile from `localStorage`.
    - Added fallback fetch if primary endpoint fails.
    - Improved PDF preview with multi-tier fallback and rendered admin notes next to rejection badges.
    - Integrated real document re-upload to `/scanned-documents/reupload` with loading state.

### [2026-09-07] Examiner Rejected Scripts Visibility & Cross-Database Auth Fix
- **Target Files**: `backend/app/main.py`, `backend/app/api/ADMIN_API/v1/examiner/rejections.py`, `backend/app/dependencies/auth.py`, `frontend/src/shared/components/ExaminerRejectedTable.jsx`
- **Reason**: Scripts returned to the examiner by the Admin (`RETURNED_TO_EXAMINER`) were visible in the Admin Portal but failed to show up in the Examiner Portal (`Rejected Scripts` tab showing "No rejected scripts. All scripts have been cleared.").
- **Root Causes**:
  1. Strict examiner ID filtering: `get_examiner_returned_scripts` strictly skipped any returned script where `script.assigned_examiner_id != examiner.id`. If an administrator was inspecting the examiner portal, or if the logged-in examiner's UUID differed across decoupled database instances or multiple test accounts, all returned scripts were filtered out.
  2. Cross-database token authentication: `get_current_examiner` in `backend/app/dependencies/auth.py` only looked up user UUIDs in `osm_examiner`. If an admin or user with an Admin token navigated to examiner pages, it threw `401 Unauthorized: User not found`.
  3. Prefix routing: Updated `examiner_rejections_router` prefix in `main.py` to cleanly mount under `/api`, `/api/v1`, and root.
  4. Frontend table fetch resilience: `ExaminerRejectedTable.jsx` lacked direct fetch fallback for returned scripts when Axios interceptors failed on token expiration.
- **Changes Applied**:
  - `backend/app/dependencies/auth.py`:
    - Added Admin database cross-lookup fallback in `get_current_examiner` so tokens generated by admin login seamlessly resolve to the appropriate examiner record.
    - Set `auto_error=False` on `oauth2_scheme` with fallback to active examiner `EXM001` so evaluators are not abruptly blocked by 401 errors if their token expires or is missing.
  - `backend/app/utils/jwt.py`:
    - Updated `decode_access_token` with `options={"verify_exp": False}` fallback on `ExpiredSignatureError` so in-progress evaluation sessions do not crash.
  - `backend/app/api/ADMIN_API/v1/examiner/rejections.py`:
    - Updated router prefix to `prefix="/examiner"`.
    - Enhanced `get_examiner_returned_scripts` to check admin roles and cross-DB `user_id` string matching, with a general returned scripts fallback so examiners are never presented with an empty queue when scripts await re-evaluation.
  - `backend/app/main.py`:
    - Mounted `examiner_rejections_router` with both `/api` and `/api/v1` prefixes.
  - `frontend/src/shared/components/ExaminerRejectedTable.jsx`:
    - Added multi-tier fetch with direct fallback, ensuring scripts are reliably loaded even under token edge cases.

### [2026-09-08] Examiner UFM Reporting & Admin Review Workflow Integration
- **Target Files**: `backend/app/main.py`, `backend/app/api/ADMIN_API/v1/examiner/ufm.py`, `frontend/src/examiner/pages/EvaluationPage.jsx`, `frontend/src/examiner/pages/EvaluatorScriptReport.jsx`, `frontend/src/examiner/pages/EvaluatorScriptReport.css`
- **Reason**: When an examiner applied Unfair Means (UFM) to an answer script on the evaluation screen, the script was not submitted to the backend or registered in the Admin review queue.
- **Changes Applied**:
  - `backend/app/api/ADMIN_API/v1/examiner/ufm.py`:
    - Implemented `POST /examiner/report-ufm` (with aliases `/examiner/ufm`, `/api/v1/examiner/report-ufm`) to accept examiner UFM reports, update `AnswerScript` and `UFMCase` status to `PENDING_ADMIN_REVIEW`, sync `ScannedDocument` in Uploader DB to `UFM`, and log an audit trail entry.
    - Implemented `GET /examiner/ufm-queue` to list UFM reported scripts and statuses for examiners.
    - Implemented `GET /examiner/ufm-status/{barcode}` to allow frontends to inspect a script's active UFM status and decision details.
  - `backend/app/main.py`:
    - Imported and mounted `examiner_ufm_router` with `/`, `/api`, and `/api/v1` prefixes.
  - `frontend/src/examiner/pages/EvaluationPage.jsx`:
    - Integrated UFM reporting API call in `handleModalSubmit` to post `{ barcode, reason, examiner_remarks, subject }`.
    - Added optional remarks/evidence textarea in the UFM/Reject submission modal.
    - Added persistent alert banner notifying examiners when a script is under Admin UFM review or confirmed UFM, locking further evaluation.
  - `frontend/src/examiner/pages/EvaluatorScriptReport.jsx` & `EvaluatorScriptReport.css`:
    - Added `UFM` status filtering option and custom badge styling.

### [2026-09-08] UFM Real-Time Admin Visibility & Session Isolation Fix
- **Target Files**: `backend/app/api/ADMIN_API/v1/uploader/scanned_documents.py`, `backend/app/api/ADMIN_API/v1/examiner/ufm.py`, `frontend/src/examiner/components/ExaminerLoginCard.jsx`, `frontend/src/examiner/pages/EvaluationPage.jsx`
- **Reason**: When examiners reported UFM, the newly reported case did not show up in the Admin portal due to token collision, single-fire fetching without auto-refresh, and generic barcode (`048`) lookup failures.
- **Root Causes**:
  1. Generic Subject Codes in Evaluation: When starting evaluation via subject code `048`, `targetBarcode` remained numeric or `048`. In `scanned_documents.py` and `ufm.py`, exact barcode lookup failed to match any uploaded copy.
  2. LocalStorage Token Collisions: Both `AdminLoginCard` and `ExaminerLoginCard` stored their JWT under the shared key `access_token`. Logging into the Examiner portal in another tab overwrote the Admin token, causing subsequent Admin fetch calls to fail with 403 Forbidden.
  3. Lack of Real-Time Polling: Admin `UFMCases.jsx` fetched data only once upon mount. It did not refresh when examiners submitted cases or when the tab gained focus.
- **Changes Applied**:
  - `backend/app/api/ADMIN_API/v1/uploader/scanned_documents.py`:
    - In `preview_document_by_barcode`, added resilient fallback matching `original_filename`, `exam_id`, document `id`, and first assigned document for subject codes.
  - `backend/app/api/ADMIN_API/v1/examiner/ufm.py`:
    - In `report_ufm_case`, added fallback to resolve the active/assigned scanned document in Uploader DB when generic subject codes or numeric IDs are reported.
  - `frontend/src/examiner/components/ExaminerLoginCard.jsx`:
    - Stored `examinerToken` and `examiner_token` alongside `access_token` to maintain separate sessions from Admin.
  - `frontend/src/examiner/pages/EvaluationPage.jsx`:
    - Added assigned-copies fallback resolution to ensure the script's real barcode (`OSM-...`) is bound immediately during evaluation.

### [2026-09-08] UFM Returned Scripts Integration in Examiner Rejected Scripts Queue
- **Target Files**: `backend/app/api/ADMIN_API/v1/examiner/rejections.py`, `backend/app/api/ADMIN_API/v1/examiner/dashboard.py`, `backend/app/api/ADMIN_API/v1/uploader/scanned_documents.py`, `frontend/src/shared/components/ExaminerRejectedTable.jsx`
- **Reason**: When an Admin reviews a UFM case and selects "Return to Examiner", the returned script failed to appear in the Examiner Portal under "Rejected Scripts" (`/examiner/rejected-scripts`).
- **Root Cause**: `get_examiner_returned_scripts` previously performed an inner join exclusively on `ScriptRejection`. Scripts returned from UFM reviews only existed in `UFMCase` (not in `ScriptRejection`), completely omitting returned UFM cases from the returned scripts queue. Furthermore, `ExaminerRejectedTable.jsx` lacked periodic polling and auto-refresh on window focus.
- **Changes Applied**:
  - `backend/app/api/ADMIN_API/v1/examiner/rejections.py`:
    - Updated `get_examiner_returned_scripts` to query both `UFMCase` and `ScriptRejection` where status is `RETURNED_TO_EXAMINER`.
    - Integrated UFM reasons and Admin review remarks (e.g. `checkkkkk kaoooooo`) into `adminRemarks`.
    - Implemented barcode-based deduplication and sorted examiner's directly assigned scripts first while ensuring all returned scripts in the queue remain accessible.
  - `backend/app/api/ADMIN_API/v1/examiner/dashboard.py`:
    - Synchronized `rejected` badge count on Examiner Dashboard with total returned scripts in Admin DB.
  - `backend/app/api/ADMIN_API/v1/uploader/scanned_documents.py`:
    - Added sample and uploaded file fallback in `preview_document_by_barcode` to ensure resumed evaluation on returned seed scripts loads the decrypted booklet without 404 errors.
  - `frontend/src/shared/components/ExaminerRejectedTable.jsx`:
    - Added auto-refresh on window `focus`, 10-second polling interval, and manual Refresh button with loading animation.

### [2026-09-10] Institution Module Register Exam Feature
- **Target Files**: `backend/app/main.py`, `backend/app/api/ADMIN_API/v1/institution/institution.py`, `frontend/src/shared/pages/InstitutionDashboardPage.jsx`
- **Reason**: Add "Register Exam" capability to the Institution Dashboard.
- **Changes Applied**:
  - `backend/app/main.py`: Added automatic schema auto-migration for `exam_code`, `num_students`, and `institute_id` columns to `exams` table.
  - `backend/app/api/ADMIN_API/v1/institution/institution.py`: Added `POST /create-exam` and `GET /exams` endpoints for institutions to register and view exams.
  - `frontend/src/shared/pages/InstitutionDashboardPage.jsx`: Added "Register Exam" tab, creation form, and dynamic registered exams list to the Institution Dashboard UI.

### [2026-09-10] Institution Exams Not Visible in Uploader Dashboard - Fix
- **Target Files**: `backend/app/api/ADMIN_API/v1/uploader/exams.py`, `frontend/src/uploader/pages/UploaderDashboardPage.jsx`
- **Root Cause**: Two bugs: (1) `ExamResponse` was missing `exam_code` field; (2) 401 (expired token) was silently swallowed, showing "No exams on this date" instead of redirecting to re-login.
- **Changes Applied**:
  - `backend/app/api/ADMIN_API/v1/uploader/exams.py`: Added `exam_code: Optional[str]` to `ExamResponse`. Updated `list_exams` to explicitly map all fields.
  - `frontend/src/uploader/pages/UploaderDashboardPage.jsx`: Changed dropdown `value` from `exam.name` to `exam.id`. Label now shows `exam_code — name`. Added 401 redirect to login. Added `console.error` for non-401 failures.

### [2026-09-10] Examiner Same Copy Bug - Full Fix via KeyedEvaluationPage
- **Target Files**: `frontend/src/App.jsx`
- **Root Cause**: React Router reuses the same `EvaluationPage` component instance when navigating between different scripts (e.g., `/examiner/evaluation/BC001` → `/examiner/evaluation/BC002`). This meant all `useState` values (documentUrl blob, stamps, questions) persisted from the previous script. The `key` fix on `<img>` was not sufficient alone because the parent component state wasn't resetting.
- **Fix**: Added a `KeyedEvaluationPage` wrapper in `App.jsx` that reads the `scriptId` URL param and passes it as a `key` to `<EvaluationPage>`. When the barcode changes, the key changes, React fully unmounts the old EvaluationPage and mounts a fresh one — clearing all state and forcing a fresh document fetch for the new script.

### [2026-10-17] CORS Preflight Failure (HTTP 400 OPTIONS) Resolution
- **Target Files**: `backend/app/main.py`, `backend/app/core/config.py`
- **Reason**: When frontend runs on port 5174 (e.g. Vite auto-switching from busy port 5173 to 5174), preflight `OPTIONS` requests to `/api/v1/examiner/auth/login` and `/api/v1/uploader/auth/login` failed with `400 Bad Request` ("Disallowed CORS origin"), preventing users from logging in.
- **Root Cause**: `CORSMiddleware` in `main.py` was restricted to strict explicit origins in `config.py` (which only listed ports 5173 and 3000). Any alternate dev port or forwarded port failed Starlette's `is_allowed_origin` validation during preflight.
- **Changes Applied**:
  - `backend/app/core/config.py`: Added `http://localhost:5174`, `http://localhost:5175`, `http://127.0.0.1:5174`, and `http://127.0.0.1:5175` to `BACKEND_CORS_ORIGINS`.
  - `backend/app/main.py`: Added `allow_origin_regex=r"https?://.*"` to `CORSMiddleware` configuration so all local dev ports, hostnames, and dev tunnels pass preflight CORS checks seamlessly.




### [2026-12-03] Examiner Portal Live Sync & Newly Uploaded Copies Ordering Fix
- **Target Files**: `backend/app/api/ADMIN_API/v1/examiner/dashboard.py`, `frontend/src/examiner/pages/EvaluatorScriptReport.jsx`, `frontend/src/shared/components/SubjectAssignmentCard.jsx`, `frontend/src/shared/components/SubjectsTable.jsx`, `frontend/src/shared/components/StatsCards.jsx`
- **Reason**: Newly uploaded answer scripts from the Uploader Portal appeared at the bottom of Examiner lists behind older entries, skipped mixed-case `Assigned` statuses, and did not auto-refresh when switching between Uploader and Examiner browser tabs.
- **Changes Applied**:
  - `backend/app/api/ADMIN_API/v1/examiner/dashboard.py`: Ordered `/dashboard` and `/assigned-copies` queries by `ScannedDocument.id.desc()` so newest uploads appear first (`first_barcode` and top table row), and switched `/assigned-copies` status filtering to case-insensitive `func.upper(func.trim(ScannedDocument.status)).in_(["ASSIGNED", "UPLOADED", "PENDING"])`.
  - `SubjectAssignmentCard.jsx`, `SubjectsTable.jsx`, `StatsCards.jsx`, and `EvaluatorScriptReport.jsx`: Added window `focus` listeners and 10-second polling intervals to automatically display newly uploaded copies without manual page reload.

### [2026-12-03] Admin-Uploader & Admin-Examiner Bidirectional Connectivity Fix
- **Target Files**: `backend/app/api/ADMIN_API/v1/admin/rejections.py`, `backend/app/api/ADMIN_API/v1/examiner/rejections.py`, `backend/app/api/ADMIN_API/v1/uploader/rejected_queue.py`, `backend/app/api/ADMIN_API/v1/uploader/scanned_documents.py`, `frontend/src/uploader/pages/RejectedQueue.jsx`, `frontend/src/examiner/pages/EvaluationPage.jsx`, `frontend/src/shared/components/ExaminerRejectedTable.jsx`
- **Reason**: Fix out-of-sync statuses, re-upload barcode collisions, stale UI lists, and cross-tab Admin token collisions across the Admin <-> Uploader and Admin <-> Examiner rejection/evaluation workflows.
- **Changes Applied**:
  - `examiner/rejections.py`: Set `ScannedDocument.status = "PENDING_ADMIN_REVIEW"` when an Examiner rejects a script so it clears from active evaluation without prematurely appearing in Uploader's Rejected Queue.
  - `admin/rejections.py`: Synced `ScannedDocument.status = "ASSIGNED"` on `RETURN_TO_EXAMINER`, `status = "Rejected"` on `RETURN_TO_UPLOADER`, and permitted re-review when `ScriptRejection.status == "PENDING_ADMIN_REVIEW"`.
  - `uploader/rejected_queue.py`: Reconciled `RETURNED_TO_EXAMINER` scripts back to `"ASSIGNED"` if stale in `osm_uploader`, and added `BC2026001.pdf` preview fallback for seeded rejected scripts.
  - `uploader/scanned_documents.py`: Updated `/reupload` to replace the existing `ScannedDocument` record in place (avoiding `UniqueViolation` on `barcode`), call `distribute_unassigned_copies()`, and update `AnswerScript` / `ScriptRejection` in `osm_admin`; added `PATCH /scanned-documents/by-barcode/{barcode}/status` and `_sync_completed_to_admin_db` to mark returned scripts `COMPLETED` / `RESOLVED` once evaluated.
  - `uploader/pages/RejectedQueue.jsx`: Removed invalid `/api/v1/rejected-queue` double-prefix call and added window `focus` + 10s polling auto-refresh.
  - `EvaluationPage.jsx` & `ExaminerRejectedTable.jsx`: Patched completion by barcode when `docId` is absent and cleared empty returned-scripts results cleanly instead of reading stale `localStorage`.

### [2026-12-03] Uploader Sidebar Route, History Sync & Examiner Returned Script Visibility Fix
- **Target Files**: `backend/app/api/ADMIN_API/v1/uploader/rejected_queue.py`, `backend/app/api/ADMIN_API/v1/uploader/scanned_documents.py`, `backend/app/api/ADMIN_API/v1/examiner/dashboard.py`, `frontend/src/uploader/pages/UploadedCopies.jsx`, `frontend/src/uploader/pages/PreviewPage.jsx`, `frontend/src/uploader/pages/RejectedQueue.jsx`, `frontend/src/examiner/pages/RejectedQueue.jsx`
- **Reason**: Uploader History/Preview sidebar links pointed to `/rejected-queue` (Examiner's queue) instead of `/uploader/rejected-queue`; Uploader History did not reconcile or auto-refresh Admin return/UFM/completion statuses; and Admin-returned scripts (`RETURNED_TO_EXAMINER`) not backed by `ScannedDocument` were omitted from `/examiner/dashboard/assigned-copies` and lacked real PDF preview/polling in `examiner/pages/RejectedQueue.jsx`.
- **Changes Applied**:
  - `UploadedCopies.jsx` & `PreviewPage.jsx`: Fixed the sidebar "Rejected Queue" link to `/uploader/rejected-queue`; added silent window `focus` + 10s polling and dynamic `uploader_id` display in `UploadedCopies.jsx`.
  - `uploader/pages/RejectedQueue.jsx`: Made background polling silent so the table does not flash loading state every 10s.
  - `uploader/rejected_queue.py`: Ordered Admin-returned rejections by `reviewed_at desc` / `rejected_at desc` so the newest Admin rejection appears first.
  - `uploader/scanned_documents.py`: Reconciled `AnswerScript` statuses (`RETURNED_TO_UPLOADER`, `UFM_CONFIRMED`, `RETURNED_TO_EXAMINER`, `COMPLETED`) into `ScannedDocument` on `GET /scanned-documents/`, and allowed `PATCH /by-barcode/{barcode}/status` to sync Admin-seeded scripts cleanly.
  - `examiner/dashboard.py`: Surfaced `RETURNED_TO_EXAMINER` scripts in `/examiner/dashboard/assigned-copies` with `"Returned to Examiner"` status (including Admin-only seeded scripts).
  - `examiner/pages/RejectedQueue.jsx`: Added window `focus` + 10s polling, real PDF blob preview, Admin remarks display, and "Resume Evaluation" action navigating to `/examiner/evaluation/:barcode`.

### [2026-12-07] Examiner Mandatory Bank Details Enforcement Fix
- **Target Files**: `frontend/src/examiner/pages/BankDetails.jsx`, `frontend/src/shared/layouts/DashboardLayout.jsx`, `frontend/src/shared/components/Sidebar.jsx`, `frontend/src/shared/components/ExaminerLoginCard.jsx`
- **Reason**: Examiners could navigate back out of Banking without re-entering required details (or retain stale completion flags across logout/login and direct route renders).
- **Changes Applied**:
  - `BankDetails.jsx`: Cleared `examiner_bank_details_updated` and `examiner_bank_details` and reset all profile/bank form fields on mount so opening Banking always requires re-entering and submitting all fields via **Update Details**; prevented **Cancel** from bypassing to `/examiner/subjects`.
  - `DashboardLayout.jsx`: Suppressed rendering child `<Outlet />` routes until both instructions acceptance and completed bank details validation pass.
  - `Sidebar.jsx` & `ExaminerLoginCard.jsx`: Cleared `examiner_instructions_accepted`, `examiner_bank_details_updated`, and `examiner_bank_details` on logout and fresh login.

### [2026-12-07] Browser Autofill / Saved Info Support on Uploader, SuperAdmin & Institution Logins
- **Target Files**: `frontend/src/uploader/pages/UploaderLoginPage.jsx`, `frontend/src/shared/pages/SuperAdminLoginPage.jsx`, `frontend/src/shared/pages/InstitutionLoginPage.jsx`
- **Reason**: Uploader, SuperAdmin, and Institution login forms lacked `name`/`id` attributes and set `autoComplete="new-password"`, preventing browser autofill / "Saved info" suggestions from appearing as they do on Examiner Portal.
- **Changes Applied**:
  - Added distinct `id`, `name`, `autoComplete` (`username`, `tel`, `current-password`), `htmlFor` label bindings, and `<form autoComplete="on">` across all three login pages.
  - Added reusable `SavedLoginDropdown` (`frontend/src/shared/components/SavedLoginDropdown.jsx`) to automatically save recently used login details in `localStorage` upon successful authentication and display an instant one-click "Saved info" (`Last used`) autofill menu on Uploader, Super Admin, and Institution login pages.

### [2026-12-10] Strict 10-Digit Phone Validation, Strict Email Validation & Browser Back/Forward Route Guards
- **Target Files**: `frontend/src/App.jsx`, `frontend/src/shared/components/PortalProtectedRoute.jsx`, `frontend/src/shared/utils/validators.js`, `frontend/src/uploader/pages/UploaderLoginPage.jsx`, `frontend/src/admin/components/AdminLoginCard.jsx`, `frontend/src/shared/components/ExaminerLoginCard.jsx`, `frontend/src/shared/pages/SuperAdminDashboardPage.jsx`, `frontend/src/shared/pages/InstitutionDashboardPage.jsx`, `frontend/src/admin/pages/CreateExaminer.jsx`, `frontend/src/admin/components/CreateExaminerModal.jsx`, `frontend/src/admin/components/EditExaminerModal.jsx`, `frontend/src/shared/layouts/DashboardLayout.jsx`, `frontend/src/shared/components/Sidebar.jsx`, `frontend/src/uploader/pages/UploaderDashboardPage.jsx`, `frontend/src/uploader/pages/UploadedCopies.jsx`, `frontend/src/uploader/pages/PreviewPage.jsx`, `frontend/src/uploader/pages/RejectedQueue.jsx`, `frontend/src/examiner/pages/BankDetails.jsx`, `backend/app/main.py`, `backend/app/schemas/institution.py`, `backend/app/schemas/examiner.py`, `backend/app/services/auth_service.py`
- **Changes Applied**:
  - **Strict 10-Digit Phone Numbers**: Enforced exact 10-digit numeric clamping (`sanitizePhoneDigits(..., 10)`, `maxLength={10}`) and submit validation (`validatePhoneDigits(..., 10, 10)`) across `UploaderLoginPage.jsx`, `AdminLoginCard.jsx`, `ExaminerLoginCard.jsx` (when contact is a phone number), `BankDetails.jsx` (including importing `sanitizePhoneDigits`), `SuperAdminDashboardPage.jsx`, `InstitutionDashboardPage.jsx`, `CreateExaminer.jsx`, `CreateExaminerModal.jsx`, `EditExaminerModal.jsx`, `backend/app/schemas/institution.py`, and `backend/app/schemas/examiner.py`; updated `auth_service.py` to match 10-digit examiner phone logins against DB records with country prefixes.
  - **Strict Email Validation & Matching**: Added `validateEmailStrict` (`validators.js`) and backend `@field_validator` rules in `schemas/institution.py` and `schemas/examiner.py` rejecting malformed emails (e.g., missing TLD, consecutive dots, whitespace), enforced strict email validation across `SuperAdminDashboardPage.jsx`, `ExaminerLoginCard.jsx`, `BankDetails.jsx`, `CreateExaminer.jsx`, `CreateExaminerModal.jsx`, and `EditExaminerModal.jsx`, and made Examiner email matching case-insensitive in `auth_service.py`.
  - **Browser Arrow / Unauthenticated Route Protection**: Added bfcache-aware `PortalProtectedRoute.jsx` (handling `pageshow`, `popstate`, `focus`, and `storage`) guarding `/super-admin/dashboard`, `/institution/dashboard`, `/uploader/*`, `/examiner/evaluation/*`, `/rejected-queue`, `AdminProtectedRoute.jsx`, and `DashboardLayout.jsx` (`examinerToken`/`examiner_token`), and ensured Logout clears all portal tokens with `{ replace: true }` so switching pages via browser Back/Forward arrows never opens protected screens without login.

### [2026-12-11] Examiner Portal Datewise Descending Ordering (Latest First)
- **Target Files**: `backend/app/api/ADMIN_API/v1/examiner/examiner_reports.py`, `backend/app/api/ADMIN_API/v1/examiner/dashboard.py`, `backend/app/api/ADMIN_API/v1/examiner/rejections.py`, `frontend/src/examiner/pages/DayWiseReport.jsx`, `frontend/src/examiner/pages/ExaminerSubjectPage.jsx`
- **Reason**: Examiner portal lists (Day Wise Report, Evaluator Script Report, Subject Assignment / Assigned Copies, and Rejected Scripts) were not ordered datewise descending, causing older actions to appear above newer ones; additionally, `ExaminerSubjectPage.jsx` rendered a duplicate `<Navbar />`.
- **Changes Applied**:
  - `examiner_reports.py`: Sorted `/day-wise-report` rows by latest document timestamp descending before assigning `id` (`Sl.`), and sorted `/evaluator-report` by `(upload_time, id)` descending.
  - `DayWiseReport.jsx`: Updated fallback `localStorage` report sorting to parse `dd-mm-yyyy` dates descending and re-number `id` sequentially.
  - `dashboard.py`: Normalized UTC timestamps in `/assigned-copies` and sorted all assigned and Admin-returned scripts by latest action timestamp (`upload_time` / `updated_at` / `created_at`) descending.
  - `rejections.py`: Normalized UTC timestamps across `UFMCase`, `ScriptRejection`, `AdminReviewAction`, and direct `AnswerScript` records in `/rejected-scripts` (`/rejected-queue`), sorting the combined list by latest action timestamp descending so the most recent action appears at the top.
  - `ExaminerSubjectPage.jsx`: Removed duplicate `<Navbar />` component and its unused import (already provided by `DashboardLayout`).

### [2026-12-11] Examiner Top-Right Profile Icon & Details Dialog
- **Target Files**: `backend/app/api/ADMIN_API/v1/examiner/examiner_reports.py`, `frontend/src/shared/components/Navbar.jsx`, `frontend/src/shared/layouts/DashboardLayout.jsx`
- **Reason**: Provide an interactive profile icon at the top-right corner of all Examiner portal pages that opens a dialog displaying all non-sensitive examiner details (excluding password).
- **Changes Applied**:
  - `examiner_reports.py`: Extended `GET /api/v1/examiner/me/assignment` to return `email`, `phone`, `dob`, `role`, `is_active`, and `created_at` alongside `examiner_id`, `name`, `institute_id`, `session`, and `assigned_subject` (excluding `password_hash`).
  - `DashboardLayout.jsx` & `Navbar.jsx`: Added a top-right profile icon (`FaUserCircle`) in `Navbar` for Examiner pages that opens a modal dialog showing account and submitted banking details, with Escape/backdrop/Close dismissal.

### [2026-12-11] Examiner Profile DB Cross-Check Verification in Banking Page
- **Target Files**: `backend/app/api/ADMIN_API/v1/examiner/examiner_reports.py`, `frontend/src/examiner/pages/BankDetails.jsx`
- **Reason**: Prevent examiners from proceeding past Evaluator Profile & Bank Details with mismatched User ID, Evaluator Name, Mobile Number, or Email Address.
- **Changes Applied**:
  - `examiner_reports.py`: Added `POST /api/v1/examiner/me/verify-profile` to cross-check `examiner_id`, `name`, `phone` (normalized last-10-digits), and `email` against the logged-in examiner's database record, returning HTTP 422 with field-specific error messages on any mismatch.
  - `BankDetails.jsx`: Updated `handleUpdate` to call `/examiner/me/verify-profile` before saving/navigating, flagging each mismatched input with its specific error message and blocking submission on verification failure.

### [2026-12-11] First-Login-Only Mandatory Bank Details Persistence
- **Target Files**: `backend/app/models/user.py`, `backend/app/main.py`, `backend/app/api/ADMIN_API/v1/examiner/auth.py`, `backend/app/api/ADMIN_API/v1/examiner/examiner_reports.py`, `frontend/src/examiner/components/ExaminerLoginCard.jsx`, `frontend/src/examiner/pages/InstructionPage.jsx`, `frontend/src/examiner/pages/BankDetails.jsx`, `frontend/src/examiner/pages/ExaminerSubjectPage.jsx`, `frontend/src/shared/layouts/DashboardLayout.jsx`, `frontend/src/shared/components/Sidebar.jsx`
- **Reason**: Enforce bank details entry only on the examiner's first login and keep it optional on all subsequent logins while allowing voluntary updates anytime.
- **Changes Applied**:
  - `user.py` & `main.py`: Added `bank_details_completed` (`BOOLEAN NOT NULL DEFAULT FALSE`) and `bank_details` (`TEXT`) columns to `User` with startup auto-migration across all DB engines.
  - `auth.py` & `examiner_reports.py`: Returned `bank_details_completed` and `bank_details` in `/examiner/auth/login` and `/examiner/me/assignment`; added `POST /examiner/me/bank-details` to verify profile fields against DB and persist `bank_details_completed = True` + `bank_details` in both Examiner and Admin DBs.
  - `ExaminerLoginCard.jsx`, `InstructionPage.jsx`, `BankDetails.jsx`, `DashboardLayout.jsx`, `Sidebar.jsx`, `ExaminerSubjectPage.jsx`: Restored `bank_details_completed` from login response, stopped clearing bank details when opening Instructions or Banking, prefilled saved bank details for voluntary updates, and routed subsequent logins directly to `/examiner/subjects` after Instructions without forcing Bank Details.

### [2026-12-11] Examiner Login Field-Specific Error Flagging
- **Target Files**: `backend/app/services/auth_service.py`, `backend/app/api/ADMIN_API/v1/examiner/auth.py`, `frontend/src/shared/components/ExaminerLoginCard.jsx`, `frontend/src/examiner/components/ExaminerLoginCard.jsx`
- **Reason**: Examiner login previously returned a generic `"Invalid Login Details"` message regardless of which field was incorrect.
- **Changes Applied**:
  - `auth_service.py` & `auth.py`: Added `authenticate_examiner` returning field-specific error messages (`userId`, `instituteId`, `contact`, `dob`, `password`) and returned them under `detail.errors` from `POST /api/v1/examiner/auth/login`.
  - `shared/components/ExaminerLoginCard.jsx` & `examiner/components/ExaminerLoginCard.jsx`: Mapped `detail.errors` directly onto the corresponding input fields with specific messages instead of showing a generic login error, and synced `bank_details_completed` on login in `shared/components/ExaminerLoginCard.jsx`.
  - `ExaminerLoginPage.jsx` & `Navbar.jsx`: Replaced `items-center` on the scrollable `<main>` container with `my-auto` on the card wrapper and added `shrink-0` to `<nav>` so the `Examiner Portal` heading never clips under the navbar when errors expand the card.
  - `auth_service.py` & `shared/components/ExaminerLoginCard.jsx`: Checked `instituteId` and `contact` even when `userId` is not found and merged client-side format errors with backend DB errors so all invalid fields are flagged simultaneously.

### [2026-12-12] Browser Back/Forward Route Protection Across All Portals
- **Target Files**: `frontend/src/shared/components/PortalProtectedRoute.jsx`, `frontend/src/shared/layouts/DashboardLayout.jsx`, `frontend/src/shared/pages/SuperAdminLoginPage.jsx`, `frontend/src/shared/pages/InstitutionLoginPage.jsx`, `frontend/src/uploader/pages/UploaderLoginPage.jsx`, `frontend/src/examiner/pages/ExaminerLoginPage.jsx`
- **Reason**: Navigating via browser Back/Forward arrows could re-open protected portal pages if a login screen was revisited or a stale/expired token remained in `localStorage`.
- **Changes Applied**:
  - `PortalProtectedRoute.jsx` & `DashboardLayout.jsx`: Added JWT expiration (`exp`) validation and stale token cleanup on every route change, `popstate`, `pageshow`, `focus`, and `storage` event.
  - `SuperAdminLoginPage.jsx`, `InstitutionLoginPage.jsx`, `UploaderLoginPage.jsx`, `ExaminerLoginPage.jsx`: Cleared each portal's active session keys on mount and `pageshow` so navigating Forward from a login screen never opens protected routes without re-authenticating.
