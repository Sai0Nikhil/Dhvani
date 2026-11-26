"""
Dhavni Vercel Serverless Function Entrypoint
--------------------------------------------
Routes incoming serverless HTTP requests to the FastAPI application.
When deployed on Vercel, environment variables such as SARVAM_API_KEY
are automatically detected and utilized by Dhavni.
"""

import sys
import os

# Ensure the root project directory is on the import path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app
