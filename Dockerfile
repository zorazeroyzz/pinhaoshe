FROM nginx:alpine

# Remove default nginx static content
RUN rm -rf /usr/share/nginx/html/*

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Copy the showcase page to the web root
COPY docs/index.html /usr/share/nginx/html/index.html

# Copy the full project files for browsing
COPY . /usr/share/nginx/html/project/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
