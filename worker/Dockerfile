FROM debian:bookworm-slim
ENV DEBIAN_FRONTEND=noninteractive
RUN dpkg --add-architecture i386 && apt-get update && apt-get install -y --no-install-recommends \
      xvfb x11vnc novnc websockify fluxbox pulseaudio pulseaudio-utils wine wine64 wine32 \
      python3 python3-websockets ca-certificates libgl1-mesa-dri libgl1-mesa-glx libsdl2-2.0-0 && \
    rm -rf /var/lib/apt/lists/*
RUN useradd -m -u 1000 -s /bin/bash sandbox && mkdir -p /game && chown -R sandbox:sandbox /game
COPY entrypoint.sh /entrypoint.sh
COPY audio_server.py /audio_server.py
RUN chmod +x /entrypoint.sh
USER sandbox
WORKDIR /game
EXPOSE 6080 6090
ENTRYPOINT ["/entrypoint.sh"]
