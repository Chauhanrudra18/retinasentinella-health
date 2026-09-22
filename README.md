# RetinaSentinella Health

Build a professional, INTERACTIVE FRONTEND PROTOTYPE for a medical AI screening application called:

RETINASENTINELLA

“Explainable AI for Diabetic Retinopathy Screening”

IMPORTANT:

This is a FRONTEND APPLICATION, NOT a presentation website.

The application must be interactive and demonstrate the complete RetinaSentinella screening workflow.

Do NOT create a landing page or marketing website.

The user should be able to:

1. Start a new screening

2. Enter patient information

3. Upload a real fundus image

4. See the uploaded image

5. Run image quality assessment

6. Run AI analysis

7. See DR classification

8. See lesion detection

9. See lesion segmentation/marked regions

10. See explainability results

11. Run consistency checking

12. Trigger a controlled re-check if required

13. Send conflicting cases to human review

14. Open review cases

15. Inspect fundus images with lesions visually marked

16. View patient history

17. Generate/view a screening report

18. Simulate offline mode and synchronization

The application should feel like an actual healthcare screening software prototype.

==================================================

1. TECHNOLOGY

==================================================

Use:

- React.js

- Vite

- Tailwind CSS

- Lucide React icons

- React state management

- Canvas/SVG overlays where required

- Responsive desktop-first design

Use frontend mock/demo data where a real backend or medical AI model is not connected.

IMPORTANT:

Create the AI functionality using a MODULAR INFERENCE ADAPTER.

Structure the frontend so that the demo inference can later be replaced by a real AI API/model without redesigning the UI.

For example:

runScreening(image)

runQualityAssessment(image)

runDRClassification(image)

runLesionAnalysis(image)

runExplainability(image)

runConsistencyCheck(model1, model2)

For this prototype, these functions can return realistic DEMO results based on the uploaded image.

Do NOT claim that the demo results are medically validated.

Display:

“Demo AI Analysis”

where appropriate.

==================================================

2. APPLICATION LAYOUT

==================================================

Create a persistent healthcare application layout.

LEFT SIDEBAR:

RetinaSentinella logo

- Dashboard

- New Screening

- Patients

- Screening History

- Review Queue

- Reports

- Settings

Bottom section:

- System Status

- Offline Mode

- User Profile

TOP BAR:

- Current page title

- Screening Centre

- Online / Offline status

- Notifications

- User profile

The sidebar should actually navigate between pages.

==================================================

3. DASHBOARD

==================================================

Create an interactive healthcare screening dashboard.

Title:

“Screening Dashboard”

Subtitle:

“AI-assisted diabetic retinopathy screening”

Cards:

- Total Screenings

- Screenings Today

- Review Required

- Follow-ups Pending

Recent Screening table:

Patient ID

Patient

Date

DR Grade

Image Quality

Review Status

Action

Example:

RS-1024

Demo Patient

21 Sep 2026

R2 – Moderate

Good

Review Required

View Report

When the user clicks “View Report”, navigate to the corresponding review/report page.

==================================================

4. NEW SCREENING

==================================================

This should NOT be a static page.

Create a real interactive screening wizard.

STEP INDICATOR:

1 Patient

2 Fundus Image

3 Quality Check

4 AI Analysis

5 Consistency

6 Review

7 Report

------------------------------------------

STEP 1 — PATIENT INFORMATION

------------------------------------------

Fields:

- Patient ID

- Patient Name

- Age

- Gender

- Diabetes Duration

- Contact Number

- Previous Screening Date

Use frontend validation.

Button:

“Continue to Image Capture”

Do not submit to a backend.

Store the values in React state.

------------------------------------------

STEP 2 — FUNDUS IMAGE

------------------------------------------

Create a professional image upload interface.

Allow:

- Drag and drop

- File selection

- Image preview

- Remove image

- Replace image

Accept:

JPG

JPEG

PNG

After upload:

Display the actual uploaded fundus image.

Show:

Image Name

Resolution

File Size

Eye: Right / Left

Buttons:

“Run Image Quality Check”

The button should only become active after an image is uploaded.

IMPORTANT:

Do NOT use a random stock image after the user uploads an image.

Always display the actual uploaded image.

------------------------------------------

STEP 3 — IMAGE QUALITY ASSESSMENT

------------------------------------------

When the user clicks:

“Run Image Quality Check”

show a short processing state:

“Assessing retinal image quality...”

Use a realistic loading animation for 1–2 seconds.

Then generate a demo quality result.

Example:

IMAGE QUALITY

✓ Suitable for AI Analysis

Quality indicators:

Sharpness       91%

Brightness      88%

Field Definition 94%

Artifacts       Low

Overall Quality:

GOOD

Then enable:

“Continue to AI Analysis”

Also provide:

“Retake Image”

If the demo result is poor:

⚠ Image Quality Insufficient

Reason:

Poor clarity / incomplete retinal field / excessive artifacts

Then:

“Retake Image”

The workflow must not continue to AI analysis until the image is acceptable.

==================================================

5. AI ANALYSIS

==================================================

After the user clicks:

“Continue to AI Analysis”

show a processing screen.

Title:

“AI Screening Analysis”

Show stages:

✓ Image preprocessing

✓ DR classification

✓ Lesion analysis

✓ Segmentation

✓ Explainability generation

✓ Consistency evaluation

Use animated progress indicators.

After processing, display results.

IMPORTANT:

This is a DEMO inference layer for the prototype.

Structure the code so a real ML API can later replace it.

------------------------------------------

MODEL 1 — DR CLASSIFICATION

------------------------------------------

Card:

“DR Classification”

Example result:

R2

Moderate Diabetic Retinopathy

Confidence:

92%

Show a confidence bar.

Also show:

Model:

RetinaSentinella DR Classifier

Status:

Analysis Complete

------------------------------------------

MODEL 2 — LESION ANALYSIS

------------------------------------------

Card:

“Lesion Analysis”

Example:

Microaneurysms:

Detected

Hemorrhages:

Detected

Exudates:

Detected

Cotton Wool Spots:

Not Detected

Show confidence values.

Example:

Microaneurysm: 89%

Hemorrhage: 86%

Exudate: 82%

==================================================

6. ACTUAL IMAGE + LESION MARKING

==================================================

This is VERY IMPORTANT.

Whenever an uploaded or demo fundus image is displayed after analysis, show lesion evidence directly ON the image.

Use:

HTML Canvas

OR

SVG overlay

over the fundus image.

Do NOT place random markers outside the image.

Markers must be positioned relative to the image coordinates.

Create realistic demo lesion annotations such as:

- Small red circles for microaneurysms

- Red irregular regions for hemorrhages

- Yellow/orange regions for exudates

- Optional segmentation boundaries

Create a legend:

● Microaneurysm

● Hemorrhage

● Exudate

● Cotton Wool Spot

Allow toggles:

☐ Show Lesions

☐ Show Segmentation

☐ Show Labels

When toggled off, the original fundus image remains visible.

When toggled on, the lesion overlays appear.

IMPORTANT:

The lesions shown by the demo must be clearly labelled:

“Demo AI Visualization”

unless they are generated by a real connected model.

==================================================

7. LESION SEGMENTATION

==================================================

Create a dedicated section:

“Pixel-Level Lesion Segmentation”

Show two panels:

LEFT:

Original Fundus Image

RIGHT:

Segmentation Overlay

The overlay should use semi-transparent colored masks.

Example:

Microaneurysm → small marked regions

Hemorrhage → larger irregular regions

Exudate → bright localized regions

Display metrics:

Dice Score:

0.86

IoU:

0.78

Precision:

0.89

Recall:

0.84

IMPORTANT:

Clearly label these as:

“Demo Evaluation Metrics”

Do not represent them as actual medical validation.

==================================================

8. EXPLAINABLE AI

==================================================

Create:

“Explainable AI”

Show:

Original Fundus Image

+

Grad-CAM style heatmap

The heatmap should be an overlay on the actual uploaded image.

Use a red/yellow intensity gradient to visually show model attention.

Provide tabs:

Grad-CAM

SHAP

Lesion Evidence

Grad-CAM:

“Model attention regions”

SHAP:

Show feature contribution bars.

Example:

Retinal Lesion Evidence      High

Hemorrhage Evidence          High

Image Quality                Low

Vascular Abnormality         Medium

Label:

“AI Explanation for Clinical Review”

Important:

Add a small disclaimer:

“AI explanations support interpretation and should not be considered standalone diagnostic evidence.”

==================================================

9. CONSISTENCY CHECK

==================================================

After Model 1 and Model 2 finish, automatically run:

“Consistency Check”

Do NOT require the user to manually press a button.

Show:

MODEL 1

DR Classification:

R2 – Moderate DR

MODEL 2

Lesion Evidence:

Multiple lesions detected

Then:

✓ Consistent

Message:

“Classification and lesion evidence are compatible.”

Create a DEMO conflict scenario accessible through a small:

“Simulate Conflict”

button.

When conflict is simulated:

Model 1:

R0 – No DR

Model 2:

Lesion Evidence Detected

Show:

⚠ Conflict Detected

Then display:

“Re-check required.”

Button:

“Run Re-check”

==================================================

10. CONTROLLED RE-CHECK

==================================================

When the user clicks:

“Run Re-check”

show:

“Re-check in progress...”

Use a short processing animation.

Display:

Re-check Attempt

1 / 1

IMPORTANT:

There must be exactly ONE re-check attempt.

After re-check:

CASE A:

✓ Results Consistent

OR

CASE B:

⚠ Persistent Conflict

If persistent conflict:

Show:

“Human Clinical Review Required”

Button:

“Send to Review Queue”

This should actually add the case to the frontend Review Queue state.

==================================================

11. REVIEW QUEUE

==================================================

Create:

“Clinical Review Queue”

Show cases requiring human review.

Columns:

Case ID

Patient

DR Classification

Lesion Evidence

Consistency

Re-check

Priority

Status

Action

Example:

RS-1024

Demo Patient

R0

Lesions Detected

Conflict

Completed

High

Pending Review

Button:

“Review”

Clicking “Review” MUST open the detailed review page.

==================================================

12. CLINICAL REVIEW PAGE

==================================================

This page must be visually strong.

Title:

“Clinical Review”

Show patient information at the top.

Then create a large image analysis area.

------------------------------------------

FUNDUS IMAGE REVIEW

------------------------------------------

Display an actual fundus image.

Use either:

1. The image uploaded during the current screening

OR

2. A bundled demo fundus image for existing review cases.

IMPORTANT:

The review page MUST contain a fundus image.

Overlay visible lesion markings.

Example:

Microaneurysms:

small red circular markers

Hemorrhages:

red irregular highlighted regions

Exudates:

yellow highlighted regions

Segmentation:

semi-transparent mask

Provide controls:

Original

Lesions

Segmentation

Grad-CAM

All Evidence

The user should be able to switch between these views.

------------------------------------------

CLINICAL EVIDENCE PANEL

------------------------------------------

Show:

DR Grade:

R2 – Moderate DR

AI Confidence:

92%

Lesion Findings:

✓ Microaneurysms

✓ Hemorrhages

✓ Exudates

Consistency:

✓ Consistent

Re-check:

Not Required

------------------------------------------

CLINICIAN REVIEW

------------------------------------------

Create:

“Clinical Review Decision”

Options:

○ Confirm AI Result

○ Modify Result

○ Request Further Review

Dropdown:

Clinical Assessment

Textarea:

“Add clinical notes...”

Button:

“Complete Review”

This should update the case status in frontend state.

==================================================

13. DEMO FUNDUS IMAGES

==================================================

The application must include several DEMO fundus images for existing review cases.

Use high-quality retinal/fundus images.

If external images cannot be used, include local placeholder/demo assets.

Each demo case should have different lesion overlays.

Example:

CASE 1:

R1 – Mild DR

Microaneurysms

CASE 2:

R2 – Moderate DR

Microaneurysms + Hemorrhages

CASE 3:

R3 – Severe DR

Multiple lesions

CASE 4:

Conflict Case

Classifier result conflicts with lesion evidence

IMPORTANT:

The lesion markings should visually correspond to the chosen demo case.

Do not simply place identical markers on every image.

==================================================

14. PATIENT HISTORY

==================================================

Create:

“Patient History”

Search patients.

Open patient profile.

Show:

Patient Information

Screening Timeline

Example:

Feb 2026

R1 – Mild DR

Jun 2026

R2 – Moderate DR

Sep 2026

R2 – Moderate DR

Show a simple trend visualization.

Also display:

Previous Lesions

Current Lesions

Follow-up Status

Button:

“Compare Screenings”

When clicked, show previous and current fundus images side-by-side.

==================================================

15. REPORT

==================================================

After screening is completed, create a report page.

Title:

“RetinaSentinella Screening Report”

Include:

Patient Information

Image Quality

DR Classification

Lesion Findings

Segmentation Evidence

Explainability

Consistency Check

Re-check Status

Clinical Review Status

Follow-up Status

Use the actual screening state/data generated during the workflow.

Do NOT use hardcoded values if the user has just completed a new screening.

For example:

If the uploaded image produced:

R2

then the report should display R2.

If lesions were detected:

show those lesions.

If consistency was successful:

show:

✓ Consistent

If conflict occurred:

show:

⚠ Clinical Review Required

Add:

“AI-assisted screening result — not a standalone diagnosis.”

Buttons:

“Print Report”

“Back to Dashboard”

==================================================

16. NEW SCREENING → REPORT DATA FLOW

==================================================

This is extremely important.

The application must maintain screening state across pages.

Example:

User enters:

Patient:

Demo Patient

Uploads:

fundus.jpg

↓

Quality check runs

↓

AI analysis runs

↓

Result:

R2

Lesions:

Microaneurysm

Hemorrhage

↓

Consistency:

Consistent

↓

Report automatically uses:

Patient:

Demo Patient

Image:

fundus.jpg

DR Grade:

R2

Lesions:

Microaneurysm + Hemorrhage

Do NOT reset the data when navigating between pages.

Use React state/context or another frontend-only state management approach.

==================================================

17. OFFLINE-FIRST UI

==================================================

Add an application status indicator.

ONLINE:

● Connected

OFFLINE:

● Offline Mode

When offline:

“Core screening functions available locally.”

Show:

Local AI:

Ready

Local Storage:

Available

Pending Sync:

3

Create a toggle in Settings:

“Simulate Offline Mode”

When enabled:

- Change status to Offline

- Show pending sync records

- Disable remote-only UI actions

- Keep screening workflow usable

This is a FRONTEND simulation.

Do not implement real synchronization.

==================================================

18. STORE & SYNC

==================================================

Create:

“Synchronization”

Show:

Local Records:

124

Pending Sync:

3

Last Sync:

Today 10:42 AM

Status:

✓ Local screening available

✓ Local reports available

⚠ Pending synchronization

Button:

“Sync Now”

When clicked, simulate a short synchronization animation and update:

Pending Sync:

0

Last Sync:

Just now

==================================================

19. PATIENT SEARCH

==================================================

Create patient search.

Search by:

Patient ID

Patient Name

Show:

Patient ID

Name

Age

Latest DR Grade

Last Screening

Follow-up Status

Clicking a patient opens their profile.

==================================================

20. SETTINGS

==================================================

Create:

System Settings

- Offline Mode

- Local Storage

- Sync Status

AI Settings

- Model Version

- Confidence Threshold

- Re-check Policy

Security

- Access Control

- Audit Log

These can be UI-only settings.

==================================================

21. IMPORTANT FRONTEND ARCHITECTURE

==================================================

Organize the frontend into reusable components.

Suggested structure:

src/

components/

  Sidebar

  Topbar

  StatusIndicator

  ScreeningStepper

  FundusViewer

  LesionOverlay

  SegmentationOverlay

  GradCAMOverlay

  QualityAssessment

  DRClassificationCard

  LesionAnalysisCard

  ConsistencyCheck

  RecheckPanel

  ReviewQueue

  ClinicalReview

  PatientHistory

  ScreeningReport

  SyncStatus

pages/

  Dashboard

  NewScreening

  ScreeningAnalysis

  ReviewQueue

  ClinicalReview

  Patients

  PatientProfile

  History

  Reports

  Settings

services/

  demoInference

  qualityAssessment

  screeningAnalysis

  explainability

state/

  screeningContext

  patientContext

The code should be clean and modular.

==================================================

22. DEMO INFERENCE ENGINE

==================================================

Create a frontend-only demo inference service.

Example:

demoInference(image)

should return an object such as:

{

  quality: {

    score: 91,

    status: "GOOD"

  },

  classification: {

    grade: "R2",

    label: "Moderate DR",

    confidence: 0.92

  },

  lesions: [

    {

      type: "microaneurysm",

      confidence: 0.89,

      coordinates: [...]

    },

    {

      type: "hemorrhage",

      confidence: 0.86,

      coordinates: [...]

    }

  ],

  segmentation: {

    available: true,

    dice: 0.86,

    iou: 0.78

  },

  consistency: {

    status: "consistent"

  }

}

The actual implementation can use deterministic demo values.

IMPORTANT:

The uploaded image should still be displayed as the source image.

The demo inference engine is only generating demonstration results.

Design this service so that later it can be replaced with:

POST /quality-check

POST /classify

POST /segment

POST /explain

POST /consistency

without redesigning the UI.

==================================================

23. FUNDUS IMAGE VIEWER

==================================================

Create a reusable FundusViewer component.

It should support:

- Original image

- Lesion overlay

- Segmentation overlay

- Grad-CAM overlay

- Zoom

- Reset zoom

- Fullscreen

Use Canvas or SVG overlays.

The overlay coordinates should scale correctly when the image size changes.

This is important because lesion markers must remain attached to the correct image location.

==================================================

24. VISUAL DESIGN

==================================================

Professional healthcare dashboard.

Use:

White background

Very light gray sections

Deep navy

Blue

Teal

Green

Amber

Red only for conflicts

Typography:

Inter / Arial / system sans-serif

Use:

Rounded cards

Subtle shadows

Thin borders

Clear spacing

Do not make the application overly colorful.

Do not use a dark dashboard.

Do not make it look like a marketing website.

==================================================

25. MEDICAL SAFETY / POSITIONING

==================================================

The application is an:

“AI-assisted diabetic retinopathy screening support system.”

It does NOT replace an ophthalmologist.

Use the wording:

“AI-assisted screening”

rather than:

“AI diagnosis”

Use:

“Human Clinical Review”

for uncertain or conflicting cases.

The final report must include:

“AI-assisted screening result — not a standalone diagnosis.”

==================================================

26. MOST IMPORTANT USER EXPERIENCE

==================================================

The following workflow MUST actually work in the frontend:

Dashboard

↓

New Screening

↓

Enter Patient

↓

Upload Fundus Image

↓

Image Preview

↓

Run Quality Check

↓

Quality Result

↓

Run AI Analysis

↓

Processing Animation

↓

DR Classification

+

Lesion Analysis

↓

Lesions displayed ON the uploaded fundus image

↓

Segmentation Overlay

↓

Explainable AI

↓

Automatic Consistency Check

↓

If conflict → One Re-check

↓

If persistent conflict → Review Queue

↓

Clinical Review

↓

Final Report

↓

Patient History

Do not make this a collection of disconnected static pages.

The user should feel like they are actually operating a RetinaSentinella screening system.

==================================================

27. FINAL IMPORTANT REQUIREMENT

==================================================

STRICTLY FRONTEND.

However, it must be INTERACTIVE.

Use:

- Real file upload

- Real image preview

- Frontend state

- Processing states

- Demo inference functions

- Dynamic results

- Dynamic lesion overlays

- Dynamic reports

- Dynamic review queue

- Dynamic patient history

- Offline simulation

- Sync simulation

NO real backend is required.

NO real medical AI model is required at this stage.

But architect the frontend so a real AI model/API can be connected later.

The final product should look and behave like a working RetinaSentinella application rather than a static mockup.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d39bfb25-4345-4f13-9066-455ae7fd403d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
