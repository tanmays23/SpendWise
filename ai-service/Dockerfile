
FROM python:3.13-slim

WORKDIR /app

# Install Python dependencies.
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy AI service application.
COPY app ./app

# Render and Docker port.
EXPOSE 8000

# Use Render's PORT, defaulting to 8000 locally.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
