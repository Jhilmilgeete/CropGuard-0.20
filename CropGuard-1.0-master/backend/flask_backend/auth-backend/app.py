import os
import random
import re
import sys
import time

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_mail import Mail, Message
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

print(sys.executable)
version = "2.1.0"
app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})
app.config["SECRET_KEY"] = "your_secret_key"

# Load environment variables from .env file (force absolute path)
dotenv_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path)
print("DEBUG: MAIL_USERNAME =", os.environ.get("MAIL_USERNAME"))
print("DEBUG: MAIL_PASSWORD =", os.environ.get("MAIL_PASSWORD"))

# Database configuration
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get(
    "DATABASE_URL", "sqlite:///cropguard_users.db"
)  # Use environment variable or default to persistent SQLite
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False  # Disable modification tracking
db = SQLAlchemy(app)


# User Model
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128))

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


# Create database tables
with app.app_context():
    db.create_all()

# Email configuration - Load from environment variables or use defaults
app.config.update(
    MAIL_SERVER=os.environ.get("MAIL_SERVER", "smtp.gmail.com"),
    MAIL_PORT=int(os.environ.get("MAIL_PORT", 587)),
    MAIL_USE_TLS=True,
    MAIL_USE_SSL=False,
    MAIL_USERNAME=os.environ.get("MAIL_USERNAME"),
    MAIL_PASSWORD=os.environ.get("MAIL_PASSWORD"),
    MAIL_DEFAULT_SENDER=os.environ.get(
        "MAIL_DEFAULT_SENDER", os.environ.get("MAIL_USERNAME")
    ),
)

# Initialize mail after setting all configs
mail = Mail(app)

otp_store = {}  # Store OTPs with timestamps


def generate_otp():
    return str(random.randint(100000, 999999))


@app.route("/send_otp", methods=["POST"])
def send_otp():
    try:
        data = request.get_json() or {}
        username = data.get("username")
        email = data.get("email")
        print(f"DEBUG: Received request with username={username}, email={email}")

        if not username or not email:
            return jsonify({"error": "username and email required"}), 400

        # Validate email format
        if not re.match(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$", email):
            return jsonify({"error": "Invalid email format"}), 400

        otp = generate_otp()
        print(f"DEBUG: Generated OTP: {otp}")
        otp_store[username] = {"otp": otp, "timestamp": time.time()}

        # Check if email configuration is available
        if not app.config.get("MAIL_USERNAME") or not app.config.get("MAIL_PASSWORD"):
            print("ERROR: Email not configured properly. Cannot send OTP.")
            return jsonify(
                {"error": "Email service not configured. Please contact administrator."}
            ), 500

        # Print mail settings for debugging
        print("DEBUG: Mail settings:")
        print(f"Server: {app.config['MAIL_SERVER']}")
        print(f"Port: {app.config['MAIL_PORT']}")
        print(f"Username: {app.config['MAIL_USERNAME']}")
        print(f"TLS: {app.config['MAIL_USE_TLS']}")

        try:
            msg = Message(
                subject="Your CropGuardAI OTP",
                recipients=[email],
                body=f"Hello {username},\n\nYour OTP is: {otp}\n\nThis OTP expires in 5 minutes.\n\n— CropGuardAI",
            )
            print("DEBUG: Message created, attempting to send...")

            mail.send(msg)
            print(f"DEBUG: Email sent successfully to {email}")
            return jsonify({"message": "OTP sent successfully"}), 200
        except Exception as mail_error:
            print(f"ERROR sending email: {str(mail_error)}")
            # Remove OTP from store if email fails
            if username in otp_store:
                del otp_store[username]
            return jsonify(
                {
                    "error": "Failed to send OTP email. Please try again or check your email address."
                }
            ), 500

    except Exception as e:
        print(f"ERROR in send_otp: {str(e)}")
        print(f"Exception type: {type(e)}")
        import traceback

        print("Traceback:")
        print(traceback.format_exc())
        return jsonify({"error": f"Failed to process OTP request: {str(e)}"}), 500


def validate_password(password):
    if len(password) < 8:
        return "Password must be at least 8 characters long"
    if not re.search(r"[a-z]", password):
        return "Password must contain lowercase letters"
    if not re.search(r"[A-Z]", password):
        return "Password must contain uppercase letters"
    if not re.search(r"[0-9]", password):
        return "Password must contain numbers"
    return None


@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    otp = data.get("otp")

    if not username or not email or not password or not otp:
        return jsonify({"error": "All fields are required"}), 400

    existing_user = User.query.filter_by(username=username).first()
    if existing_user:
        return jsonify({"error": "Username already exists"}), 400

    # Password validation on the backend
    password_error = validate_password(password)
    if password_error:
        return jsonify({"error": password_error}), 400

    if username not in otp_store:
        return jsonify({"error": "Please request OTP first"}), 400

    if otp_store[username]["otp"] != otp:
        return jsonify({"error": "Invalid OTP"}), 400

    if time.time() - otp_store[username]["timestamp"] > 300:
        return jsonify({"error": "OTP expired"}), 400

    new_user = User(username=username, email=email)
    new_user.set_password(password)

    db.session.add(new_user)
    db.session.commit()
    del otp_store[username]  # Remove the OTP after successful registration

    return jsonify({"message": "Registration successful"}), 200


@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    if user.check_password(password):
        return jsonify(
            {
                "message": "Login successful",
                "user_id": user.id,
                "username": user.username,
                "email": user.email,
                "token": f"token_{user.id}_{int(time.time())}",
            }
        ), 200
    else:
        return jsonify({"error": "Invalid password"}), 401


if __name__ == "__main__":
    app.run(debug=True, port=5000)
