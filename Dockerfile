# Base image for development
FROM node:23 AS dev

# Set working directory
WORKDIR /usr/src/app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Expose Vite development server port
EXPOSE 8082

# Command to start Vite in development mode
CMD ["npm", "run", "dev"]
