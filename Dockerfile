FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
# The Supabase CLI runs on the host; its install hook is unnecessary in the web image.
RUN npm ci --ignore-scripts
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]
