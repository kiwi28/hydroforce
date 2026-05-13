FROM alpine:3.21

ARG PB_VERSION=0.38.0
ARG TARGETARCH=amd64

RUN apk add --no-cache wget ca-certificates unzip

RUN wget -q https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip \
    && unzip pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip \
    && mv pocketbase /usr/local/bin/pocketbase \
    && chmod +x /usr/local/bin/pocketbase \
    && rm pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip

EXPOSE 8090
CMD ["pocketbase", "serve", "--http=0.0.0.0:8090", "--dir=/pb_data"]
