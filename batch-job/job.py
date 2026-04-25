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
    date_format,
    greatest
)

spark = SparkSession.builder \
    .appName("incremental-batch-aggregation") \
    .getOrCreate()
    


progress_df = spark.read \
    .format("jdbc") \
    .option("url", "jdbc:postgresql://postgres:5432/data_processing_models_comparison") \
    .option("dbtable", "events_progress") \
    .option("user", "postgres") \
    .option("password", "postgres") \
    .option("driver", "org.postgresql.Driver") \
    .load()

last_ts = progress_df.collect()[0]["last_timestamp"]


query = f"""
(
  SELECT *
  FROM events
  WHERE timestamp > {last_ts}
) as new_events
"""

df = spark.read \
    .format("jdbc") \
    .option("url", "jdbc:postgresql://postgres:5432/data_processing_models_comparison") \
    .option("dbtable", query) \
    .option("user", "postgres") \
    .option("password", "postgres") \
    .option("driver", "org.postgresql.Driver") \
    .load()

if df.rdd.isEmpty():
    spark.stop()
    exit(0)

df = df.withColumn(
    "event_time",
    (col("timestamp") / 1000).cast("timestamp")
)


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
    greatest(
        lit(0),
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


max_ts = df.agg({"timestamp": "max"}).collect()[0][0]

update_query = f"""
UPDATE events_progress
SET last_timestamp = {max_ts}
WHERE id = 1
"""

spark._jvm.java.sql.DriverManager.getConnection(
    "jdbc:postgresql://postgres:5432/data_processing_models_comparison",
    "postgres",
    "postgres"
).createStatement().execute(update_query)

spark.stop()