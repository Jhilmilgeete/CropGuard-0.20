#!/usr/bin/env python3
"""
CropGuardAI Complete Server Startup Script
Starts all required servers for the full application stack
"""

import subprocess
import time
import os
import sys
import threading
import signal
from pathlib import Path


# ANSI color codes for beautiful output
class Colors:
    GREEN = "\033[92m"
    RED = "\033[91m"
    YELLOW = "\033[93m"
    BLUE = "\033[94m"
    MAGENTA = "\033[95m"
    CYAN = "\033[96m"
    WHITE = "\033[97m"
    BOLD = "\033[1m"
    ENDC = "\033[0m"


# Global process list for cleanup
processes = []


def print_colored(message, color=Colors.WHITE):
    """Print colored message"""
    print(f"{color}{message}{Colors.ENDC}")


def print_header(message):
    """Print header with style"""
    print_colored("=" * 60, Colors.CYAN)
    print_colored(f"  {message}", Colors.BOLD + Colors.CYAN)
    print_colored("=" * 60, Colors.CYAN)


def print_step(step, message):
    """Print step with number"""
    print_colored(f"[STEP {step}] {message}", Colors.BLUE + Colors.BOLD)


def print_success(message):
    """Print success message"""
    print_colored(f"✅ {message}", Colors.GREEN)


def print_error(message):
    """Print error message"""
    print_colored(f"❌ {message}", Colors.RED)


def print_warning(message):
    """Print warning message"""
    print_colored(f"⚠️  {message}", Colors.YELLOW)


def print_info(message):
    """Print info message"""
    print_colored(f"ℹ️  {message}", Colors.BLUE)


def check_dependencies():
    """Check if required dependencies are available"""
    print_step(1, "Checking Dependencies")

    # Check Python
    try:
        python_version = (
            subprocess.check_output(
                [sys.executable, "--version"], stderr=subprocess.STDOUT
            )
            .decode()
            .strip()
        )
        print_success(f"Python: {python_version}")
    except Exception as e:
        print_error(f"Python not available: {e}")
        return False

    # Check Node.js
    try:
        node_version = (
            subprocess.check_output(["node", "--version"], stderr=subprocess.STDOUT)
            .decode()
            .strip()
        )
        print_success(f"Node.js: {node_version}")
    except Exception as e:
        print_error(f"Node.js not available: {e}")
        print_info("Please install Node.js from https://nodejs.org/")
        return False

    # Print the PATH environment variable
    print_info(f"PATH: {os.environ['PATH']}")

    # Check npm
    try:
        npm_version = (
            subprocess.check_output(["npm", "--version"], shell=True, stderr=subprocess.STDOUT)
            .decode()
            .strip()
        )
        print_success(f"npm: {npm_version}")
    except Exception as e:
        print_error(f"npm not available: {e}")
        return False

    return True


def install_python_dependencies():
    """Install Python dependencies"""
    print_step(2, "Installing Python Dependencies")

    # Flask backend dependencies
    flask_requirements = "backend/flask_backend/auth-backend/requirements.txt"
    if os.path.exists(flask_requirements):
        try:
            print_info("Installing Flask backend dependencies...")
            subprocess.run(
                [sys.executable, "-m", "pip", "install", "-r", flask_requirements],
                check=True,
                capture_output=True,
            )
            print_success("Flask dependencies installed")
        except subprocess.CalledProcessError as e:
            print_error(f"Failed to install Flask dependencies: {e}")
            return False

    # FastAPI backend dependencies
    fastapi_requirements = "backend/requirements.txt"
    if os.path.exists(fastapi_requirements):
        try:
            print_info("Installing FastAPI backend dependencies...")
            subprocess.run(
                [sys.executable, "-m", "pip", "install", "-r", fastapi_requirements],
                check=True,
                capture_output=True,
            )
            print_success("FastAPI dependencies installed")
        except subprocess.CalledProcessError as e:
            print_error(f"Failed to install FastAPI dependencies: {e}")
            return False

    return True


def install_node_dependencies():
    """Install Node.js dependencies"""
    print_step(3, "Installing Node.js Dependencies")

    frontend_dir = "frontend"
    if os.path.exists(frontend_dir):
        try:
            print_info("Installing frontend dependencies...")
            os.chdir(frontend_dir)
            subprocess.run(["npm", "install"], check=True, capture_output=True)
            os.chdir("..")
            print_success("Frontend dependencies installed")
            return True
        except subprocess.CalledProcessError as e:
            print_error(f"Failed to install frontend dependencies: {e}")
            os.chdir("..")
            return False
    else:
        print_error("Frontend directory not found")
        return False


def start_flask_backend():
    """Start Flask authentication backend"""
    print_info("Starting Flask Authentication Backend on port 5000...")

    flask_dir = "backend/flask_backend/auth-backend"
    if not os.path.exists(flask_dir):
        print_error("Flask backend directory not found")
        return None

    try:
        # Start Flask app
        process = subprocess.Popen(
            [sys.executable, "app.py"],
            cwd=flask_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            universal_newlines=True,
            bufsize=1,
        )

        # Give it a moment to start
        time.sleep(3)

        if process.poll() is None:
            print_success("Flask backend started successfully")
            return process
        else:
            stdout, stderr = process.communicate()
            print_error(f"Flask backend failed to start: {stderr}")
            return None

    except Exception as e:
        print_error(f"Failed to start Flask backend: {e}")
        return None


def start_fastapi_backend():
    """Start FastAPI ML backend"""
    print_info("Starting FastAPI ML Backend on port 8000...")

    backend_dir = "backend"
    if not os.path.exists(backend_dir):
        print_error("Backend directory not found")
        return None

    try:
        # Start FastAPI with uvicorn
        process = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "api:app",
                "--host",
                "0.0.0.0",
                "--port",
                "8000",
                "--reload",
            ],
            cwd=backend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            universal_newlines=True,
            bufsize=1,
        )

        # Give it a moment to start
        time.sleep(5)

        if process.poll() is None:
            print_success("FastAPI backend started successfully")
            return process
        else:
            stdout, stderr = process.communicate()
            print_error(f"FastAPI backend failed to start: {stderr}")
            return None

    except Exception as e:
        print_error(f"Failed to start FastAPI backend: {e}")
        return None


def start_nextjs_frontend():
    """Start Next.js frontend"""
    print_info("Starting Next.js Frontend on port 3000...")

    frontend_dir = "frontend"
    if not os.path.exists(frontend_dir):
        print_error("Frontend directory not found")
        return None

    try:
        # Start Next.js development server
        process = subprocess.Popen(
            ["npm", "run", "dev"],
            cwd=frontend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            universal_newlines=True,
            bufsize=1,
        )

        # Give it more time to start (Next.js takes longer)
        time.sleep(8)

        if process.poll() is None:
            print_success("Next.js frontend started successfully")
            return process
        else:
            stdout, stderr = process.communicate()
            print_error(f"Next.js frontend failed to start: {stderr}")
            return None

    except Exception as e:
        print_error(f"Failed to start Next.js frontend: {e}")
        return None


def cleanup_processes():
    """Clean up all running processes"""
    print_info("Cleaning up processes...")
    for process in processes:
        try:
            process.terminate()
            process.wait(timeout=5)
        except:
            try:
                process.kill()
            except:
                pass
    print_info("Cleanup completed")


def signal_handler(sig, frame):
    """Handle Ctrl+C gracefully"""
    print_colored("\n🛑 Shutting down servers...", Colors.YELLOW + Colors.BOLD)
    cleanup_processes()
    print_colored("👋 CropGuardAI servers stopped", Colors.GREEN + Colors.BOLD)
    sys.exit(0)


def monitor_processes():
    """Monitor all processes and restart if needed"""
    while True:
        time.sleep(10)  # Check every 10 seconds

        for i, process in enumerate(processes):
            if process and process.poll() is not None:
                service_names = ["Flask Backend", "FastAPI Backend", "Next.js Frontend"]
                print_warning(f"{service_names[i]} stopped unexpectedly!")

                # Restart the service
                if i == 0:  # Flask
                    print_info("Restarting Flask backend...")
                    new_process = start_flask_backend()
                    if new_process:
                        processes[0] = new_process
                elif i == 1:  # FastAPI
                    print_info("Restarting FastAPI backend...")
                    new_process = start_fastapi_backend()
                    if new_process:
                        processes[1] = new_process
                elif i == 2:  # Next.js
                    print_info("Restarting Next.js frontend...")
                    new_process = start_nextjs_frontend()
                    if new_process:
                        processes[2] = new_process


def main():
    """Main startup sequence"""
    print_header("🌾 CropGuardAI Server Startup 🤖")
    print_colored("Starting all servers for CropGuardAI application...\n", Colors.WHITE)

    # Set up signal handler for graceful shutdown
    signal.signal(signal.SIGINT, signal_handler)

    # Step 1: Check dependencies
    if not check_dependencies():
        print_error("Dependency check failed. Please install missing dependencies.")
        sys.exit(1)

    print()

    # Step 2: Install Python dependencies
    if not install_python_dependencies():
        print_error("Python dependency installation failed.")
        sys.exit(1)

    print()

    # Step 3: Install Node.js dependencies
    if not install_node_dependencies():
        print_error("Node.js dependency installation failed.")
        sys.exit(1)

    print()
    print_step(4, "Starting All Servers")

    # Start Flask backend
    flask_process = start_flask_backend()
    if flask_process:
        processes.append(flask_process)
    else:
        print_error("Failed to start Flask backend")
        sys.exit(1)

    print()

    # Start FastAPI backend
    fastapi_process = start_fastapi_backend()
    if fastapi_process:
        processes.append(fastapi_process)
    else:
        print_error("Failed to start FastAPI backend")
        cleanup_processes()
        sys.exit(1)

    print()

    # Start Next.js frontend
    nextjs_process = start_nextjs_frontend()
    if nextjs_process:
        processes.append(nextjs_process)
    else:
        print_error("Failed to start Next.js frontend")
        cleanup_processes()
        sys.exit(1)

    print()
    print_header("🎉 ALL SERVERS STARTED SUCCESSFULLY! 🎉")
    print()
    print_colored("📡 Server URLs:", Colors.BOLD + Colors.GREEN)
    print_colored("   Flask Auth Backend:  http://localhost:5000", Colors.GREEN)
    print_colored("   FastAPI ML Backend:  http://localhost:8000", Colors.GREEN)
    print_colored("   Next.js Frontend:    http://localhost:3000", Colors.GREEN)
    print()
    print_colored("🔧 Features Available:", Colors.BOLD + Colors.BLUE)
    print_colored("   ✅ User Registration & Login", Colors.BLUE)
    print_colored("   ✅ OTP Email Verification", Colors.BLUE)
    print_colored("   ✅ AI Crop Disease Detection", Colors.BLUE)
    print_colored("   ✅ Weather Information", Colors.BLUE)
    print_colored("   ✅ Fertilizer Recommendations", Colors.BLUE)
    print_colored("   ✅ Hindi Language Support", Colors.BLUE)
    print()
    print_colored("Press Ctrl+C to stop all servers", Colors.YELLOW + Colors.BOLD)
    print_colored("=" * 60, Colors.CYAN)

    # Start monitoring thread
    monitor_thread = threading.Thread(target=monitor_processes, daemon=True)
    monitor_thread.start()

    # Keep the script running
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        signal_handler(signal.SIGINT, None)


if __name__ == "__main__":
    main()
