from pyspark.sql import SparkSession
from pyspark.sql.functions import (
    col,
    window,
    count,
    countDistinct,
    sum as _sum,
    lit,
    current_timestamp,
    unix_timestamp,
    date_format
)

spark = SparkSession.builder \
    .appName("batch-aggregation") \
    .getOrCreate()

# --- читаем из Postgres ---
df = spark.read \
    .format("jdbc") \
    .option("url", "jdbc:postgresql://host.docker.internal:5432/data_processing_models_comparison") \
    .option("dbtable", "events") \
    .option("user", "postgres") \
    .option("password", "postgres") \
    .option("driver", "org.postgresql.Driver") \
    .load()

# --- DEBUG ---
df.printSchema()

# --- timestamp (ms → timestamp) ---
df = df.withColumn(
    "event_time",
    (col("timestamp") / 1000).cast("timestamp")
)

# --- оконная агрегация ---
agg = df.groupBy(
    window(col("event_time"), "10 seconds")
).agg(
    count("*").alias("events_count"),
    countDistinct("user_id").alias("unique_users"),
    _sum("price").alias("total_revenue")
)

result = agg.select(
    date_format(col("window.start"), "yyyy-MM-dd HH:mm:ss").alias("window_start"),
    date_format(col("window.end"), "yyyy-MM-dd HH:mm:ss").alias("window_end"),
    lit("batch").alias("architecture"),
    col("events_count"),
    col("unique_users"),
    col("total_revenue"),
    date_format(current_timestamp(), "yyyy-MM-dd HH:mm:ss").alias("created_at")
)

result.write \
    .format("jdbc") \
    .option("url", "jdbc:clickhouse://clickhouse:8123/analytics") \
    .option("dbtable", "results") \
    .option("driver", "ru.yandex.clickhouse.ClickHouseDriver") \
    .option("user", "clickhouse") \
    .option("password", "clickhouse") \
    .mode("append") \
    .save()


latency_df = agg.select(
    date_format(col("window.end"), "yyyy-MM-dd HH:mm:ss").alias("event_time"),
    date_format(current_timestamp(), "yyyy-MM-dd HH:mm:ss").alias("processed_at"),
    (
        (unix_timestamp(current_timestamp()) - unix_timestamp(col("window.end"))) * 1000
    ).alias("latency_ms"),
    lit("batch").alias("architecture")
)

latency_df.write \
    .format("jdbc") \
    .option("url", "jdbc:clickhouse://clickhouse:8123/analytics") \
    .option("dbtable", "latency_metrics") \
    .option("driver", "ru.yandex.clickhouse.ClickHouseDriver") \
    .option("user", "clickhouse") \
    .option("password", "clickhouse") \
    .mode("append") \
    .save()

spark.stop()