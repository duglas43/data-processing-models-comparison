CREATE DATABASE IF NOT EXISTS analytics;
USE analytics;
CREATE TABLE IF NOT EXISTS results (
    window_start DateTime,
    window_end DateTime,
    architecture String,
    events_count UInt64,
    unique_users UInt64,
    total_revenue Float64,
    created_at DateTime
) ENGINE = MergeTree PARTITION BY toDate(window_start)
ORDER BY (architecture, window_start);
CREATE TABLE IF NOT EXISTS latency_metrics (
    architecture String,
    event_id String,
    event_time DateTime,
    processed_at DateTime,
    latency_ms UInt64
) ENGINE = MergeTree PARTITION BY toDate(event_time)
ORDER BY (architecture, event_time);