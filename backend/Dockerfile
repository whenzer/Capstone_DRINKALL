# Use slim instead of alpine for better compatibility
FROM node:18-slim

WORKDIR /app

# Copy only dependency files first (for caching)
COPY package*.json ./

# Optional: install build tools (safe even if unused)
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

# Ensure the runtime PORT matches fly.toml internal_port
ENV PORT=10000

# Install dependencies. Prefer `npm ci` when a lockfile exists for reproducible builds,
# otherwise fall back to `npm install --production` so builds don't fail when a lockfile
# isn't committed.
RUN if [ -f package-lock.json ]; then \
			npm ci --omit=dev; \
		else \
			npm install --production --no-audit --no-fund; \
		fi

# Copy the rest of your app
COPY . .

# Expose your app port
EXPOSE 10000

# Start your app
CMD ["node", "server.js"]
