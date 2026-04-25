# Data Processing Models Comparison

## Описание

Проект для сравнения архитектур обработки данных:

- Batch
- Stream
- Lambda

Система моделирует e-commerce поток событий (views, add_to_cart, purchases) и сравнивает архитектуры по:

- latency
- throughput
- resource usage
- consistency

---

## Архитектура проекта

- api                — REST API (NestJS)
- postgres           — OLTP база
- kafka              — брокер сообщений (stream)
- stream-consumer    — обработка стрима
- spark-master       — batch processing (Spark)
- spark-worker       — worker Spark
- clickhouse         — аналитическое хранилище
- load-generator     — генератор нагрузки

---

## Быстрый старт

### 1. Подготовка

Создать `.env` файл (если нет):

```env
API_HOST=api
API_PORT=3000
LOAD_MODE=low
```

---

### 2. Запуск

#### STREAM
```bash
docker compose up api postgres kafka stream-consumer clickhouse load-generator -d
```

#### BATCH
```bash
docker compose up api postgres spark-master spark-worker clickhouse load-generator -d
```

#### LAMBDA
```bash
docker compose up api postgres kafka stream-consumer spark-master spark-worker clickhouse load-generator -d
```

## Метрики

### Latency

```sql
SELECT  
  architecture,
  avg(latency_ms),
  quantile(0.95)(latency_ms)
FROM latency_metrics  
GROUP BY architecture;
```

---

### Throughput

```sql
SELECT 
  architecture,
  count() / (
    max(toUnixTimestamp(processed_at)) - 
    min(toUnixTimestamp(processed_at))
  ) AS eps
FROM latency_metrics
GROUP BY architecture;
```

---

### Consistency

```sql
SELECT
  avg(abs(s.events_count - b.events_count))
FROM results s
JOIN results b
  ON s.window_start = b.window_start
WHERE s.architecture = 'stream'
  AND b.architecture = 'batch';
```
