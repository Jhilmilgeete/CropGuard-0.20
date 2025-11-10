# CropGuardAI - Intelligent Crop Disease Detection & Agricultural Advisory System

## 🌾 System Overview

CropGuardAI is an advanced FastAPI-based agricultural intelligence system designed specifically for Indian farmers. The system combines computer vision, weather data analysis, and comprehensive agricultural knowledge to provide real-time crop disease detection, weather-based risk alerts, and personalized fertilizer recommendations.

### 🎯 Core Mission
To empower Indian farmers with accessible, accurate, and actionable agricultural intelligence through AI-powered disease detection and comprehensive advisory services.

---

## 📁 Project Directory Structure

```
CropGuardAI/
├── backend/                          # Main backend application
│   ├── api.py                        # FastAPI application with all endpoints
│   ├── requirements.txt              # Python dependencies
│   ├── classes.json                  # 38 disease class mappings
│   ├── disease_knowledge.json        # Original disease knowledge base
│   ├── database_knowledge_english.json  # Comprehensive English disease database
│   ├── database_knowledge_hindi.json    # Comprehensive Hindi disease database
│   ├── translations.json             # English-Hindi translation mappings
│   ├── fertilizers.json              # Comprehensive fertilizer database (7,681 lines)
│   ├── detection_history.json        # User detection history storage
│   ├── model/                        # AI model directory
│   │   └── cropguard.h5             # Trained disease detection model (92% accuracy)
│   ├── test01.py                     # Test script 1
│   └── test02.py                     # Test script 2
├── frontend/                         # Frontend application (to be developed)
├── testing/                          # Test images for disease detection
│   ├── 1.JPG                        # Sample diseased plant image
│   ├── 2.JPG                        # Sample diseased plant image
│   ├── 3.JPG                        # Sample diseased plant image
│   ├── 4.JPG                        # Sample diseased plant image
│   ├── 5.JPG                        # Sample diseased plant image
│   ├── 6.JPG                        # Sample diseased plant image
│   └── 7.JPG                        # Sample diseased plant image
├── crop_env/                         # Python virtual environment
│   ├── bin/                         # Virtual environment binaries
│   ├── lib/                         # Python libraries
│   └── ...                          # Other virtual environment files
├── API_SAMPLES.md                    # Complete API documentation with examples
├── README.md                         # This comprehensive system documentation
└── test.py                          # Root level test file
```

---

## 🚀 System Features

### 1. 🤖 AI-Powered Disease Detection
**Core Technology**: TensorFlow-based deep learning model with 92% accuracy

**Capabilities**:
- **38 Disease Classes**: Detects diseases across multiple crop types
- **Real-time Analysis**: Instant disease identification from plant images
- **Confidence Scoring**: Provides accuracy percentages for predictions
- **Multi-crop Support**: Apple, Tomato, Potato, Corn, Grape, Cherry, and more

**Supported Disease Categories**:
- **Apple Diseases**: Apple scab, Black rot, Cedar apple rust
- **Tomato Diseases**: Early blight, Late blight, Bacterial spot, Leaf mold, Septoria leaf spot
- **Potato Diseases**: Early blight, Late blight
- **Corn Diseases**: Cercospora leaf spot, Common rust, Northern Leaf Blight
- **Grape Diseases**: Black rot, Esca, Leaf blight
- **And 20+ more disease types**

### 2. 🌤️ Weather-Based Disease Risk Alerts
**Integration**: OpenWeatherMap API for real-time weather data

**Risk Assessment Logic**:
- **High Humidity + Moderate Temperature** → Fungal disease risk (High)
- **Recent Rainfall + Warm Weather** → Blight risk (High/Medium)
- **Dry Conditions + Moderate Warmth** → Powdery mildew risk (Medium)

**Weather Parameters Analyzed**:
- Temperature (°C)
- Humidity (%)
- Rainfall (mm)
- Wind Speed (km/h)
- Weather Conditions

**Output**: Top 3 disease risks with preventive actions and rationale

### 3. 🌡️ Comprehensive Weather Information
**Data Source**: OpenWeatherMap API (Free tier: 60 calls/minute)

**Location Support**:
- **City Names**: Mumbai, Delhi, Kolkata, Chennai, Bangalore, etc.
- **Coordinates**: Latitude/Longitude support for precise locations
- **Multi-language**: Weather descriptions in English and Hindi

**Weather Data Provided**:
- Current temperature in Celsius
- Humidity percentage
- Rainfall in millimeters
- Wind speed in km/h
- Weather conditions description
- Location name

### 4. 🌱 Intelligent Fertilizer Recommendations
**Database**: Comprehensive 7,681-line fertilizer database

**Crop Coverage**: 50+ major Indian crops including:
- **Cereals**: Rice, Wheat, Maize, Barley
- **Cash Crops**: Cotton, Sugarcane, Tobacco
- **Vegetables**: Tomato, Potato, Onion, Brinjal, Okra
- **Pulses**: Chickpea, Lentil, Mung bean, Pigeon pea
- **Oilseeds**: Mustard, Groundnut, Sunflower

**Recommendation Types**:
- **Organic Fertilizers**: FYM, Vermicompost, Green manure, Neem cake, Bone meal
- **Chemical Fertilizers**: NPK ratios, Urea, DAP, MOP, Micronutrients
- **Application Guidance**: Timing, dosage, method, cost estimates

**Detailed Information**:
- NPK ratios and quantities per hectare/acre
- Growth stage-specific recommendations
- Soil preference and climate suitability
- Cost estimates in Indian Rupees (INR)
- Application methods and timing
- Precautions and safety measures

---

## 🛠️ Technical Architecture

### Backend Technology Stack
- **Framework**: FastAPI (Python 3.11+)
- **AI/ML**: TensorFlow, Keras
- **Image Processing**: PIL (Pillow)
- **HTTP Client**: httpx (for weather API)
- **Data Validation**: Pydantic
- **Environment Management**: python-dotenv

### API Architecture
- **RESTful Design**: Standard HTTP methods and status codes
- **JSON Responses**: Structured data format
- **CORS Enabled**: Cross-origin request support
- **Rate Limiting**: Weather API protection
- **Error Handling**: Comprehensive error responses

### Data Storage
- **JSON Files**: Lightweight file-based storage
- **Detection History**: User-specific disease tracking
- **Knowledge Bases**: Separate English/Hindi disease databases
- **Translation Mappings**: English-Hindi text translations

---

## 🌐 API Endpoints

### Core Endpoints

#### 1. Health Check
```
GET /health
```
**Purpose**: Verify API service status
**Response**: `{"status": "ok"}`

#### 2. Disease Classes
```
GET /classes
```
**Purpose**: Get all 38 supported disease classes
**Response**: Array of disease class names

#### 3. Weather Information
```
POST /weather
```
**Purpose**: Get current weather data for location
**Parameters**:
- `city` (optional): City name (e.g., "Mumbai")
- `lat` (optional): Latitude
- `lon` (optional): Longitude
- `language`: "en" or "hi"

**Response**: Temperature, humidity, rainfall, wind speed, conditions

#### 4. Disease Risk Alert
```
POST /disease-risk-alert
```
**Purpose**: Get weather-based disease risk assessment
**Parameters**:
- `crop_type`: Crop name (e.g., "Tomato")
- `city` (optional): City name
- `lat` (optional): Latitude
- `lon` (optional): Longitude
- `language`: "en" or "hi"

**Response**: Top 3 disease risks with preventive actions

#### 5. Disease Detection
```
POST /predict
```
**Purpose**: Detect disease from plant image
**Parameters**:
- `file`: Image file (JPEG/PNG)
- `city` (optional): Location for regional advice
- `lat` (optional): Latitude
- `lon` (optional): Longitude
- `language`: "en" or "hi"

**Response**: Disease prediction with detailed guidance

#### 6. Fertilizer Recommendations
```
GET /fertilizer-recommendations
```
**Purpose**: Get crop-specific fertilizer guidance
**Parameters**:
- `crop_type`: Crop name (e.g., "Rice")
- `language`: "en" or "hi"

**Response**: Organic/chemical fertilizers with dosages and costs

#### 7. Save Detection History
```
POST /save-detection
```
**Purpose**: Store disease detection results
**Parameters**:
- `user_id`: Unique user identifier
- `disease`: Detected disease name
- `crop_type`: Crop type
- `location` (optional): Location data
- `confidence` (optional): Prediction confidence

**Response**: Save confirmation with timestamp

#### 8. Disease History
```
GET /disease-history
```
**Purpose**: Retrieve user's detection history
**Parameters**:
- `user_id`: User identifier
- `days` (optional): Number of days (default: 30)

**Response**: Detection records and frequency analysis

---

## 🎯 Key Features Explained

### 1. Disease Detection Process

**Input**: Plant leaf/fruit image (JPEG/PNG)
**Processing**:
1. Image preprocessing and resizing (224x224 pixels)
2. TensorFlow model inference
3. Confidence scoring
4. Disease class identification
5. Knowledge base lookup
6. Regional advice integration (if location provided)
7. Language-specific response generation

**Output**: 
- Disease name and confidence
- Detailed symptoms and causal agents
- Prevention strategies
- Treatment recommendations
- Indian market-specific fungicides
- Regional weather-based advice

### 2. Weather Integration Logic

**Data Flow**:
1. Location input (city or coordinates)
2. OpenWeatherMap API call
3. Weather data parsing
4. Risk assessment algorithm
5. Preventive action generation
6. Language-specific response

**Risk Calculation**:
- **Fungal Risk**: Humidity ≥75% + Temperature 18-30°C
- **Blight Risk**: Rainfall ≥2mm + Temperature ≥20°C
- **Mildew Risk**: Humidity ≤45% + No rain + Temperature 18-32°C

### 3. Fertilizer Recommendation System

**Database Structure**:
- **Crop Information**: Name, scientific name, category, growing seasons
- **Nutrient Requirements**: NPK ratios, micronutrients
- **Growth Stages**: Nursery, transplanting, flowering, fruiting
- **Fertilizer Details**: Name, composition, dosage, timing, method, cost
- **Soil Preferences**: Clay, loamy, black soil types
- **Climate Zones**: Tropical, sub-tropical, temperate

**Recommendation Process**:
1. Crop type identification
2. Database lookup
3. Growth stage analysis
4. Nutrient requirement calculation
5. Organic/chemical options
6. Cost estimation
7. Application timing
8. Language translation

### 4. Multi-language Support

**Language Support**:
- **English**: Technical terminology, scientific names
- **Hindi**: Translated disease names, guidance, recommendations

**Translation Strategy**:
- **Disease Names**: Direct translation mapping
- **Knowledge Base**: Separate English/Hindi databases
- **UI Text**: Translation dictionary
- **Dynamic Content**: Runtime translation

---

## 🔧 Installation & Setup

### Prerequisites
- Python 3.11+
- Virtual environment (recommended)
- OpenWeatherMap API key (optional, fallback available)

### Installation Steps

1. **Clone Repository**
```bash
git clone <repository-url>
cd CropGuardAI
```

2. **Create Virtual Environment**
```bash
python -m venv crop_env
source crop_env/bin/activate  # Linux/Mac
# or
crop_env\Scripts\activate     # Windows
```

3. **Install Dependencies**
```bash
cd backend
pip install -r requirements.txt
```

4. **Set Environment Variables** (Optional)
```bash
export OPENWEATHER_API_KEY="your_api_key_here"
```

5. **Run Application**
```bash
python api.py
# or
uvicorn api:app --host 0.0.0.0 --port 8000 --reload
```

6. **Access API**
- **API Base URL**: `http://localhost:8000`
- **Interactive Docs**: `http://localhost:8000/docs`
- **OpenAPI Spec**: `http://localhost:8000/openapi.json`

---

## 📊 System Performance

### Model Performance
- **Accuracy**: 92% on test dataset
- **Classes**: 38 disease categories
- **Input Size**: 224x224 pixels
- **Processing Time**: <2 seconds per image

### API Performance
- **Response Time**: <3 seconds for most endpoints
- **Weather API**: 60 calls/minute (free tier)
- **Concurrent Users**: Supports multiple simultaneous requests
- **Data Storage**: JSON-based, lightweight and fast

### Scalability
- **Horizontal Scaling**: Stateless design supports load balancing
- **Database**: Can be upgraded to PostgreSQL/MongoDB for production
- **Caching**: Weather data can be cached for improved performance
- **CDN**: Static files can be served via CDN

---

## 🌍 Target Audience

### Primary Users
- **Indian Farmers**: Small to medium-scale agricultural producers
- **Agricultural Extension Officers**: Field advisors and consultants
- **Agricultural Students**: Learning and research purposes
- **Agri-tech Companies**: Integration and development

### Use Cases
- **Field Diagnosis**: Real-time disease identification
- **Preventive Planning**: Weather-based risk assessment
- **Crop Management**: Fertilizer and treatment guidance
- **Educational**: Learning about plant diseases and treatments
- **Research**: Data collection and analysis

---

## 🛡️ Security & Privacy

### Data Protection
- **Image Processing**: Images processed locally, not stored permanently
- **User Data**: Minimal data collection, user-controlled
- **API Keys**: Environment variable protection
- **Rate Limiting**: Prevents API abuse

### Privacy Features
- **No Personal Data**: Only disease detection results stored
- **User IDs**: Simple string identifiers, no personal information
- **Local Storage**: All data stored locally on server
- **Data Retention**: Configurable history retention periods

---

## 🔮 Future Enhancements

### Planned Features
- **Mobile Application**: Native iOS/Android apps
- **Offline Mode**: Local model inference without internet
- **Voice Interface**: Hindi/English voice commands
- **SMS Integration**: Weather alerts via SMS
- **Blockchain**: Supply chain traceability
- **IoT Integration**: Sensor data integration
- **Advanced Analytics**: Trend analysis and predictions

### Technical Improvements
- **Database Upgrade**: PostgreSQL/MongoDB integration
- **Microservices**: Service-oriented architecture
- **Containerization**: Docker deployment
- **Cloud Deployment**: AWS/Azure integration
- **API Versioning**: Backward compatibility
- **Monitoring**: Application performance monitoring

---

## 📞 Support & Contact

### Documentation
- **API Documentation**: `API_SAMPLES.md`
- **Interactive Docs**: `http://localhost:8000/docs`
- **Code Comments**: Comprehensive inline documentation

### Troubleshooting
- **Common Issues**: Check logs for error messages
- **Weather API**: Verify API key configuration
- **Model Loading**: Ensure model file exists in correct path
- **Dependencies**: Verify all packages installed correctly

### Development
- **Contributing**: Follow standard Python development practices
- **Testing**: Use provided test scripts and sample images
- **Code Quality**: Maintain consistent coding standards
- **Documentation**: Update documentation with changes

---

## 📄 License & Credits

### Open Source Components
- **TensorFlow**: Machine learning framework
- **FastAPI**: Web framework
- **OpenWeatherMap**: Weather data API
- **PIL/Pillow**: Image processing

### Data Sources
- **ICAR**: Indian Council of Agricultural Research
- **State Agricultural Universities**: Regional crop data
- **Agronomic Research**: Scientific literature and studies
- **Field Trials**: Practical farming experience

### Acknowledgments
- **Indian Agricultural Community**: For practical insights
- **Research Institutions**: For scientific validation
- **Open Source Community**: For foundational technologies
- **Farmers**: For real-world testing and feedback

---

## 🎉 Conclusion

CropGuardAI represents a significant step forward in agricultural technology for Indian farmers. By combining cutting-edge AI with practical agricultural knowledge, weather intelligence, and multi-language support, the system provides comprehensive solutions for modern farming challenges.

The system's modular architecture, comprehensive documentation, and focus on Indian agricultural practices make it an ideal platform for both immediate use and future expansion. With its 92% disease detection accuracy, real-time weather integration, and detailed fertilizer recommendations, CropGuardAI empowers farmers with the knowledge and tools needed for successful crop management.

**Ready to revolutionize Indian agriculture, one crop at a time! 🌾🤖**
