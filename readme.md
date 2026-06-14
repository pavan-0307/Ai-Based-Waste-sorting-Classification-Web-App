# AI Waste Sorting Web App

This is a full-stack web application for waste classification using AI. It uses a Python Flask backend with PyTorch for the AI model and a React (Vite) frontend.

## Prerequisites

Before running the project in any IDE (VS Code, PyCharm, WebStorm, etc.), ensure you have the following installed:

1.  **Node.js**: [Download and Install Node.js](https://nodejs.org/) (Version 16 or higher recommended)
2.  **Python**: [Download and Install Python](https://www.python.org/) (Version 3.8 or higher recommended)
3.  **MongoDB**: Ensure you have a running MongoDB instance (local or Atlas).

## How to Run in Any IDE

### 1. Open the Project
Open the `AI-Waste-Sorting-Web-App-Pytorch` folder in your preferred IDE.

### 2. Backend Setup (Python)

1.  Open a terminal in your IDE.
2.  Navigate to the root directory (where `app.py` is located).
3.  Create a virtual environment (optional but recommended):
    ```bash
    python -m venv venv
    # Windows:
    .\venv\Scripts\activate
    # Mac/Linux:
    source venv/bin/activate
    ```
4.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
5.  Start the Backend Server:
    ```bash
    python app.py
    ```
    The backend will run on `http://localhost:5000`.

### 3. Frontend Setup (React)

1.  Open a **new** terminal window in your IDE.
2.  Navigate to the `project` folder:
    ```bash
    cd project
    ```
3.  Install Node dependencies:
    ```bash
    npm install
    ```
4.  Start the Frontend Development Server:
    ```bash
    npm run dev
    ```
    The frontend will run on `http://localhost:5173` (or similar).

### 4. Access the App
Open your browser and go to the URL shown in the frontend terminal (usually `http://localhost:5173`).

## Project Structure

-   `app.py`: Main Flask application file.
-   `model.py`: PyTorch model definition.
-   `project/`: Frontend React application.
-   `project/src/`: React source code.

## Troubleshooting

-   **Module Not Found**: Ensure you activated the virtual environment and ran `pip install -r requirements.txt`.
-   **npm command not found**: Ensure Node.js is installed and added to your system PATH.
-   **MongoDB Connection Error**: Check your connection string in `app.py` or ensure your local MongoDB service is running.
