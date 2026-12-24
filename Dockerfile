FROM node:26-trixie

LABEL maintainer="koalazak <zak.tux@gmail.com>"

# Create app directory
RUN mkdir -p /usr/src/app
WORKDIR /usr/src/app

# Set the node env (we only need production dependencies in the deployed image)
ENV NODE_ENV production

# Install dependencies (we deliberately just copy packages.json so we can use the cache if no package.json changes are made)
COPY package.json package-lock.json /usr/src/app/
RUN npm ci

# Copy the sources
COPY . /usr/src/app

# The server runs unprivileged; this is the one file it writes (map page "Save values")
RUN chown node:node /usr/src/app/config/mapvalues.json

# Set default env
ENV BLID=
ENV PASSWORD=
ENV ROBOT_IP=
ENV FIRMWARE_VERSION=
ENV ENABLE_LOCAL=
ENV ENABLE_CLOUD=
ENV KEEP_ALIVE=
ENV SSL_KEY_FILE=
ENV SSL_CERT_FILE=
ENV PORT=3000
ENV DEBUG=rest980:*

EXPOSE ${PORT}

USER node

# Start the REST interface!
CMD [ "npm", "start" ]