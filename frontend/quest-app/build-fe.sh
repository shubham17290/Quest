#!/bin/bash

# Navigate to the frontend directory
cd frontend/quest-app

# Build the Docker image for the frontend
echo "Building the frontend Docker image..."
docker build -t quest-frontend .

# Run the Docker container for the frontend
echo "Running the frontend container..."
docker run -d --name quest-frontend -p 8080:80 quest-frontend

# Show running containers
docker ps
