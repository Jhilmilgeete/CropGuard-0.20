import io
import json
import os
import time
from typing import Any, Dict, List, Optional, Tuple

import httpx  # Import httpx

# Force CPU and reduce TensorFlow logging verbosity
os.environ.setdefault("CUDA_VISIBLE_DEVICES", "-1")
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")

import httpx
import numpy as np
import tensorflow as tf
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from pydantic import BaseModel, Field, validator

# App
app = FastAPI(title="CropGuardAI API", version="2.0.0")


@app.middleware("http")
async def log_requests(request, call_next):
    print(f"Incoming request: {request.method} {request.url}")
    response = await call_next(request)
    return response


# Paths
WORKING_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(WORKING_DIR, "model", "cropguard.h5")
CLASSES_PATH = os.path.join(WORKING_DIR, "classes.json")
KNOWLEDGE_PATH_EN = os.path.join(WORKING_DIR, "database_knowledge_english.json")
KNOWLEDGE_PATH_HI = os.path.join(WORKING_DIR, "database_knowledge_hindi.json")
TRANSLATIONS_PATH = os.path.join(WORKING_DIR, "translations.json")
FERTILIZER_GUIDE_PATH = os.path.join(WORKING_DIR, "fertilizers.json")
HISTORY_PATH = os.path.join(WORKING_DIR, "detection_history.json")

# Config
IMAGE_SIZE = (224, 224)
HEALTHY_THRESHOLD = 0.60
ALLOWED_IMAGE_TYPES = ("image/jpeg", "image/png", "image/jpg")
OPENWEATHER_API_KEY_ENV = "91f74bcb4a5283e4ec0df286d96bf2d0"
OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5/weather"
WEATHER_RATE_LIMIT_PER_MIN = 60  # free tier consideration


# Utilities
def load_classes(path: str) -> List[str]:
    with open(path, "r") as f:
        data = json.load(f)
    index_to_class: Dict[int, str] = {}
    for k, v in data.items():
        try:
            index = int(k)
        except Exception:
            index = k  # type: ignore
        index_to_class[int(index)] = v
    return [index_to_class[i] for i in sorted(index_to_class.keys())]


def load_knowledge(path: str) -> Dict[str, Dict[str, Any]]:
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}
    except UnicodeDecodeError as e:
        print(f"⚠️ Error reading {path}: {e}")
        return {}


def get_knowledge_by_language(language: str) -> Dict[str, Dict[str, Any]]:
    """Get disease knowledge in specified language"""
    if language == "hi":
        return load_knowledge(KNOWLEDGE_PATH_HI)
    else:
        return load_knowledge(KNOWLEDGE_PATH_EN)


def load_json_safe(path: str, default: Dict[str, Any] = None) -> Dict[str, Any]:
    if default is None:
        default = {}
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError, UnicodeDecodeError) as e:
        print(f"⚠️ Error reading {path}: {e}")
        return default


def preprocess_image_bytes(content: bytes) -> np.ndarray:
    image = Image.open(io.BytesIO(content)).convert("RGB")
    image = image.resize(IMAGE_SIZE)
    image_array = np.array(image).astype("float32") / 255.0
    image_array = np.expand_dims(image_array, axis=0)
    return image_array


def celsius_from_kelvin(k: float) -> float:
    return round(k - 273.15, 2)


def ms_to_kmph(ms: float) -> float:
    return round(ms * 3.6, 2)


# Response models
class PredictionResponse(BaseModel):
    predicted_class: str
    is_healthy: bool
    unhealthy_percent: int
    guidance: Dict[str, Any]
    language: str = "en"


class ClassesResponse(BaseModel):
    classes: List[str]


class WeatherRequest(BaseModel):
    city: Optional[str] = Field(default=None, description="City name (e.g., Mumbai)")
    lat: Optional[float] = Field(default=None, description="Latitude")
    lon: Optional[float] = Field(default=None, description="Longitude")
    language: str = Field(default="en", description="Response language: en or hi")

    @validator("language")
    def validate_language(cls, v: str) -> str:
        if v not in ("en", "hi"):
            return "en"
        return v


class WeatherResponse(BaseModel):
    location: str
    temperature_c: float
    humidity_percent: int
    rainfall_mm: float
    wind_speed_kmph: float
    conditions: str
    language: str = "en"


class DiseaseRiskRequest(BaseModel):
    crop_type: str = Field(..., description="Crop type (e.g., Tomato)")
    city: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    language: str = Field(default="en")


class DiseaseRiskItem(BaseModel):
    disease: str
    risk: str  # Low/Medium/High
    rationale: str
    preventive_actions: List[str]


class DiseaseRiskResponse(BaseModel):
    crop_type: str
    risks: List[DiseaseRiskItem]
    language: str = "en"


class SaveDetectionRequest(BaseModel):
    user_id: str
    timestamp: Optional[float] = None
    location: Optional[Dict[str, Any]] = None  # {city, lat, lon}
    disease: str
    crop_type: Optional[str] = None
    confidence: Optional[float] = None
    type: Optional[str] = "disease_detection"


class DiseaseHistoryResponse(BaseModel):
    user_id: str
    from_ts: float
    to_ts: float
    records: List[Dict[str, Any]]
    frequency_by_disease: Dict[str, int]


class FertilizerRecommendation(BaseModel):
    crop_type: str
    organic: List[Dict[str, Any]]
    chemical: List[Dict[str, Any]]
    soil_tips: List[str]
    language: str = "en"


# App
load_dotenv()  # load environment from .env if present
app = FastAPI(title="CropGuardAI API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load artifacts
model = tf.keras.models.load_model(MODEL_PATH)
classes = load_classes(CLASSES_PATH)
knowledge_en = load_knowledge(KNOWLEDGE_PATH_EN)
knowledge_hi = load_knowledge(KNOWLEDGE_PATH_HI)
translations = load_json_safe(TRANSLATIONS_PATH, default={})
fertilizer_data = load_json_safe(FERTILIZER_GUIDE_PATH, default={})
_weather_call_timestamps: List[float] = []  # naive in-memory rate limit window


def translate_text(text: str, language: str) -> str:
    if language == "hi":
        return translations.get("text", {}).get(
            text, translations.get("disease_names", {}).get(text, text)
        )
    return text


def translate_block(block: Any, language: str) -> Any:
    if language != "hi":
        return block
    if isinstance(block, str):
        return translate_text(block, language)
    if isinstance(block, list):
        return [translate_block(x, language) for x in block]
    if isinstance(block, dict):
        return {
            translate_block(k, language): translate_block(v, language)
            for k, v in block.items()
        }
    return block


def get_openweather_api_key() -> str:
    # Preferred: standard env var
    direct = os.getenv("OPENWEATHER_API_KEY", "").strip()
    if direct:
        return direct
    # If the constant holds an env var name, try that
    env_name = OPENWEATHER_API_KEY_ENV.strip()
    if env_name:
        val = os.getenv(env_name, "").strip()
        if val:
            return val
        # If the constant itself looks like a key (user pasted raw key here), use it
        looks_like_key = len(env_name) >= 20 and env_name.replace("_", "").isalnum()
        if looks_like_key:
            return env_name
    # Fallback: use the hardcoded key if nothing else works
    fallback_key = "91f74bcb4a5283e4ec0df286d96bf2d0"
    return fallback_key


def within_rate_limit(limit_per_min: int) -> bool:
    now = time.time()
    window_start = now - 60
    # prune
    while _weather_call_timestamps and _weather_call_timestamps[0] < window_start:
        _weather_call_timestamps.pop(0)
    return len(_weather_call_timestamps) < limit_per_min


def record_weather_call():
    _weather_call_timestamps.append(time.time())


async def fetch_weather(
    city: Optional[str], lat: Optional[float], lon: Optional[float]
) -> Tuple[Dict[str, Any], str]:
    if not within_rate_limit(WEATHER_RATE_LIMIT_PER_MIN):
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded for weather service. Please try again shortly.",
        )
    params: Dict[str, Any] = {"appid": get_openweather_api_key()}
    location_desc = ""
    if city:
        params["q"] = city
        location_desc = city
    elif lat is not None and lon is not None:
        params["lat"] = lat
        params["lon"] = lon
        location_desc = f"{lat},{lon}"
    else:
        raise HTTPException(status_code=400, detail="Provide either city or lat/lon")

    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            resp = await client.get(OPENWEATHER_BASE_URL, params=params)
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=503, detail=f"Weather service unavailable: {exc}"
            )
    record_weather_call()
    if resp.status_code != 200:
        raise HTTPException(
            status_code=resp.status_code, detail=f"Weather API error: {resp.text}"
        )
    data = resp.json()
    # parse
    main = data.get("main", {})
    wind = data.get("wind", {})
    weather_list = data.get("weather", [])
    rain = data.get("rain", {})
    rainfall = 0.0
    if isinstance(rain, dict):
        # OpenWeather uses keys like '1h' or '3h'
        rainfall = float(rain.get("1h") or rain.get("3h") or 0.0)
    conditions = weather_list[0]["description"] if weather_list else ""
    location_name = data.get("name") or location_desc
    parsed = {
        "location": location_name,
        "temperature_c": celsius_from_kelvin(float(main.get("temp", 0.0))),
        "humidity_percent": int(main.get("humidity", 0)),
        "rainfall_mm": round(rainfall, 2),
        "wind_speed_kmph": ms_to_kmph(float(wind.get("speed", 0.0))),
        "conditions": conditions,
    }
    return parsed, location_name


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.get("/classes", response_model=ClassesResponse)
def list_classes() -> ClassesResponse:
    return ClassesResponse(classes=classes)


@app.post("/weather", response_model=WeatherResponse)
async def weather_endpoint(req: WeatherRequest) -> WeatherResponse:
    data, location_name = await fetch_weather(req.city, req.lat, req.lon)
    if req.language == "hi":
        data_hi = data.copy()
        data_hi["conditions"] = translate_text(data["conditions"], "hi")
        return WeatherResponse(**data_hi, language="hi")
    return WeatherResponse(**data, language="en")


def infer_risks_from_weather(
    temp_c: float, humidity: int, rainfall_mm: float
) -> List[DiseaseRiskItem]:
    risks: List[DiseaseRiskItem] = []
    # Rule: High humidity + moderate temp → fungal disease risk
    if humidity >= 75 and 18 <= temp_c <= 30:
        risks.append(
            DiseaseRiskItem(
                disease="Fungal diseases",
                risk="High",
                rationale="High humidity with moderate temperature favors fungal growth",
                preventive_actions=[
                    "Ensure good airflow and avoid overhead irrigation",
                    "Apply protective fungicides preventively and rotate modes",
                ],
            )
        )
    # Rule: Recent rainfall + warm weather → blight risk
    if rainfall_mm >= 2.0 and temp_c >= 20:
        risks.append(
            DiseaseRiskItem(
                disease="Blight",
                risk="High" if temp_c >= 24 else "Medium",
                rationale="Rainfall with warm temperatures can trigger blight outbreaks",
                preventive_actions=[
                    "Scout frequently and remove infected leaves early",
                    "Apply recommended blight fungicides before heavy rains",
                ],
            )
        )
    # Rule: Dry conditions → powdery mildew risk
    if humidity <= 45 and rainfall_mm == 0.0 and 18 <= temp_c <= 32:
        risks.append(
            DiseaseRiskItem(
                disease="Powdery mildew",
                risk="Medium",
                rationale="Dry conditions with moderate warmth encourage powdery mildew",
                preventive_actions=[
                    "Avoid excessive nitrogen, improve airflow",
                    "Use sulfur or potassium bicarbonate preventively",
                ],
            )
        )
    return risks


@app.post("/disease-risk-alert", response_model=DiseaseRiskResponse)
async def disease_risk_alert(req: DiseaseRiskRequest) -> DiseaseRiskResponse:
    data, _ = await fetch_weather(req.city, req.lat, req.lon)
    risks = infer_risks_from_weather(
        temp_c=data["temperature_c"],
        humidity=data["humidity_percent"],
        rainfall_mm=data["rainfall_mm"],
    )
    # Keep top 3; here they are already concise
    risks = risks[:3]
    # Translate if needed
    if req.language == "hi":
        translated: List[DiseaseRiskItem] = []
        for r in risks:
            translated.append(
                DiseaseRiskItem(
                    disease=translate_text(r.disease, "hi"),
                    risk=translate_text(r.risk, "hi"),
                    rationale=translate_text(r.rationale, "hi"),
                    preventive_actions=[
                        translate_text(x, "hi") for x in r.preventive_actions
                    ],
                )
            )
        risks = translated
    return DiseaseRiskResponse(
        crop_type=req.crop_type, risks=risks, language=req.language
    )


@app.post("/predict", response_model=PredictionResponse)
async def predict(
    file: UploadFile = File(...),
    topk: int = 3,
    city: Optional[str] = Query(default=None),
    lat: Optional[float] = Query(default=None),
    lon: Optional[float] = Query(default=None),
    language: str = Query(default="en"),
    user_id: str = Query(..., description="User ID"),  # Get user_id from query
) -> PredictionResponse:
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported file type")

    content = await file.read()
    try:
        batch = preprocess_image_bytes(content)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image: {exc}")

    predictions = model.predict(batch)
    probs = predictions[0].astype(float)
    top_indices = np.argsort(probs)[::-1][:1]

    best_index = int(top_indices[0])
    best_class = classes[best_index]
    best_conf = float(probs[best_index])

    is_healthy = ("healthy" in best_class.lower()) and (best_conf >= HEALTHY_THRESHOLD)
    unhealthy_percent = 0 if is_healthy else int(round(best_conf * 100))

    # Get knowledge in the requested language
    knowledge = get_knowledge_by_language(language)
    guidance = knowledge.get(best_class) or {}
    if not guidance:
        if is_healthy:
            guidance = {
                "summary": "Plant appears healthy.",
                "recommendations": [
                    "Maintain regular watering and sunlight per crop needs",
                    "Monitor routinely for early signs of stress or disease",
                ],
            }
        else:
            readable = best_class.replace("___", " - ").replace("_", " ")
            guidance = {
                "summary": f"Detected condition: {readable}.",
                "recommendations": [
                    "Isolate affected plants to prevent spread",
                    "Remove heavily infected leaves if feasible",
                    "Consider appropriate fungicide or pesticide per local guidance",
                    "Improve airflow, avoid overhead watering",
                ],
                "disclaimer": "Verify locally; consult agronomist for precise treatment.",
            }

    # Optional weather/context integration for region-specific advice
    weather_context: Optional[Dict[str, Any]] = None
    try:
        if city or (lat is not None and lon is not None):
            weather_context, _ = await fetch_weather(city, lat, lon)
    except HTTPException:
        weather_context = None

    if weather_context:
        temp_c = weather_context["temperature_c"]
        humidity = weather_context["humidity_percent"]
        rainfall = weather_context["rainfall_mm"]
        regional_notes: List[str] = []
        if humidity >= 75:
            regional_notes.append(
                "High humidity detected: prefer systemic fungicides and improve ventilation"
            )
        if rainfall >= 2.0:
            regional_notes.append(
                "Recent rain: schedule protective sprays before next wet spell"
            )
        if 28 <= temp_c <= 36:
            regional_notes.append(
                "Warm conditions: monitor for rapid disease progression"
            )
        if regional_notes:
            guidance.setdefault("regional_advice", regional_notes)

    # Add Indian market suggestions (generic, non-brand)
    if not is_healthy:
        india_suggestions = [
            "Use copper formulations, mancozeb, chlorothalonil, azoxystrobin per label",
            "Rotate fungicide FRAC groups to prevent resistance",
            "Follow PHI and safety intervals as per Indian regulations",
        ]
        guidance.setdefault("india_market_treatments", india_suggestions)

    # For Hindi, get disease name translation if available
    if language == "hi":
        readable_class = translate_text(best_class, "hi")
        # Save detection history
        try:
            async with httpx.AsyncClient() as client:
                await client.post(
                    "/save-detection",
                    json={
                        "user_id": user_id,
                        "timestamp": time.time(),
                        "disease": best_class,
                        "crop_type": None,
                        "confidence": best_conf,
                        "location": {"city": city, "lat": lat, "lon": lon},
                    },
                    timeout=10.0,
                )
        except httpx.RequestError as e:
            print(f"Error saving detection history: {e}")
        return PredictionResponse(
            predicted_class=readable_class,
            is_healthy=is_healthy,
            unhealthy_percent=unhealthy_percent,
            guidance=guidance,  # Already in Hindi from knowledge file
            language="hi",
        )

    return PredictionResponse(
        predicted_class=best_class,
        is_healthy=is_healthy,
        unhealthy_percent=unhealthy_percent,
        guidance=guidance,
        language="en",
    )


def read_history_store() -> Dict[str, List[Dict[str, Any]]]:
    return load_json_safe(HISTORY_PATH, default={})


def write_history_store(data: Dict[str, List[Dict[str, Any]]]) -> None:
    tmp_path = HISTORY_PATH + ".tmp"
    with open(tmp_path, "w") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    os.replace(tmp_path, HISTORY_PATH)


@app.post("/save-detection")
def save_detection(req: SaveDetectionRequest) -> Dict[str, Any]:
    store = read_history_store()
    user_records = store.get(req.user_id, [])
    ts = req.timestamp if req.timestamp is not None else time.time()
    record = {
        "timestamp": ts,
        "location": req.location,
        "disease": req.disease,
        "crop_type": req.crop_type,
        "confidence": req.confidence,
        "type": req.type if hasattr(req, "type") else "disease_detection",
    }
    user_records.append(record)
    # keep only last 1000 records per user to bound file size
    if len(user_records) > 1000:
        user_records = user_records[-1000:]
    store[req.user_id] = user_records
    write_history_store(store)
    return {"status": "saved", "timestamp": ts}


@app.post("/disease-history", response_model=DiseaseHistoryResponse)
def disease_history(user_id: str, days: int = 30) -> DiseaseHistoryResponse:
    store = read_history_store()
    user_records = store.get(user_id, [])
    to_ts = time.time()
    from_ts = to_ts - days * 24 * 3600
    filtered = [r for r in user_records if r.get("timestamp", 0) >= from_ts]
    freq: Dict[str, int] = {}
    for r in filtered:
        d = r.get("disease") or "Unknown"
        freq[d] = freq.get(d, 0) + 1
    return DiseaseHistoryResponse(
        user_id=user_id,
        from_ts=from_ts,
        to_ts=to_ts,
        records=filtered,
        frequency_by_disease=freq,
    )


def find_crop_in_fertilizer_data(crop_type: str) -> Dict[str, Any]:
    """Find crop data in the comprehensive fertilizer database"""
    crops = fertilizer_data.get("crops", [])
    crop_type_lower = crop_type.lower()

    for crop in crops:
        if (
            crop.get("crop_name", "").lower() == crop_type_lower
            or crop_type_lower in crop.get("crop_name", "").lower()
        ):
            return crop

    # If not found, return None
    return None


@app.get("/fertilizer-recommendations", response_model=FertilizerRecommendation)
def fertilizer_recommendations(
    crop_type: str, language: str = "en"
) -> FertilizerRecommendation:
    crop_data = find_crop_in_fertilizer_data(crop_type)
    if not crop_data:
        raise HTTPException(
            status_code=404,
            detail=f"Fertilizer recommendations not found for crop: {crop_type}",
        )

    # Extract fertilizer recommendations from the comprehensive database
    organic_recs = []
    chemical_recs = []
    soil_tips = []

    # Get nutrient requirements
    nutrients = crop_data.get("nutrient_requirements", {})
    npk_info = f"NPK: {nutrients.get('npk_ratio', 'N/A')} (N: {nutrients.get('nitrogen_kg_per_hectare', 'N/A')}, P: {nutrients.get('phosphorus_kg_per_hectare', 'N/A')}, K: {nutrients.get('potassium_kg_per_hectare', 'N/A')} kg/ha)"

    # Process growth stages for recommendations
    growth_stages = crop_data.get("growth_stages", [])
    for stage in growth_stages:
        # Chemical fertilizers
        for fert in stage.get("chemical_fertilizers", []):
            chemical_recs.append(
                {
                    "name": fert.get("fertilizer_name", ""),
                    "composition": fert.get("composition", ""),
                    "dosage": f"{fert.get('dosage_kg_per_hectare', '')} kg/ha ({fert.get('dosage_kg_per_acre', '')} kg/acre)",
                    "timing": f"{stage.get('stage_name', '')} - {fert.get('timing', '')}",
                    "method": fert.get("application_method", ""),
                    "cost": fert.get("cost_estimate_inr", ""),
                }
            )

        # Organic fertilizers
        for fert in stage.get("organic_fertilizers", []):
            organic_recs.append(
                {
                    "name": fert.get("fertilizer_name", ""),
                    "composition": fert.get("composition", ""),
                    "dosage": f"{fert.get('dosage_kg_per_hectare', '')} kg/ha ({fert.get('dosage_kg_per_acre', '')} kg/acre)",
                    "timing": f"{stage.get('stage_name', '')} - {fert.get('timing', '')}",
                    "method": fert.get("application_method", ""),
                }
            )

    # Add soil tips
    soil_prefs = crop_data.get("soil_preference", [])
    if soil_prefs:
        soil_tips.append(f"Preferred soils: {', '.join(soil_prefs)}")

    climate_zones = crop_data.get("climate_zones", [])
    if climate_zones:
        soil_tips.append(f"Suitable for: {', '.join(climate_zones)} climate")

    soil_tips.append(npk_info)

    # Add general tips
    soil_tips.extend(
        [
            "Test soil every 2-3 years for accurate recommendations",
            "Apply fertilizers based on soil test results",
            "Follow proper irrigation schedule",
            "Monitor crop for nutrient deficiencies",
        ]
    )

    crop_name = translate_text(crop_type, language) if language == "hi" else crop_type

    return FertilizerRecommendation(
        crop_type=crop_name,
        organic=organic_recs[:5],  # Limit to top 5
        chemical=chemical_recs[:5],  # Limit to top 5
        soil_tips=soil_tips,
        language=language,
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000, reload=False)
