import os
import pandas as pd
import numpy as np
import pickle


class Predictor:
    def __init__(self, base_path):
        self.base_path = base_path
        # prefer model in project root, or inside the dataset folder
        self.model_path = os.path.join(base_path, 'model.pkl')
        alt = os.path.join(base_path, 'Crop-Recommendation-using-Weather-Prediction-main', 'model.pkl')
        if os.path.exists(alt):
            self.model_path = alt

    def _load_model(self):
        candidates = [
            os.path.join(self.base_path, '..', 'model.pkl'),
            os.path.join(self.base_path, 'model.pkl'),
            self.model_path
        ]
        for c in candidates:
            try:
                c_abs = os.path.abspath(c)
                if os.path.exists(c_abs):
                    with open(c_abs, 'rb') as f:
                        model = pickle.load(f)
                        return model
            except Exception:
                continue
        raise FileNotFoundError('model.pkl not found in project root or expected locations')

    def recommend_crop_from_features(self, N, P, K, temperature, humidity, ph, rainfall):
        """
        Recommend crop using explicit feature values (bypassing any city weather prediction).
        Returns: dict with crop, features, sources
        """
        model = self._load_model()
        features = {
            'N': float(N),
            'P': float(P),
            'K': float(K),
            'temperature': float(temperature),
            'humidity': float(humidity),
            'ph': float(ph),
            'rainfall': float(rainfall)
        }
        sources = {k: 'manual' for k in features}
        X = np.array([features['N'], features['P'], features['K'], features['temperature'], features['humidity'], features['ph'], features['rainfall']]).reshape(1, -1)
        pred = model.predict(X)
        recommended = str(pred.item()).title()
        return {'crop': recommended, 'features': features, 'sources': sources}

    def get_model_feature_order_and_class_averages(self):
        feature_order = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
        # build class averages from Crop_recommendation.csv
        crop_csv = os.path.join(self.base_path, 'Crop-Recommendation-using-Weather-Prediction-main', 'Crop_recommendation.csv')
        if not os.path.exists(crop_csv):
            crop_csv = os.path.join(self.base_path, '..', 'Crop-Recommendation-using-Weather-Prediction-main', 'Crop_recommendation.csv')
        if not os.path.exists(crop_csv):
            crop_csv = os.path.join(self.base_path, '..', 'Crop_recommendation.csv')
        if not os.path.exists(crop_csv):
            return feature_order, {}
        df = pd.read_csv(crop_csv)
        class_averages = {}
        # some datasets use 'label' or 'crop'
        label_col = 'label' if 'label' in df.columns else ('crop' if 'crop' in df.columns else None)
        if label_col is None:
            return feature_order, {}
        for label, group in df.groupby(label_col):
            class_averages[label] = {f: float(group[f].mean()) for f in feature_order if f in group.columns}
        return feature_order, class_averages
