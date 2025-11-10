from flask import Flask, render_template, request, redirect, url_for, flash, Response
import os
from predictor import Predictor
from models import init_db, get_db

app = Flask(__name__)
app.secret_key = 'change-me'

ROOT = os.path.dirname(__file__)
DATA_DIR = os.path.abspath(os.path.join(ROOT, '..'))

DB_PATH = os.path.join(ROOT, 'app.db')
init_db(DB_PATH)

predictor = Predictor(base_path=DATA_DIR)

@app.route('/')
def index():
    # Manual-only UI: do not attempt to read the city historical dataset
    # Pass an empty cities list so the template can render without city options
    return render_template('index.html', cities=[])

@app.route('/predict', methods=['POST'])
def predict():
    # Force manual-only operation: read manual fields and require them
    N = request.form.get('N')
    P = request.form.get('P')
    K = request.form.get('K')
    temperature = request.form.get('temperature')
    humidity = request.form.get('humidity')
    ph = request.form.get('ph')
    rainfall = request.form.get('rainfall')

    try:
        if not all([N, P, K, temperature, humidity, ph, rainfall]):
            flash('Please provide all manual feature values (N, P, K, temperature, humidity, ph, rainfall)')
            return redirect(url_for('index'))
        rec = predictor.recommend_crop_from_features(N, P, K, temperature, humidity, ph, rainfall)
        pred = {'Temperature': float(temperature), 'Humidity': float(humidity), 'Precipitation': float(rainfall)/36.0}
    except Exception as e:
        flash(f'Error during prediction: {e}')
        return redirect(url_for('index'))

    # persist to DB (no month, soil columns)
    try:
        conn = get_db(DB_PATH)
        cur = conn.cursor()
        f = rec.get('features', {})
        # Ensure numeric values
        N_v = float(f.get('N', 0))
        P_v = float(f.get('P', 0))
        K_v = float(f.get('K', 0))
        temp_v = float(f.get('temperature', 0))
        hum_v = float(f.get('humidity', 0))
        ph_v = float(f.get('ph', 0))
        rain_v = float(f.get('rainfall', 0))
        cur.execute('INSERT INTO predictions (N, P, K, temperature, humidity, ph, rainfall, predicted_crop) VALUES (?,?,?,?,?,?,?,?)', 
                   (N_v, P_v, K_v, temp_v, hum_v, ph_v, rain_v, rec['crop']))
        conn.commit()
        conn.close()
    except Exception:
        pass

    try:
        feature_order, class_averages = predictor.get_model_feature_order_and_class_averages()
    except Exception:
        feature_order, class_averages = None, {}

    return render_template('results.html', predictions=pred, recommended_crop=rec['crop'], features=rec['features'], 
                         sources=rec['sources'], feature_order=feature_order, class_averages=class_averages)


@app.route('/downloads')
@app.route('/downloads/all')
def download_all_predictions():
    # Download all manual predictions with features and recommended crop
    conn = get_db(DB_PATH)
    cur = conn.cursor()
    # First try to fetch full-feature rows
    try:
        cur.execute('SELECT id, N, P, K, temperature, humidity, ph, rainfall, predicted_crop, created_at FROM predictions ORDER BY created_at DESC')
        rows = cur.fetchall()
        # if no rows, still return header so user gets a CSV
        lines = ["id,N,P,K,temperature,humidity,ph,rainfall,predicted_crop,created_at"]
        for r in rows:
            vals = [str(r['id']), str(r['N'] if r['N'] is not None else ''), str(r['P'] if r['P'] is not None else ''), 
                   str(r['K'] if r['K'] is not None else ''), str(r['temperature'] if r['temperature'] is not None else ''), 
                   str(r['humidity'] if r['humidity'] is not None else ''), str(r['ph'] if r['ph'] is not None else ''), 
                   str(r['rainfall'] if r['rainfall'] is not None else ''), r['predicted_crop'] or '', r['created_at'] or '']
            esc = []
            for v in vals:
                if ',' in v or '"' in v:
                    v2 = '"' + v.replace('"', '""') + '"'
                else:
                    v2 = v
                esc.append(v2)
            lines.append(','.join(esc))
        csv_data = "\n".join(lines)
        conn.close()
        return Response(csv_data, mimetype='text/csv', headers={"Content-Disposition": "attachment;filename=all_predictions.csv"})
    except Exception:
        # Fallback: try a minimal export with available columns
        try:
            cur.execute('SELECT id, predicted_crop, created_at FROM predictions ORDER BY created_at DESC')
            rows = cur.fetchall()
            lines = ["id,predicted_crop,created_at"]
            for r in rows:
                vals = [str(r['id']), r['predicted_crop'] or '', r['created_at'] or '']
                esc = []
                for v in vals:
                    if ',' in v or '"' in v:
                        v2 = '"' + v.replace('"', '""') + '"'
                    else:
                        v2 = v
                    esc.append(v2)
                lines.append(','.join(esc))
            csv_data = "\n".join(lines)
            conn.close()
            return Response(csv_data, mimetype='text/csv', headers={"Content-Disposition": "attachment;filename=all_predictions_minimal.csv"})
        except Exception:
            conn.close()
            return Response('No prediction data available.', mimetype='text/plain')


@app.route('/history')
def history():
    conn = get_db(DB_PATH)
    cur = conn.cursor()
    cur.execute('SELECT id, predicted_crop, created_at FROM predictions ORDER BY created_at DESC')
    rows = cur.fetchall()
    conn.close()
    return render_template('history.html', rows=rows)


@app.route('/history/export')
def history_export():
    # Export the history table as CSV
    conn = get_db(DB_PATH)
    cur = conn.cursor()
    cur.execute('SELECT id, predicted_crop, created_at FROM predictions ORDER BY created_at DESC')
    rows = cur.fetchall()
    conn.close()

    # build CSV in memory
    lines = ["id,predicted_crop,created_at"]
    for r in rows:
        # r is a sqlite3.Row; convert fields to CSV-safe strings
        vals = [str(r['id']), r['predicted_crop'] or '', r['created_at'] or '']
        # simple escaping: wrap fields containing comma in quotes
        esc = []
        for v in vals:
            if ',' in v or '"' in v:
                v2 = '"' + v.replace('"', '""') + '"'
            else:
                v2 = v
            esc.append(v2)
        lines.append(','.join(esc))

    csv_data = "\n".join(lines)
    return Response(csv_data, mimetype='text/csv', headers={"Content-Disposition": "attachment;filename=prediction_history.csv"})

@app.route('/download/current')
def download_current_prediction():
    # Get the latest prediction
    conn = get_db(DB_PATH)
    cur = conn.cursor()
    cur.execute('SELECT * FROM predictions ORDER BY created_at DESC LIMIT 1')
    row = cur.fetchone()
    conn.close()
    if not row:
        return Response('No prediction data available.', mimetype='text/plain')
    # Build CSV for the latest prediction
    lines = ["Factor,Value,Source"]
    # All factors are manual
    for factor in ['N','P','K','temperature','humidity','ph','rainfall']:
        lines.append(f"{factor},{row[factor]},manual")
    lines.append("")
    lines.append("Recommended crop")
    lines.append(f"{row['predicted_crop']}")
    csv_data = "\n".join(lines)
    return Response(csv_data, mimetype='text/csv', headers={"Content-Disposition": "attachment;filename=current_prediction.csv"})

if __name__ == '__main__':
    app.run(debug=True)
