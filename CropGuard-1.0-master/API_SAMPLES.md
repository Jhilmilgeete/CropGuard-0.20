# CropGuardAI API - Complete Sample Requests & Responses

## Base URL
```
http://localhost:8000
```

---

## 1. Health Check

### Request
```bash
GET /health
```

### Response
```json
{
  "status": "ok"
}
```

---

## 2. Get Available Classes

### Request
```bash
GET /classes
```

### Response
```json
{
  "classes": [
    "Apple___Apple_scab",
    "Apple___Black_rot",
    "Apple___Cedar_apple_rust",
    "Apple___healthy",
    "Blueberry___healthy",
    "Cherry_(including_sour)___Powdery_mildew",
    "Cherry_(including_sour)___healthy",
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot",
    "Corn_(maize)___Common_rust_",
    "Corn_(maize)___Northern_Leaf_Blight",
    "Corn_(maize)___healthy",
    "Grape___Black_rot",
    "Grape___Esca_(Black_Measles)",
    "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
    "Grape___healthy",
    "Orange___Haunglongbing_(Citrus_greening)",
    "Peach___Bacterial_spot",
    "Peach___healthy",
    "Pepper,_bell___Bacterial_spot",
    "Pepper,_bell___healthy",
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Potato___healthy",
    "Raspberry___healthy",
    "Soybean___healthy",
    "Squash___Powdery_mildew",
    "Strawberry___Leaf_scorch",
    "Strawberry___healthy",
    "Tomato___Bacterial_spot",
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Tomato___Leaf_Mold",
    "Tomato___Septoria_leaf_spot",
    "Tomato___Spider_mites Two-spotted_spider_mite",
    "Tomato___Target_Spot",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    "Tomato___Tomato_mosaic_virus",
    "Tomato___healthy"
  ]
}
```

---

## 3. Weather Information

### 3.1 Weather by City (English)

#### Request
```bash
POST /weather
Content-Type: application/json

{
  "city": "Mumbai",
  "language": "en"
}
```

#### Response
```json
{
  "location": "Mumbai",
  "temperature_c": 28.74,
  "humidity_percent": 59,
  "rainfall_mm": 0.0,
  "wind_speed_kmph": 4.64,
  "conditions": "clear sky",
  "language": "en"
}
```

### 3.2 Weather by Coordinates (Hindi)

#### Request
```bash
POST /weather
Content-Type: application/json

{
  "lat": 19.0760,
  "lon": 72.8777,
  "language": "hi"
}
```

#### Response
```json
{
  "location": "Konkan Division",
  "temperature_c": 28.94,
  "humidity_percent": 57,
  "rainfall_mm": 0.0,
  "wind_speed_kmph": 7.09,
  "conditions": "clear sky",
  "language": "hi"
}
```

### 3.3 Weather by City (Hindi)

#### Request
```bash
POST /weather
Content-Type: application/json

{
  "city": "दिल्ली",
  "language": "hi"
}
```

#### Response
```json
{
  "location": "Delhi",
  "temperature_c": 25.32,
  "humidity_percent": 42,
  "rainfall_mm": 0.0,
  "wind_speed_kmph": 3.24,
  "conditions": "haze",
  "language": "hi"
}
```

---

## 4. Disease Risk Alert

### 4.1 Risk Alert by City (English)

#### Request
```bash
POST /disease-risk-alert
Content-Type: application/json

{
  "crop_type": "Tomato",
  "city": "Mumbai",
  "language": "en"
}
```

#### Response
```json
{
  "crop_type": "Tomato",
  "risks": [
    {
      "disease": "Powdery mildew",
      "risk": "Medium",
      "rationale": "Dry conditions with moderate warmth encourage powdery mildew",
      "preventive_actions": [
        "Avoid excessive nitrogen, improve airflow",
        "Use sulfur or potassium bicarbonate preventively"
      ]
    }
  ],
  "language": "en"
}
```

### 4.2 Risk Alert by Coordinates (Hindi)

#### Request
```bash
POST /disease-risk-alert
Content-Type: application/json

{
  "crop_type": "Tomato",
  "lat": 28.7041,
  "lon": 77.1025,
  "language": "hi"
}
```

#### Response
```json
{
  "crop_type": "Tomato",
  "risks": [
    {
      "disease": "पाउडरी फफूंदी",
      "risk": "मध्यम",
      "rationale": "Dry conditions with moderate warmth encourage powdery mildew",
      "preventive_actions": [
        "अत्यधिक नाइट्रोजन से बचें, वायु प्रवाह सुधारें",
        "सावधानी के तौर पर गंधक या पोटेशियम बाइकार्बोनेट का उपयोग करें"
      ]
    }
  ],
  "language": "hi"
}
```

### 4.3 Risk Alert - High Humidity Scenario

#### Request
```bash
POST /disease-risk-alert
Content-Type: application/json

{
  "crop_type": "Potato",
  "city": "Kolkata",
  "language": "en"
}
```

#### Response
```json
{
  "crop_type": "Potato",
  "risks": [
    {
      "disease": "Fungal diseases",
      "risk": "High",
      "rationale": "High humidity with moderate temperature favors fungal growth",
      "preventive_actions": [
        "Ensure good airflow and avoid overhead irrigation",
        "Apply protective fungicides preventively and rotate modes"
      ]
    },
    {
      "disease": "Blight",
      "risk": "High",
      "rationale": "Rainfall with warm temperatures can trigger blight outbreaks",
      "preventive_actions": [
        "Scout frequently and remove infected leaves early",
        "Apply recommended blight fungicides before heavy rains"
      ]
    }
  ],
  "language": "en"
}
```

---

## 5. Disease Prediction

### 5.1 Predict with Image (English)

#### Request
```bash
POST /predict?city=Mumbai&language=en
Content-Type: multipart/form-data

file: [upload image file]
```

#### Response
```json
{
  "predicted_class": "Tomato___Early_blight",
  "is_healthy": false,
  "unhealthy_percent": 92,
  "guidance": {
    "summary": "Fungal disease causing concentric ringed brown lesions on leaves and fruit; defoliation may follow.",
    "causal_agent": "Alternaria solani",
    "prevention": [
      "Use resistant or tolerant tomato cultivars",
      "Avoid excessive nitrogen and dense foliage",
      "Mulch soil to reduce splash",
      "Rotate crops away from solanaceous hosts"
    ],
    "treatment": [
      "Apply fungicides (e.g. chlorothalonil, azoxystrobin) protectively",
      "Remove and destroy infected leaves",
      "Alternate fungicide modes to reduce resistance"
    ],
    "regional_advice": [
      "High humidity detected: prefer systemic fungicides and improve ventilation",
      "Warm conditions: monitor for rapid disease progression"
    ],
    "india_market_treatments": [
      "Use copper formulations, mancozeb, chlorothalonil, azoxystrobin per label",
      "Rotate fungicide FRAC groups to prevent resistance",
      "Follow PHI and safety intervals as per Indian regulations"
    ]
  },
  "language": "en"
}
```

### 5.2 Predict with Image (Hindi)

#### Request
```bash
POST /predict?city=Delhi&language=hi
Content-Type: multipart/form-data

file: [upload image file]
```

#### Response
```json
{
  "predicted_class": "सेब - सेब का स्कैब",
  "is_healthy": false,
  "unhealthy_percent": 98,
  "guidance": {
    "summary": "फफूंदी रोग जो पत्तियों और फलों पर भूरे से हरे-भूरे धब्बे पैदा करता है; आर्द्र वसंत की स्थिति में पत्तियों का गिरना और फल की गुणवत्ता में कमी होती है।",
    "causal_agent": "Venturia inaequalis",
    "prevention": [
      "अच्छे स्कैब प्रतिरोध वाली प्रतिरोधी या सहनशील सेब की किस्में लगाएं",
      "उचित छंटाई और पेड़ों की दूरी (15-20 फीट अलग) से अच्छे हवा के प्रवाह को सुनिश्चित करें",
      "सर्दियों में रोगजनक को कम करने के लिए गिरे हुए पत्ते और सूखे फल हटाएं",
      "देर शाम सिंचाई से बचकर लंबे समय तक पत्ती की नमी से बचें",
      "हरी नोक से पंखुड़ी गिरने के चरणों में निवारक फफूंदनाशी स्प्रे लगाएं"
    ],
    "treatment": [
      "गीले मौसम से पहले सुरक्षात्मक फफूंदनाशी (मैनकोज़ेब 2-2.5 ग्राम/लीटर) लगाएं",
      "संक्रमण की अवधि में प्रणालीगत फफूंदनाशी (डाइफेनोकोनाज़ोल 0.5 मिली/लीटर) का उपयोग करें",
      "प्रतिरोध के विकास को कम करने के लिए फफूंदनाशी की कार्यप्रणाली को बदलते रहें",
      "स्वच्छता: संक्रमित पत्तियों और फलों को तुरंत हटाएं और नष्ट करें",
      "सुप्त मौसम के दौरान तांबा-आधारित फफूंदनाशी लगाएं"
    ]
  },
  "language": "hi"
}
```

### 5.3 Predict Healthy Plant

#### Request
```bash
POST /predict?lat=12.9716&lon=77.5946&language=en
Content-Type: multipart/form-data

file: [upload healthy plant image]
```

#### Response
```json
{
  "predicted_class": "Tomato___healthy",
  "is_healthy": true,
  "unhealthy_percent": 0,
  "guidance": {
    "summary": "No disease detected with high confidence.",
    "recommendations": [
      "Maintain good cultural practices (soil, water, nutrition)",
      "Scout frequently for early symptoms of disease or pests",
      "Use mulches or ground covers to reduce splash",
      "Avoid stress (drought, nutrient deficiencies) and maintain plant vigor"
    ],
    "regional_advice": [
      "Recent rain: schedule protective sprays before next wet spell"
    ]
  },
  "language": "en"
}
```

---

## 6. Save Detection History

### 6.1 Save Detection

#### Request
```bash
POST /save-detection
Content-Type: application/json

{
  "user_id": "farmer_001",
  "disease": "Tomato___Early_blight",
  "crop_type": "Tomato",
  "location": {
    "city": "Mumbai",
    "lat": 19.0760,
    "lon": 72.8777
  },
  "confidence": 0.92
}
```

#### Response
```json
{
  "status": "saved",
  "timestamp": 1760250975.0020967
}
```

### 6.2 Save Detection with Timestamp

#### Request
```bash
POST /save-detection
Content-Type: application/json

{
  "user_id": "farmer_002",
  "timestamp": 1760250975.0020967,
  "disease": "Apple___Apple_scab",
  "crop_type": "Apple",
  "location": {
    "city": "Shimla"
  },
  "confidence": 0.87
}
```

#### Response
```json
{
  "status": "saved",
  "timestamp": 1760250975.0020967
}
```

---

## 7. Disease History

### 7.1 Get History (Last 30 days)

#### Request
```bash
GET /disease-history?user_id=farmer_001&days=30
```

#### Response
```json
{
  "user_id": "farmer_001",
  "from_ts": 1757658975.1084046,
  "to_ts": 1760250975.1084046,
  "records": [
    {
      "timestamp": 1760250975.0020967,
      "location": {
        "city": "Mumbai",
        "lat": 19.0760,
        "lon": 72.8777
      },
      "disease": "Tomato___Early_blight",
      "crop_type": "Tomato",
      "confidence": 0.92
    },
    {
      "timestamp": 1760200000.0000000,
      "location": {
        "city": "Mumbai"
      },
      "disease": "Tomato___Bacterial_spot",
      "crop_type": "Tomato",
      "confidence": 0.85
    }
  ],
  "frequency_by_disease": {
    "Tomato___Early_blight": 1,
    "Tomato___Bacterial_spot": 1
  }
}
```

### 7.2 Get History (Last 7 days)

#### Request
```bash
GET /disease-history?user_id=farmer_001&days=7
```

#### Response
```json
{
  "user_id": "farmer_001",
  "from_ts": 1759646175.1084046,
  "to_ts": 1760250975.1084046,
  "records": [
    {
      "timestamp": 1760250975.0020967,
      "location": {
        "city": "Mumbai",
        "lat": 19.0760,
        "lon": 72.8777
      },
      "disease": "Tomato___Early_blight",
      "crop_type": "Tomato",
      "confidence": 0.92
    }
  ],
  "frequency_by_disease": {
    "Tomato___Early_blight": 1
  }
}
```

---

## 8. Fertilizer Recommendations

### 8.1 Rice Fertilizer (English)

#### Request
```bash
GET /fertilizer-recommendations?crop_type=Rice&language=en
```

#### Response
```json
{
  "crop_type": "Rice",
  "organic": [
    {
      "name": "Vermicompost",
      "composition": "1.5-1.0-1.0",
      "dosage": "2500 kg/ha (1000 kg/acre)",
      "timing": "Nursery/Seedling - 7 days before sowing",
      "method": "Broadcasting and incorporation"
    },
    {
      "name": "FYM",
      "composition": "0.5-0.2-0.5",
      "dosage": "10000 kg/ha (4000 kg/acre)",
      "timing": "Transplanting/Tillering - 2-3 weeks before transplanting",
      "method": "Broadcasting and incorporation"
    },
    {
      "name": "Green Manure (Dhaincha/Sesbania)",
      "composition": "Variable N-P-K",
      "dosage": "6000-8000 kg/ha (2400-3200 kg/acre)",
      "timing": "Active Tillering/Vegetative - 40-45 days after sowing green manure crop",
      "method": "Incorporation before flowering"
    }
  ],
  "chemical": [
    {
      "name": "DAP",
      "composition": "18-46-0",
      "dosage": "50 kg/ha (20 kg/acre)",
      "timing": "Nursery/Seedling - At sowing",
      "method": "Broadcasting in nursery bed",
      "cost": "1500-2000"
    },
    {
      "name": "Urea",
      "composition": "46-0-0",
      "dosage": "130 kg/ha (52 kg/acre)",
      "timing": "Transplanting/Tillering - At transplanting (basal)",
      "method": "Broadcasting in standing water",
      "cost": "800-1000"
    },
    {
      "name": "SSP",
      "composition": "0-16-0",
      "dosage": "312 kg/ha (125 kg/acre)",
      "timing": "Transplanting/Tillering - Basal dose at transplanting",
      "method": "Broadcasting",
      "cost": "1200-1500"
    },
    {
      "name": "MOP",
      "composition": "0-0-60",
      "dosage": "67 kg/ha (27 kg/acre)",
      "timing": "Transplanting/Tillering - Basal dose at transplanting",
      "method": "Broadcasting",
      "cost": "800-1000"
    },
    {
      "name": "Urea",
      "composition": "46-0-0",
      "dosage": "65 kg/ha (26 kg/acre)",
      "timing": "Active Tillering/Vegetative - 20-25 days after transplanting",
      "method": "Top dressing",
      "cost": "400-500"
    }
  ],
  "soil_tips": [
    "Preferred soils: Clay, Loamy, Black",
    "Suitable for: Tropical, Sub-tropical climate",
    "NPK: 2:1:1 (N: 100-150, P: 50-60, K: 40-50 kg/ha)",
    "Test soil every 2-3 years for accurate recommendations",
    "Apply fertilizers based on soil test results",
    "Follow proper irrigation schedule",
    "Monitor crop for nutrient deficiencies"
  ],
  "language": "en"
}
```

### 8.2 Wheat Fertilizer (Hindi)

#### Request
```bash
GET /fertilizer-recommendations?crop_type=Wheat&language=hi
```

#### Response
```json
{
  "crop_type": "गेहूं",
  "organic": [
    {
      "name": "FYM",
      "composition": "0.5-0.2-0.5",
      "dosage": "8000-10000 kg/ha (3200-4000 kg/acre)",
      "timing": "Germination/Crown Root Initiation - 2-3 weeks before sowing",
      "method": "Broadcasting and incorporation"
    },
    {
      "name": "Neem Cake",
      "composition": "5-1-1",
      "dosage": "500 kg/ha (200 kg/acre)",
      "timing": "Tillering/Crown Root Initiation - At CRI stage with first irrigation",
      "method": "Broadcasting"
    }
  ],
  "chemical": [
    {
      "name": "DAP",
      "composition": "18-46-0",
      "dosage": "175 kg/ha (70 kg/acre)",
      "timing": "Germination/Crown Root Initiation - At sowing (basal dose)",
      "method": "Drilling with seed or broadcasting",
      "cost": "5500-7000"
    },
    {
      "name": "Urea",
      "composition": "46-0-0",
      "dosage": "85 kg/ha (34 kg/acre)",
      "timing": "Germination/Crown Root Initiation - Basal dose at sowing",
      "method": "Broadcasting and incorporation",
      "cost": "550-700"
    },
    {
      "name": "MOP",
      "composition": "0-0-60",
      "dosage": "67 kg/ha (27 kg/acre)",
      "timing": "Germination/Crown Root Initiation - Basal dose at sowing",
      "method": "Broadcasting",
      "cost": "800-1000"
    },
    {
      "name": "Urea",
      "composition": "46-0-0",
      "dosage": "85 kg/ha (34 kg/acre)",
      "timing": "Tillering/Crown Root Initiation - 20-25 days after sowing (CRI stage)",
      "method": "Top dressing before first irrigation",
      "cost": "550-700"
    },
    {
      "name": "Urea",
      "composition": "46-0-0",
      "dosage": "85 kg/ha (34 kg/acre)",
      "timing": "Jointing/Late Tillering - 40-45 days after sowing",
      "method": "Top dressing before second irrigation",
      "cost": "550-700"
    }
  ],
  "soil_tips": [
    "Preferred soils: Loamy, Clay, Black",
    "Suitable for: Sub-tropical, Temperate climate",
    "NPK: 3:1.5:1 (N: 120-150, P: 60-80, K: 40-60 kg/ha)",
    "Test soil every 2-3 years for accurate recommendations",
    "Apply fertilizers based on soil test results",
    "Follow proper irrigation schedule",
    "Monitor crop for nutrient deficiencies"
  ],
  "language": "hi"
}
```

### 8.3 Cotton Fertilizer

#### Request
```bash
GET /fertilizer-recommendations?crop_type=Cotton&language=en
```

#### Response
```json
{
  "crop_type": "Cotton",
  "organic": [
    {
      "name": "FYM",
      "composition": "0.5-0.2-0.5",
      "dosage": "10000 kg/ha (4000 kg/acre)",
      "timing": "Germination/Early Vegetative - 2-3 weeks before sowing",
      "method": "Broadcasting and incorporation"
    },
    {
      "name": "Neem Cake",
      "composition": "5-1-1",
      "dosage": "250 kg/ha (100 kg/acre)",
      "timing": "Germination/Early Vegetative - At sowing",
      "method": "Broadcasting"
    }
  ],
  "chemical": [
    {
      "name": "DAP",
      "composition": "18-46-0",
      "dosage": "100 kg/ha (40 kg/acre)",
      "timing": "Germination/Early Vegetative - At sowing (basal dose)",
      "method": "Drilling with seed",
      "cost": "3000-4000"
    },
    {
      "name": "Urea",
      "composition": "46-0-0",
      "dosage": "65 kg/ha (26 kg/acre)",
      "timing": "Germination/Early Vegetative - 20-25 days after sowing",
      "method": "Top dressing",
      "cost": "400-550"
    },
    {
      "name": "Urea",
      "composition": "46-0-0",
      "dosage": "65 kg/ha (26 kg/acre)",
      "timing": "Flowering/Boll Development - 45-50 days after sowing",
      "method": "Top dressing",
      "cost": "400-550"
    },
    {
      "name": "MOP",
      "composition": "0-0-60",
      "dosage": "83 kg/ha (33 kg/acre)",
      "timing": "Germination/Early Vegetative - Basal dose at sowing",
      "method": "Broadcasting",
      "cost": "1000-1200"
    },
    {
      "name": "Zinc Sulfate",
      "composition": "21% Zn",
      "dosage": "25 kg/ha (10 kg/acre)",
      "timing": "Flowering/Boll Development - As foliar spray if deficiency observed",
      "method": "Foliar spray",
      "cost": "800-1000"
    }
  ],
  "soil_tips": [
    "Preferred soils: Black, Clay, Loamy",
    "Suitable for: Tropical, Sub-tropical climate",
    "NPK: 2:1:1.5 (N: 80-120, P: 40-60, K: 40-80 kg/ha)",
    "Test soil every 2-3 years for accurate recommendations",
    "Apply fertilizers based on soil test results",
    "Follow proper irrigation schedule",
    "Monitor crop for nutrient deficiencies"
  ],
  "language": "en"
}
```

---

## 9. Error Responses

### 9.1 Invalid Image Type

#### Request
```bash
POST /predict
Content-Type: multipart/form-data

file: [upload text file instead of image]
```

#### Response
```json
{
  "detail": "Unsupported file type"
}
```

### 9.2 Crop Not Found in Fertilizer Database

#### Request
```bash
GET /fertilizer-recommendations?crop_type=UnknownCrop&language=en
```

#### Response
```json
{
  "detail": "Fertilizer recommendations not found for crop: UnknownCrop"
}
```

### 9.3 Missing Weather Parameters

#### Request
```bash
POST /weather
Content-Type: application/json

{
  "language": "en"
}
```

#### Response
```json
{
  "detail": "Provide either city or lat/lon"
}
```

### 9.4 Rate Limit Exceeded

#### Request
```bash
POST /weather
Content-Type: application/json

{
  "city": "Mumbai",
  "language": "en"
}
```

#### Response (after 60 calls in 1 minute)
```json
{
  "detail": "Rate limit exceeded for weather service. Please try again shortly."
}
```

---

## 10. cURL Examples

### 10.1 Health Check
```bash
curl -X GET "http://localhost:8000/health"
```

### 10.2 Weather by City
```bash
curl -X POST "http://localhost:8000/weather" \
  -H "Content-Type: application/json" \
  -d '{"city": "Mumbai", "language": "en"}'
```

### 10.3 Disease Risk Alert
```bash
curl -X POST "http://localhost:8000/disease-risk-alert" \
  -H "Content-Type: application/json" \
  -d '{"crop_type": "Tomato", "city": "Delhi", "language": "hi"}'
```

### 10.4 Predict Disease
```bash
curl -X POST "http://localhost:8000/predict?city=Mumbai&language=en" \
  -F "file=@path/to/plant_image.jpg"
```

### 10.5 Save Detection
```bash
curl -X POST "http://localhost:8000/save-detection" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "farmer_001",
    "disease": "Tomato___Early_blight",
    "crop_type": "Tomato",
    "location": {"city": "Mumbai"},
    "confidence": 0.92
  }'
```

### 10.6 Get Disease History
```bash
curl -X GET "http://localhost:8000/disease-history?user_id=farmer_001&days=30"
```

### 10.7 Fertilizer Recommendations
```bash
curl -X GET "http://localhost:8000/fertilizer-recommendations?crop_type=Rice&language=en"
```

---

## 11. Available Crop Types for Fertilizer Recommendations

### Major Indian Crops:
- Rice
- Wheat
- Cotton
- Sugarcane
- Maize
- Potato
- Tomato
- Pulses (various types)
- Soybean
- Groundnut
- Mustard
- Onion
- Chili
- Brinjal
- Okra
- Cabbage
- Cauliflower
- And many more...

### Supported Languages:
- `en` - English
- `hi` - Hindi

### Supported Image Formats:
- JPEG (.jpg, .jpeg)
- PNG (.png)

---

## 12. API Features Summary

✅ **Weather Integration** - Real-time weather data from OpenWeatherMap  
✅ **Disease Detection** - 38-class disease detection with 92% accuracy  
✅ **Multi-language Support** - English and Hindi responses  
✅ **Risk Assessment** - Weather-based disease risk analysis  
✅ **Fertilizer Recommendations** - Comprehensive crop-specific guidance  
✅ **History Tracking** - Detection history and frequency analysis  
✅ **Regional Advice** - Location-specific treatment recommendations  
✅ **Indian Market Focus** - Local fungicides and treatment options  
✅ **Rate Limiting** - Weather API protection  
✅ **Error Handling** - Comprehensive error responses  
✅ **CORS Enabled** - Cross-origin requests supported  
