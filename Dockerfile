FROM node:20-alpine

WORKDIR /app

# Install build tools if required
RUN apk add --no-cache libc6-compat

# Copy package manifests and install all dependencies
COPY package*.json ./
RUN npm install

# Copy application source code
COPY . .

# Build Next.js application
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
RUN npm run build

# Runtime configurations
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

EXPOSE 3000

CMD ["npm", "start"]
