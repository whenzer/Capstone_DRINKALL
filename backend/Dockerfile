# Use slim instead of alpine for better compatibility
FROM node:18-slim

WORKDIR /app

# Copy only dependency files first (for caching)
COPY package*.json ./

# Optional: install build tools (safe even if unused)
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

# Use npm ci (faster and deterministic)
RUN npm ci --omit=dev

# Copy the rest of your app
COPY . .

# Expose your app port
EXPOSE 10000

# Start your app
CMD ["node", "server.js"]
