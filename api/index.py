"""
Vercel serverless function entry point
"""
from server import app

# Export the FastAPI app for Vercel
# Vercel automatically wraps this as a serverless function
app = app

