# Crop Recommendation Web UI

This small Flask app provides a minimal web interface to the crop recommendation system using the existing data and model in the repository.

Quick start (Windows / PowerShell):

1. Create and activate a virtual environment (optional but recommended):

   python -m venv .venv
   .\.venv\Scripts\Activate.ps1

2. Install requirements:

   pip install -r requirements.txt

3. From the `web_app` folder run:

   python app.py

4. Open http://127.0.0.1:5000 in your browser.

Notes:
- The app expects `edi.csv` and `model.pkl` to exist in the parent data folder (the project root where the notebook and CSV files live). If not found, the app will try some fallback paths.
- This is a minimal prototype. For production you'll want to harden input validation, error handling, and database usage.
