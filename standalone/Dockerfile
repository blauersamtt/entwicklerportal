# Gildwerk als Container (Image gildwerk:latest). Bauen aus dem Hauptordner des Repositorys:
#   docker build -f standalone/Dockerfile -t gildwerk:latest .
# Aeltere Installationen hiessen «entwicklerportal»: das Daten-Volume (/data) bleibt dasselbe und laesst sich weiter benutzen.
FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 \
    K9_DATA=/data \
    K9_PORT=8090 \
    K9_NAME="Mein Projekt" \
    K9_URL=http://localhost:8090 \
    K9_HOST=0.0.0.0
# K9_HOST=0.0.0.0: im Container immer an alle Adressen binden; wer zugreifen darf, bestimmt die Port-Freigabe (z. B. 127.0.0.1:8090:8090).
WORKDIR /app
COPY server.py /app/server.py
COPY static /app/static
# Lizenz und Installationsdateien gehoeren zum Quelltext, den das Portal ueber den Link "Quellcode" anbietet (AGPL 3.0).
COPY LICENSE NOTICE.md README.md README.de.md VERSION /app/
COPY standalone /app/standalone
COPY docs /app/docs
COPY tools /app/tools
COPY installer /app/installer
# Engine-Vorlagen (Download unter Anbindung) und empfohlene Erweiterungen (Handoff-Mod)
COPY integrations /app/integrations
COPY extras /app/extras
# Das Portal braucht nur die Python-Standardbibliothek. Eigener Benutzer, Daten liegen im Volume /data.
RUN useradd --uid 99 --gid 100 --no-create-home --shell /usr/sbin/nologin portal 2>/dev/null || true \
 && mkdir -p /data && chown 99:100 /data
USER 99:100
VOLUME /data
EXPOSE 8090
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD python -c "import os,urllib.request;urllib.request.urlopen('http://127.0.0.1:%s/' % os.environ.get('K9_PORT','8090'),timeout=4)" || exit 1
CMD ["python", "/app/server.py"]
