FROM python:3.12-slim
WORKDIR /hub
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home hub
COPY app.py worker.py openapi.json ./
COPY static static
USER hub
ENV HOST=0.0.0.0 PYTHONDONTWRITEBYTECODE=1
EXPOSE 8000
CMD ["python","app.py"]