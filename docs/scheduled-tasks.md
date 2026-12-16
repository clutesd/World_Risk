# Scheduled tasks behind the live dashboard

Two scheduled tasks keep the live artifact current. They run as Claude sessions, not as cron jobs in this repository.

## Daily update (each morning)

Searches Persian and English news, prediction markets and specialist sources (UKMTO, IAEA, UN and others); revises hotspot levels, indicators and forecast probabilities; logs every forecast so it can be scored later against its first logged value; resolves questions whose events happened or whose windows closed; and adds a point to the risk-index history.

## Hourly traffic watch

Runs `collector/collector.py` with the previous run's state file, then publishes the new `traffic`, `traffic_flags`, `traffic_boxes` and shipping-flow datasets to the artifact. Keys come from the task's environment (`AISSTREAM_KEY`, optional `OPENSKY_CLIENT_ID` / `OPENSKY_CLIENT_SECRET`) and are not stored here.
