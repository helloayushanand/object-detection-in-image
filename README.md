# 🏫 AI School Infrastructure Inspection System

An automated, end-to-end computer vision web application designed to assess, audit, and generate safety reports for school facilities. Powered by **Google Gemini 1.5 VLM**, **FastAPI**, and **React with Tailwind CSS**, the system validates assets and flags safety risks across classrooms, sanitation facilities, and structural areas.

---

## 🌟 Key Features

* **Multi-Category Inspection**: Contextual auditing tailored for **Classrooms**, **Washroom & Sanitation**, and **Infrastructure & Safety**.
* **Visual Language Model (VLM) Integration**: Leverages Gemini 1.5 Flash to automatically detect physical assets and identify structural defects (e.g., wall cracks, exposed wiring, water damage).
* **Smart Category Validation**: Built-in backend prompt normalization to verify image relevance before generating full reports.
* **Modern Light & Green Interface**: Clean, accessible UI built with React, Lucide Icons, and Tailwind CSS v4.
* **Structured JSON Diagnostics**: Guarantees consistent backend schemas using FastAPI and Pydantic validation.

---

## 📁 Repository Structure

```text
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py            # FastAPI app & endpoint definitions
│   │   ├── config.py          # Environment configuration & API keys
│   │   ├── schemas.py         # Pydantic models for responses/requests
│   │   └── services.py        # Gemini VLM model invocation & logic
│   ├── .env                   # Environment variables (API Keys)
│   └── requirements.txt       # Python backend dependencies
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── CategorySelector.jsx  # Category toggle tabs
    │   │   ├── FileUploader.jsx      # Drag-and-drop image upload
    │   │   └── InspectionReport.jsx  # Diagnostic & asset report rendering
    │   ├── App.jsx            # Main dashboard component
    │   ├── main.jsx           # React DOM entry point
    │   └── index.css          # Tailwind CSS directives & global styling
    ├── index.html             # HTML entry point
    ├── vite.config.js         # Vite configuration with Tailwind plugin
    └── package.json           # Node.js dependencies