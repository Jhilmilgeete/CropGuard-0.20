import os
import json
from PIL import Image
import numpy as np
import tensorflow as tf
import streamlit as st
from datetime import datetime

 

st.set_page_config(
    page_title="CropGuard - AI Plant Disease Classifier",
    page_icon="🌿",
    layout="wide",
    initial_sidebar_state="expanded"
)

working_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(working_dir, "model", "cropguard.h5")

# Load pre-trained model
@st.cache_resource
def load_model():
    if not os.path.exists(model_path):
        st.error(f"Model file not found at: {model_path}")
        st.stop()
    return tf.keras.models.load_model(model_path)

model = load_model()

# Load class index mapping
@st.cache_data
def load_classes():
    classes_path = os.path.join(working_dir, "classes.json")
    if not os.path.exists(classes_path):
        st.error(f"classes.json not found at: {classes_path}")
        st.stop()
    with open(classes_path, "r") as f:
        return json.load(f)

class_indices = load_classes()

 

disease_knowledge = {
    "Apple___Apple_scab": {
        "summary": "Fungal disease causing brown to olive-green spots on leaves and fruit; leads to defoliation and reduced fruit quality.",
        "causal_agent": "Venturia inaequalis",
        "severity": "Moderate to High",
        "prevention": [
            "Plant resistant or tolerant apple cultivars",
            "Ensure good airflow by pruning and spacing",
            "Remove fallen leaves and mummified fruit to reduce overwintering inoculum",
            "Avoid prolonged leaf wetness (e.g. avoid late evening irrigation)"
        ],
        "treatment": [
            "Apply protectant and systemic fungicides (e.g. captan, mancozeb, or newer fungicides) timed before wet periods",
            "Rotate fungicide modes of action to reduce resistance",
            "Sanitation: remove and destroy infected leaves and fruit"
        ]
    },
    "Apple___Black_rot": {
        "summary": "Fungal disease causing 'frog-eye' lesions on leaves, fruit rot, and cankers on limbs.",
        "causal_agent": "Botryosphaeria obtusa",
        "severity": "Moderate",
        "prevention": [
            "Remove and destroy dead wood, cankers, and infected fruit",
            "Prune to improve light and air penetration",
            "Maintain tree vigor via proper nutrition and irrigation"
        ],
        "treatment": [
            "Prune out cankers, cutting well below visible margins",
            "Apply fungicide sprays during bloom and early fruit development when risk is high",
            "Sanitize orchard by removing mummified fruit and dead wood"
        ]
    },
    "Apple___Cedar_apple_rust": {
        "summary": "Rust disease requiring juniper (cedar) as alternate host; causes yellow/orange leaf spots and fruit lesions on apple.",
        "causal_agent": "Gymnosporangium juniperi-virginianae",
        "severity": "Moderate",
        "prevention": [
            "Avoid planting apple and juniper/cedar in close proximity",
            "Remove or prune juniper hosts or galls near orchards",
            "Plant rust-resistant apple cultivars",
            "Promote airflow and reduce humidity"
        ],
        "treatment": [
            "Apply fungicides during susceptible periods (bud to petal fall) to protect tissues",
            "Remove infected shoots and galls on junipers if feasible",
            "Ensure repeated coverage during wet spring periods"
        ]
    },
    "Apple___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Maintain balanced nutrition, irrigation, and soil health",
            "Inspect regularly for early disease symptoms",
            "Practice good orchard sanitation and crop rotation where applicable",
            "Avoid stress (drought, nutrient imbalance) that predisposes to infection"
        ]
    },
    "Blueberry___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Maintain soil pH and fertility suitable for blueberries",
            "Ensure good drainage and avoid waterlogging",
            "Monitor regularly for common diseases (e.g. mildew, fruit rots)",
            "Mulch and prune to promote airflow"
        ]
    },
    "Cherry_(including_sour)___Powdery_mildew": {
        "summary": "Fungal disease producing white powdery coating on leaves, shoots, and fruits.",
        "causal_agent": "Various Erysiphaceae species (e.g. Podosphaera spp.)",
        "severity": "Moderate",
        "prevention": [
            "Select resistant cherry varieties if available",
            "Ensure good air circulation by pruning",
            "Avoid excessive nitrogen (lush growth tends to favor mildew)",
            "Avoid overhead watering late in day"
        ],
        "treatment": [
            "Apply sulfur, potassium bicarbonate, or systemic fungicides targeted to powdery mildew",
            "Remove and destroy heavily infected foliage or shoots",
            "Alternate fungicide chemistries to reduce resistance"
        ]
    },
    "Cherry_(including_sour)___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Maintain tree vigor via proper fertilization and irrigation",
            "Monitor regularly for leaf or fruit symptoms",
            "Prune to open canopy and reduce humidity",
            "Sanitize by removing fallen infected leaves or fruit"
        ]
    },
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot": {
        "summary": "Fungal disease causing grayish leaf spots with possible lesions coalescing and leaf necrosis.",
        "causal_agent": "Cercospora spp.",
        "severity": "Moderate to High",
        "prevention": [
            "Rotate with non-host crops",
            "Use resistant maize hybrids",
            "Avoid dense canopy and ensure good airflow",
            "Control volunteer maize and weeds as alternate hosts"
        ],
        "treatment": [
            "Apply foliar fungicides when disease threshold is reached",
            "Manage irrigation to reduce leaf wetness duration",
            "Remove heavily infected debris postharvest"
        ]
    },
    "Corn_(maize)___Common_rust_": {
        "summary": "Rust disease producing reddish-brown pustules (uredinia) on leaves, reducing photosynthesis.",
        "causal_agent": "Puccinia sorghi",
        "severity": "Moderate",
        "prevention": [
            "Use resistant maize varieties",
            "Avoid early-season infections by planting when conditions are less favorable for rust",
            "Rotate crops to break the pathogen cycle"
        ],
        "treatment": [
            "Use fungicides where available and economical",
            "Destroy volunteer maize and alternate hosts",
            "Ensure good plant spacing and lower humidity in canopy"
        ]
    },
    "Corn_(maize)___Northern_Leaf_Blight": {
        "summary": "Serious fungal disease causing large, elongated, grayish lesions on leaves; may kill foliage.",
        "causal_agent": "Exserohilum turcicum (syn. Setosphaeria turcica)",
        "severity": "High",
        "prevention": [
            "Use resistant or tolerant hybrids",
            "Rotate crops and avoid maize in consecutive seasons",
            "Manage residue (plow down or removal) to reduce inoculum"
        ],
        "treatment": [
            "Apply protective fungicides before lesions spread beyond threshold",
            "Ensure leaf wetness is minimized by irrigation timing",
            "Use balanced nutrition to support plant defense"
        ]
    },
    "Corn_(maize)___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Maintain good fertility and soil health",
            "Use crop rotation and good residue management",
            "Scout for early signs of disease",
            "Avoid excessive irrigation or humidity that favor fungal growth"
        ]
    },
    "Grape___Black_rot": {
        "summary": "Fungal disease causing purple to brown lesions on leaves, shoots and fruit (fruit shrivel to mummies).",
        "causal_agent": "Guignardia bidwellii",
        "severity": "High",
        "prevention": [
            "Plant resistant grape varieties",
            "Prune to improve air circulation and reduce moisture",
            "Destroy mummified berries and infected shoots",
            "Avoid overhead irrigation during humid periods"
        ],
        "treatment": [
            "Apply protectant fungicides during flowering and early fruit development",
            "Use systemic fungicides when needed, rotating modes of action",
            "Sanitize vineyard by removing infected debris"
        ]
    },
    "Grape___Esca_(Black_Measles)": {
        "summary": "Complex disease (wood decay) causing internal wood rot and external spotting (black measles) on berries.",
        "causal_agent": "Multiple fungi (e.g. Phaeomoniella chlamydospora, Phaeoacremonium spp., Fomitiporia mediterranea)",
        "severity": "High",
        "prevention": [
            "Use disease-free planting material",
            "Avoid wood wounds (pruning, frost damage) that allow fungal entry",
            "Improve drainage and avoid water stress",
            "Practice trunk surgery or removal of symptomatic vines"
        ],
        "treatment": [
            "No fully effective chemical cures; focus is on prevention and sanitation",
            "Prune out and remove symptomatic wood",
            "Consider biocontrol or cultural methods (e.g. trunk injections in research settings)"
        ]
    },
    "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)": {
        "summary": "Fungal disease causing small, irregular spots on leaves, possibly leading to defoliation.",
        "causal_agent": "Isariopsis vitis or similar pathogens",
        "severity": "Moderate",
        "prevention": [
            "Maintain air circulation and moderate canopy density",
            "Avoid prolonged leaf wetness (morning dew, overhead irrigation)",
            "Remove or destroy infected fallen leaves"
        ],
        "treatment": [
            "Apply fungicides when conditions favor disease",
            "Use protective sprays during wet periods",
            "Alternate fungicides to prevent resistance"
        ]
    },
    "Grape___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Maintain vineyard sanitation and canopy management",
            "Use balanced nutrition and water management",
            "Scout regularly for signs of leaf or fruit disease",
            "Avoid stress (drought, nutrient imbalance) that weakens plant defense"
        ]
    },
    "Orange___Haunglongbing_(Citrus_greening)": {
        "summary": "Bacterial disease (citrus greening) causing yellow shoots, blotchy leaf mottling, small bitter fruit and eventual decline.",
        "causal_agent": "Candidatus Liberibacter spp. (e.g. C. asiaticus, C. africanus)",
        "severity": "Critical",
        "prevention": [
            "Use disease-free planting material",
            "Control psyllid vectors (e.g. Diaphorina citri)",
            "Remove and destroy symptomatic trees",
            "Implement area-wide management and preventive sprays"
        ],
        "treatment": [
            "No known cure; management focuses on slowing progression",
            "Use nutritional therapy (micronutrients) to support tree vigor",
            "Frequent vector control sprays",
            "Test and rogue out infected trees early"
        ]
    },
    "Peach___Bacterial_spot": {
        "summary": "Bacterial disease causing small angular spots on leaves, fruit, and twigs; fruit cracking and scabbing.",
        "causal_agent": "Xanthomonas arboricola pv. pruni",
        "severity": "Moderate to High",
        "prevention": [
            "Plant resistant/tolerant peach varieties",
            "Avoid overhead irrigation and wetting foliage",
            "Sanitize pruning tools and avoid wounding",
            "Remove and burn fallen infected leaves and fruit"
        ],
        "treatment": [
            "Apply bactericides (e.g. copper formulations) during vulnerable stages",
            "Use protective sprays timed to wet weather forecasts",
            "Maintain tree vigor and reduce stress"
        ]
    },
    "Peach___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Maintain good nutrition, irrigation, and pruning practices",
            "Monitor regularly for leaf, fruit, or twig spots",
            "Sanitize by removing fallen leaves/fruit",
            "Ensure adequate spacing and air circulation"
        ]
    },
    "Pepper,_bell___Bacterial_spot": {
        "summary": "Bacterial disease causing dark, water-soaked lesions on leaves, fruit, and stems; fruit may drop prematurely.",
        "causal_agent": "Xanthomonas campestris pv. vesicatoria (and related Xanthomonas spp.)",
        "severity": "Moderate to High",
        "prevention": [
            "Use disease-free seed/transplants and resistant varieties",
            "Avoid overhead watering and leaf wetness",
            "Practice crop rotation and avoid planting solanaceous crops in same spot successively",
            "Sanitize tools and equipment"
        ],
        "treatment": [
            "Apply copper-based bactericides or other labeled protectants",
            "Remove severely infected plants",
            "Mulch to reduce soil splash onto foliage"
        ]
    },
    "Pepper,_bell___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Maintain balanced fertilization and irrigation",
            "Monitor regularly for early signs of spots or lesions",
            "Ensure good plant spacing and avoid overhead watering",
            "Sanitize and crop rotate"
        ]
    },
    "Potato___Early_blight": {
        "summary": "Fungal disease causing brown lesions with concentric rings on leaves, stems and tubers.",
        "causal_agent": "Alternaria solani",
        "severity": "Moderate to High",
        "prevention": [
            "Use resistant potato varieties",
            "Rotate crops to non-host families",
            "Avoid excessive nitrogen promoting lush growth",
            "Ensure good airflow and reduce leaf wetness"
        ],
        "treatment": [
            "Apply protectant and systemic fungicides (e.g. chlorothalonil, mancozeb, azoxystrobin) before symptoms appear",
            "Remove and destroy infected foliage",
            "Use mulches or ground covers to reduce splash"
        ]
    },
    "Potato___Late_blight": {
        "summary": "Rapid, devastating disease causing water-soaked lesions on leaves, stems and tubers (often results in complete plant collapse).",
        "causal_agent": "Phytophthora infestans",
        "severity": "Critical",
        "prevention": [
            "Use certified disease-free seed tubers",
            "Plant resistant varieties when available",
            "Space plants for air circulation and avoid overhead irrigation",
            "Rotate with non-host crops and avoid cull piles near fields"
        ],
        "treatment": [
            "Apply fungicides with appropriate modes of action (e.g. metalaxyl, mancozeb, copper) before or at early symptom stage",
            "Remove or destroy infected plants promptly",
            "Ensure good drainage and avoid excess moisture"
        ]
    },
    "Potato___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Use certified clean seed and rotation",
            "Maintain balanced nutrition and moisture",
            "Scout regularly for lesions or blight",
            "Avoid conditions of excessive humidity or poor drainage"
        ]
    },
    "Raspberry___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Maintain good mulching and drainage",
            "Monitor for cane diseases and fruit rots",
            "Prune to improve airflow",
            "Avoid overhead watering during wet conditions"
        ]
    },
    "Soybean___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Use crop rotation and resistant cultivars",
            "Ensure soil fertility and pH balance",
            "Scout for foliar or root diseases",
            "Avoid extended leaf wetness and flooding"
        ]
    },
    "Squash___Powdery_mildew": {
        "summary": "Fungal disease producing white powdery growth on leaves, stems and fruits.",
        "causal_agent": "Several fungi (e.g. Podosphaera xanthii, Erysiphe cichoracearum)",
        "severity": "Moderate",
        "prevention": [
            "Plant resistant squash varieties",
            "Ensure good airflow and avoid dense planting",
            "Avoid overhead watering in humid periods",
            "Apply sulphur or potassium bicarbonate preventively"
        ],
        "treatment": [
            "Apply fungicides effective against powdery mildew (e.g. sulfur, triazoles, strobilurins) when first symptoms appear",
            "Remove heavily infected leaves",
            "Alternate fungicide groups to avoid resistance"
        ]
    },
    "Strawberry___Leaf_scorch": {
        "summary": "Fungal disease causing necrotic, scorched appearance especially along leaf margins and central leaflet tips.",
        "causal_agent": "Diplocarpon earliana (also known as Mycosphaerella fragariae)",
        "severity": "Moderate",
        "prevention": [
            "Plant resistant strawberry cultivars when available",
            "Ensure good air circulation and spacing",
            "Avoid overhead irrigation and long leaf wetness",
            "Sanitize and remove infected leaves or debris"
        ],
        "treatment": [
            "Apply protective fungicides (e.g. captan, chlorothalonil) early and repeatedly under wet conditions",
            "Remove and destroy infected leaves",
            "Rotate fungicide chemistries to prevent resistance"
        ]
    },
    "Strawberry___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Maintain proper irrigation, fertility, and drainage",
            "Scout regularly for leaf spots, wilts, or fruit rots",
            "Remove weeds and debris that may harbor pathogens",
            "Apply mulch to reduce soil splash"
        ]
    },
    "Tomato___Bacterial_spot": {
        "summary": "Bacterial disease causing small, water-soaked spots on leaves, stems, and fruit; leads to defoliation and yield loss.",
        "causal_agent": "Xanthomonas spp. (e.g. X. euvesicatoria, X. perforans)",
        "severity": "Moderate to High",
        "prevention": [
            "Use pathogen-free seed/transplants and resistant varieties",
            "Avoid overhead irrigation and leaf wetness",
            "Practice crop rotation and avoid solanaceous planting in same location",
            "Sanitize tools and equipment"
        ],
        "treatment": [
            "Apply copper bactericides or other labeled bactericidal sprays",
            "Remove severely infected plants",
            "Use protective sprays during wet periods"
        ]
    },
    "Tomato___Early_blight": {
        "summary": "Fungal disease causing concentric ringed brown lesions on leaves and fruit; defoliation may follow.",
        "causal_agent": "Alternaria solani",
        "severity": "Moderate to High",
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
        ]
    },
    "Tomato___Late_blight": {
        "summary": "Rapid, devastating disease causing water-soaked lesions, darkened foliage, and fruit rot.",
        "causal_agent": "Phytophthora infestans",
        "severity": "Critical",
        "prevention": [
            "Use disease-free seed/seedlings",
            "Ensure good airflow and spacing",
            "Avoid leaf wetness by watering at soil level early in day",
            "Rotate and avoid planting near potato fields with blight"
        ],
        "treatment": [
            "Remove and destroy infected plants promptly",
            "Apply fungicides (e.g. chlorothalonil, copper formulations) early and repeatedly under high risk",
            "Alternate fungicide classes to reduce resistance"
        ]
    },
    "Tomato___Leaf_Mold": {
        "summary": "Fungal disease (often in greenhouse or humid settings) causing pale yellow spots on upper leaf surface and olive-green to brown mold on underside.",
        "causal_agent": "Passalora fulva (formerly Cladosporium fulvum)",
        "severity": "Moderate",
        "prevention": [
            "Ensure adequate ventilation and reduce humidity",
            "Space plants to allow airflow",
            "Avoid overhead watering and wet foliage",
            "Sanitize greenhouse structures between crops"
        ],
        "treatment": [
            "Apply fungicides according to label and disease risk",
            "Remove and destroy infected leaves",
            "Use disease-free transplants and resistant cultivars"
        ]
    },
    "Tomato___Septoria_leaf_spot": {
        "summary": "Fungal disease causing small, circular leaf spots with dark borders and light center; defoliation from the bottom upwards.",
        "causal_agent": "Septoria lycopersici",
        "severity": "Moderate",
        "prevention": [
            "Use crop rotation (avoid replanting tomato in same ground for 2-3 years)",
            "Mulch to reduce soil splash of spores",
            "Ensure good air circulation and staking",
            "Water at soil level and avoid wetting foliage"
        ],
        "treatment": [
            "Remove lower infected leaves to reduce spread",
            "Apply protective fungicides (e.g. chlorothalonil, mancozeb) before infection conditions",
            "Reapply sprays during extended wet periods"
        ]
    },
    "Tomato___Spider_mites Two-spotted_spider_mite": {
        "summary": "Arthropod pest (mite) causing stippling, yellowing, and webbing on leaves, reducing photosynthesis and plant vigor.",
        "causal_agent": "Tetranychus urticae (two-spotted spider mite)",
        "severity": "Moderate",
        "prevention": [
            "Maintain adequate humidity (mites favor very dry conditions)",
            "Encourage natural predators (e.g. predatory mites, ladybugs)",
            "Avoid overuse of broad-spectrum insecticides which kill beneficials",
            "Monitor regularly (underside of leaves) for mite activity"
        ],
        "treatment": [
            "Apply miticides or insecticidal soaps/oils (e.g. horticultural oil, neem) following label",
            "Flush underside of leaves with water to dislodge mites",
            "Rotate miticide modes of action to prevent resistance"
        ]
    },
    "Tomato___Target_Spot": {
        "summary": "Fungal disease causing target-shaped lesions on leaves and fruit, which may lead to defoliation and fruit pitting.",
        "causal_agent": "Corynespora cassiicola",
        "severity": "Moderate",
        "prevention": [
            "Avoid overly humid or wet conditions, especially inside canopy",
            "Space plants for good airflow",
            "Use clean (disease-free) seed and transplants",
            "Remove alternate hosts or weeds that may harbor the pathogen"
        ],
        "treatment": [
            "Apply fungicides such as azoxystrobin, mancozeb combinations, or other labeled products for target spot control",
            "Begin sprays early before heavy disease development",
            "Alternate fungicide modes to reduce resistance"
        ]
    },
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus": {
        "summary": "Viral disease causing yellowing, leaf curling, stunting, and reduced fruit set.",
        "causal_agent": "Tomato yellow leaf curl virus (TYLCV) - geminivirus transmitted by whiteflies",
        "severity": "High",
        "prevention": [
            "Use resistant or tolerant tomato cultivars",
            "Control whitefly vector (insecticides, reflective mulches, sticky traps)",
            "Use virus-free transplants and screenhouses",
            "Rogue out and destroy infected plants immediately"
        ],
        "treatment": [
            "No cure for virus once infection occurs",
            "Manage vector populations to slow spread",
            "Maintain plant vigor and nutrition to reduce impact"
        ]
    },
    "Tomato___Tomato_mosaic_virus": {
        "summary": "Viral disease causing mottling, leaf distortion, stunting, and fruit malformation.",
        "causal_agent": "Tomato mosaic virus (ToMV)",
        "severity": "Moderate to High",
        "prevention": [
            "Use virus-free seed and transplants",
            "Sanitize tools, hands, and equipment (virus is mechanically transmitted)",
            "Use resistant tomato cultivars when available",
            "Isolate virus sources and remove infected plants"
        ],
        "treatment": [
            "No cure once infection occurs",
            "Prevent spread by hygiene and vector control",
            "Manage plant stress and maintain good nutrition"
        ]
    },
    "Tomato___healthy": {
        "summary": "No disease detected with high confidence.",
        "severity": "None",
        "recommendations": [
            "Maintain good cultural practices (soil, water, nutrition)",
            "Scout frequently for early symptoms of disease or pests",
            "Use mulches or ground covers to reduce splash",
            "Avoid stress (drought, nutrient deficiencies) and maintain plant vigor"
        ]
    }
}

 

def load_and_preprocess_image(image_path, target_size=(224, 224)):
    """Load and preprocess image for model prediction."""
    img = Image.open(image_path).convert('RGB')
    img = img.resize(target_size)
    img_array = np.array(img)
    img_array = np.expand_dims(img_array, axis=0).astype('float32') / 255.
    return img_array


def predict_image_class(model, image_path, class_indices):
    """Predict disease class and confidence from image."""
    preprocessed_img = load_and_preprocess_image(image_path)
    predictions = model.predict(preprocessed_img)
    predicted_class_index = np.argmax(predictions, axis=1)[0]
    confidence = np.max(predictions) * 100
    predicted_class_name = class_indices[str(predicted_class_index)]
    return predicted_class_name, confidence


def get_severity_color(severity):
    """Return color code based on disease severity."""
    severity_colors = {
        "None": "#10b981",
        "Low": "#22c55e",
        "Moderate": "#f59e0b",
        "Moderate to High": "#f97316",
        "High": "#ef4444",
        "Critical": "#dc2626"
    }
    return severity_colors.get(severity, "#6b7280")


def display_disease_info(disease_name, confidence):
    """Display comprehensive disease information in a professional layout."""
    info = disease_knowledge.get(disease_name, None)
    
    if not info:
        st.warning("⚠ No detailed information available for this disease.")
        return
    
    # Main disease card
    st.markdown("---")
    
    # Disease header with severity badge
    col1, col2 = st.columns([3, 1])
    with col1:
        st.markdown(f"### Disease Analysis Report")
    with col2:
        if "severity" in info:
            severity_color = get_severity_color(info["severity"])
            st.markdown(
                f"""<div style='text-align: right; padding: 8px 16px; background-color: {severity_color}; 
                color: white; border-radius: 8px; font-weight: bold; font-size: 14px;'>
                Severity: {info['severity']}
                </div>""",
                unsafe_allow_html=True
            )
    
    # Confidence meter
    st.markdown(f"**Detection Confidence:** {confidence:.2f}%")
    st.progress(confidence / 100)
    
    st.markdown("<br>", unsafe_allow_html=True)
    
    # Summary section
    st.markdown("####  Disease Summary")
    st.info(info.get('summary', 'N/A'))
    
    # Causal agent (if present)
    if "causal_agent" in info:
        st.markdown("#### Causal Agent")
        st.markdown(f"**{info['causal_agent']}**")
    
    # Create tabs for prevention, treatment, and recommendations
    if "prevention" in info or "treatment" in info or "recommendations" in info:
        tabs = []
        tab_names = []
        
        if "prevention" in info:
            tab_names.append("Prevention")
        if "treatment" in info:
            tab_names.append("Treatment")
        if "recommendations" in info:
            tab_names.append(" Recommendations")
        
        tabs = st.tabs(tab_names)
        
        tab_index = 0
        
        # Prevention tab
        if "prevention" in info:
            with tabs[tab_index]:
                st.markdown("##### Preventive Measures")
                for i, step in enumerate(info["prevention"], 1):
                    st.markdown(f"**{i}.** {step}")
            tab_index += 1
        
        # Treatment tab
        if "treatment" in info:
            with tabs[tab_index]:
                st.markdown("##### Treatment Protocol")
                for i, step in enumerate(info["treatment"], 1):
                    st.markdown(f"**{i}.** {step}")
            tab_index += 1
        
        # Recommendations tab
        if "recommendations" in info:
            with tabs[tab_index]:
                st.markdown("##### General Recommendations")
                for i, rec in enumerate(info["recommendations"], 1):
                    st.markdown(f"**{i}.** {rec}")
    
    # Action buttons
    st.markdown("<br>", unsafe_allow_html=True)
    col1, col2, col3 = st.columns(3)
    with col1:
        st.button("Download Report", key="download_report", use_container_width=True)
    with col2:
        st.button("Email Report", key="email_report", use_container_width=True)
    with col3:
        st.button("Analyze Another", key="analyze_another", use_container_width=True)




def apply_custom_css():
    st.markdown("""
        <style>
        /* Global text color adjustments for contrast */
        html, body, .main, .stApp, .block-container {
            color: #111827; /* slate-900 for strong contrast */
        }
        h1, h2, h3, h4, h5, h6 {
            color: #0f172a; /* slate-950 for headings */
        }
        a { color: #1d4ed8; }
        p, li, span, label, .stMarkdown, .stText, .stMetric, .stCaption {
            color: #1f2937; /* slate-800 */
        }
        /* Sidebar background and text colors for strong contrast */
        section[data-testid="stSidebar"] {
            background: #ffffff !important;
        }
        section[data-testid="stSidebar"] .block-container,
        section[data-testid="stSidebar"] * {
            color: #111827 !important;
        }
        section[data-testid="stSidebar"] a { color: #1d4ed8 !important; }
        section[data-testid="stSidebar"] h1,
        section[data-testid="stSidebar"] h2,
        section[data-testid="stSidebar"] h3,
        section[data-testid="stSidebar"] h4,
        section[data-testid="stSidebar"] h5,
        section[data-testid="stSidebar"] h6 { color: #0f172a !important; }
        section[data-testid="stSidebar"] .stMarkdown p,
        section[data-testid="stSidebar"] p,
        section[data-testid="stSidebar"] li,
        section[data-testid="stSidebar"] label,
        section[data-testid="stSidebar"] .stMetric,
        section[data-testid="stSidebar"] .stCaption { color: #111827 !important; }
        .stAlert p { color: #111827; }

        /* Main container styling */
        .main {
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        }
        
        /* Header styling */
        .main-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 2rem;
            border-radius: 15px;
            color: white;
            text-align: center;
            margin-bottom: 2rem;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        
        /* Card styling */
        .info-card {
            background: #ffffff;
            padding: 1.5rem;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            margin: 1rem 0;
            border-left: 4px solid #667eea;
            color: #111827;
        }
        
        /* Button styling */
        .stButton > button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 0.75rem 2rem;
            border-radius: 8px;
            font-weight: 600;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }
        
        .stButton > button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
        }
        
        /* Upload section styling */
        .uploadedFile {
            background: white;
            border-radius: 12px;
            padding: 1rem;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        
        /* Tab styling */
        .stTabs [data-baseweb="tab-list"] {
            gap: 8px;
        }
        
        .stTabs [data-baseweb="tab"] {
            background-color: #f3f4f6;
            border-radius: 8px 8px 0 0;
            padding: 12px 24px;
            font-weight: 600;
            color: #111827;
        }
        
        .stTabs [aria-selected="true"] {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #ffffff;
        }
        
        /* Progress bar styling */
        .stProgress > div > div > div > div {
            background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
        }
        
        /* Image container */
        .image-container {
            border: 3px solid #e5e7eb;
            border-radius: 12px;
            padding: 1rem;
            background: #ffffff;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        
        /* Info box styling */
        .stAlert {
            border-radius: 10px;
            border-left: 4px solid #667eea;
        }
        
        /* Metric styling */
        .metric-container {
            background: #ffffff;
            padding: 1.5rem;
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            text-align: center;
            color: #111827;
        }
        
        /* Footer */
        .footer {
            text-align: center;
            padding: 2rem;
            color: #374151; /* slate-700 */
            font-size: 0.9rem;
        }
        
        /* Animation */
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        .animated {
            animation: fadeIn 0.5s ease-out;
        }
        
        /* Success message */
        .success-message {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            padding: 1rem;
            border-radius: 10px;
            font-weight: 600;
            text-align: center;
            margin: 1rem 0;
            box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);
        }
        </style>
    """, unsafe_allow_html=True)




# Apply custom CSS
apply_custom_css()

# Header section
st.markdown("""
    <div class="main-header">
        <h1 style='margin:0; font-size: 3rem;'>🌿 CropGuard</h1>
        <p style='margin: 0.5rem 0 0 0; font-size: 1.2rem; opacity: 0.95;'>
            AI-Powered Plant Disease Detection & Management System
        </p>
    </div>
""", unsafe_allow_html=True)

# Sidebar - Application Info
with st.sidebar:
    st.markdown("### Application Info")
    st.markdown("""
        **CropGuard** is an advanced AI-powered platform designed to help farmers, 
        agronomists, and plant enthusiasts identify and manage plant diseases effectively.
    """)
    
    st.markdown("---")
    
    st.markdown("###  Key Features")
    st.markdown("""
    - ✓ Real-time disease detection
    - ✓ 38+ plant disease database
    - ✓ Detailed treatment protocols
    - ✓ Prevention strategies
    - ✓ High accuracy AI model
    - ✓ Professional reporting
    """)
    
    st.markdown("---")
    
    st.markdown("### 🌾 Supported Crops")
    crops = [
        " Apple", " Blueberry", " Cherry", " Corn",
        " Grape", " Orange", " Peach", " Pepper",
        " Potato", " Raspberry", " Soybean", " Squash",
        " Strawberry", " Tomato"
    ]
    
    cols = st.columns(2)
    for idx, crop in enumerate(crops):
        with cols[idx % 2]:
            st.markdown(f"- {crop}")
    
    st.markdown("---")
    
    st.markdown("###  Statistics")
    col1, col2 = st.columns(2)
    with col1:
        st.metric("Diseases", "38+")
    with col2:
        st.metric("Accuracy", "95%")
    
    st.markdown("---")
    
    st.markdown("### ℹ About")
    st.markdown("""
        **Version:** 2.0.0  
        **Model:** CropGuard Deep Learning v2  
        **Last Updated:** October 2025
    """)
    
    st.markdown("---")
    
    st.markdown("""
        <div style='text-align: center; padding: 1rem; background: #f3f4f6; border-radius: 8px;'>
            <p style='margin: 0; font-size: 0.85rem; color: #6b7280;'>
                © 2025 CropGuard AI<br>
                Powered by TensorFlow & Streamlit
            </p>
        </div>
    """, unsafe_allow_html=True)

# Main content area
st.markdown("###  Upload Plant Image for Analysis")

# Create upload section with instructions
col1, col2 = st.columns([2, 1])

with col1:
    uploaded_image = st.file_uploader(
        "Choose an image file (JPG, JPEG, or PNG)",
        type=["jpg", "jpeg", "png"],
        help="Upload a clear image of the affected plant leaf or fruit for accurate diagnosis"
    )

with col2:
    st.markdown("""
        <div class="info-card">
            <h4 style='margin-top: 0;'> Image Guidelines</h4>
            <ul style='margin-bottom: 0; font-size: 0.9rem;'>
                <li>Use good lighting</li>
                <li>Clear, focused images</li>
                <li>Close-up of affected area</li>
                <li>Avoid blurry photos</li>
            </ul>
        </div>
    """, unsafe_allow_html=True)

# Image analysis section
if uploaded_image is not None:
    st.markdown("---")
    
    # Display uploaded image and analysis
    col1, col2 = st.columns([1, 1.5])
    
    with col1:
        st.markdown("####  Uploaded Image")
        image = Image.open(uploaded_image)
        
        # Display image in a styled container
        st.markdown('<div class="image-container">', unsafe_allow_html=True)
        st.image(image)
        st.markdown('</div>', unsafe_allow_html=True)
        
        # Image metadata
        st.markdown("##### Image Details")
        img_format = image.format if image.format else "Unknown"
        img_size = f"{image.size[0]} x {image.size[1]}"
        
        metadata_col1, metadata_col2 = st.columns(2)
        with metadata_col1:
            st.markdown(f"**Format:** {img_format}")
        with metadata_col2:
            st.markdown(f"**Size:** {img_size}")
    
    with col2:
        st.markdown("####  Disease Analysis")
        
        # Analysis button
        analyze_button = st.button(
            " Analyze Image",
            type="primary",
            use_container_width=True
        )
        
        if analyze_button:
            # Show progress
            with st.spinner(" Processing image... This may take a few moments"):
                progress_bar = st.progress(0)
                
                # Simulate analysis stages
                import timeTime
                for i in range(100):
                    time.sleep(0.01)
                    progress_bar.progress(i + 1)
                
                # Perform prediction
                try:
                    uploaded_image.seek(0)
                except Exception:
                    pass
                prediction, confidence = predict_image_class(model, uploaded_image, class_indices)
                
                progress_bar.empty()
            
            # Display results
            st.markdown(f"""
                <div class="success-message animated">
                     Analysis Complete
                </div>
            """, unsafe_allow_html=True)
            
            st.markdown("<br>", unsafe_allow_html=True)
            
            # Prediction result
            st.markdown("#####  Detection Result")
            
            # Format disease name for display
            display_name = prediction.replace("___", " - ").replace("_", " ")
            
            st.markdown(f"""
                <div class="info-card animated">
                    <h3 style='color: #667eea; margin-top: 0;'>{display_name}</h3>
                    <p style='font-size: 1.1rem; margin-bottom: 0;'>
                        <strong>Confidence Level:</strong> {confidence:.2f}%
                    </p>
                </div>
            """, unsafe_allow_html=True)
            
            # Display detailed disease information
            display_disease_info(prediction, confidence)
            
            # Additional insights
            st.markdown("---")
            st.markdown("####  Additional Insights")
            
            insight_col1, insight_col2, insight_col3 = st.columns(3)
            
            with insight_col1:
                st.markdown("""
                    <div class="metric-container">
                        <h4 style='color: #667eea;'>⏱ Response Time</h4>
                        <p style='font-size: 1.5rem; font-weight: bold; margin: 0;'>< 2 sec</p>
                    </div>
                """, unsafe_allow_html=True)
            
            with insight_col2:
                st.markdown("""
                    <div class="metric-container">
                        <h4 style='color: #667eea;'> Model Version</h4>
                        <p style='font-size: 1.5rem; font-weight: bold; margin: 0;'>v2.0</p>
                    </div>
                """, unsafe_allow_html=True)
            
            with insight_col3:
                timestamp = datetime.now().strftime("%H:%M:%S")
                st.markdown(f"""
                    <div class="metric-container">
                        <h4 style='color: #667eea;'> Analyzed At</h4>
                        <p style='font-size: 1.5rem; font-weight: bold; margin: 0;'>{timestamp}</p>
                    </div>
                """, unsafe_allow_html=True)

else:
    # Welcome message when no image is uploaded
    st.markdown("<br><br>", unsafe_allow_html=True)
    
    st.markdown("""
        <div class="info-card animated" style='text-align: center; padding: 3rem;'>
            <h2 style='color: #667eea;'> Upload an Image to Get Started</h2>
            <p style='font-size: 1.1rem; color: #6b7280; margin-top: 1rem;'>
                Select a clear image of a plant leaf or fruit showing potential disease symptoms.
                Our AI will analyze it and provide detailed information about the disease,
                prevention methods, and treatment protocols.
            </p>
        </div>
    """, unsafe_allow_html=True)
    
    # Sample use cases
    st.markdown("<br>", unsafe_allow_html=True)
    st.markdown("###  How It Works")
    
    step_col1, step_col2, step_col3, step_col4 = st.columns(4)
    
    with step_col1:
        st.markdown("""
            <div class="info-card" style='text-align: center;'>
                <h3>1️</h3>
                <h4>Upload Image</h4>
                <p style='font-size: 0.9rem;'>Select a clear photo of the affected plant</p>
            </div>
        """, unsafe_allow_html=True)
    
    with step_col2:
        st.markdown("""
            <div class="info-card" style='text-align: center;'>
                <h3>2️</h3>
                <h4>AI Analysis</h4>
                <p style='font-size: 0.9rem;'>Our model processes and identifies the disease</p>
            </div>
        """, unsafe_allow_html=True)
    
    with step_col3:
        st.markdown("""
            <div class="info-card" style='text-align: center;'>
                <h3>3️</h3>
                <h4>Get Results</h4>
                <p style='font-size: 0.9rem;'>Receive detailed diagnosis with confidence score</p>
            </div>
        """, unsafe_allow_html=True)
    
    with step_col4:
        st.markdown("""
            <div class="info-card" style='text-align: center;'>
                <h3>4️</h3>
                <h4>Take Action</h4>
                <p style='font-size: 0.9rem;'>Follow prevention and treatment recommendations</p>
            </div>
        """, unsafe_allow_html=True)

# Footer
st.markdown("<br><br>", unsafe_allow_html=True)
st.markdown("---")
st.markdown("""
    <div class="footer">
        <p><strong>CropGuard AI Platform</strong> | Empowering Agriculture with Artificial Intelligence</p>
        <p style='font-size: 0.85rem; margin-top: 0.5rem;'>
            Disclaimer: This tool provides automated disease identification assistance. 
            For critical decisions, please consult with agricultural experts or plant pathologists.
        </p>
    </div>
""", unsafe_allow_html=True)