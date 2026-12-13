FROM node:20-slim

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends curl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Install the Rizzbase engine from the pinned release and verify it
# against the release checksum manifest before trusting it.
ARG RIZZBASE_VERSION=v1.3.0
RUN mkdir -p /tmp/rizzbase-release \
  && cd /tmp/rizzbase-release \
  && curl -fLO "https://github.com/pazti/Rizz-Base/releases/download/${RIZZBASE_VERSION}/rizzbase-linux-amd64" \
  && curl -fLO "https://github.com/pazti/Rizz-Base/releases/download/${RIZZBASE_VERSION}/SHA256SUMS" \
  && awk -v asset="rizzbase-linux-amd64" '$2 == asset { print }' SHA256SUMS | sha256sum -c - \
  && install -m 0755 rizzbase-linux-amd64 /usr/local/bin/rizzbase \
  && rm -rf /tmp/rizzbase-release \
  && rizzbase --version

COPY package.json ./
RUN npm install --omit=dev

COPY server.js db.js desk.js cloud.js game.js icons.js ./
COPY public ./public

ENV NODE_ENV=production
ENV DATA_DIR=/tmp/speck_phish_hunt_data
ENV RIZZBASE_BINARY=/usr/local/bin/rizzbase

EXPOSE 3000
CMD ["node", "server.js"]
