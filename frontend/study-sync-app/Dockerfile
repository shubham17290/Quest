FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VUE_APP_API_URL
ARG VUE_APP_BACKEND_URL
ENV VUE_APP_API_URL=$VUE_APP_API_URL
ENV VUE_APP_BACKEND_URL=$VUE_APP_BACKEND_URL
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
