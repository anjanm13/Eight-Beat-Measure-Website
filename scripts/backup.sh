#!/usr/bin/env bash
set -euo pipefail

# Nightly homelab backup for Eight Beat Measure (PostgreSQL dump + uploaded images).
# Example cron job (runs daily at 3:00 AM):
#   0 3 * * * cd /home/anjan/Eight-Beat-Measure-Website && ./scripts/backup.sh >> /var/log/8beat-backup.log 2>&1

BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
STAMP="$(date +%Y-%m-%d_%H%M%S)"

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

PG_USER="${POSTGRES_USER:-eightbeat}"
PG_DB="${POSTGRES_DB:-eightbeat}"

mkdir -p "$BACKUP_DIR"

echo "[$STAMP] Dumping PostgreSQL database ($PG_DB)..."
docker compose exec -T db pg_dump -U "$PG_USER" "$PG_DB" | gzip > "$BACKUP_DIR/db-${STAMP}.sql.gz"

if [ -d "./data/uploads" ]; then
  echo "[$STAMP] Archiving uploaded images..."
  tar -czf "$BACKUP_DIR/uploads-${STAMP}.tar.gz" -C ./data uploads
fi

echo "[$STAMP] Pruning backups older than ${RETENTION_DAYS} days..."
find "$BACKUP_DIR" -type f \( -name "db-*.sql.gz" -o -name "uploads-*.tar.gz" \) -mtime +"$RETENTION_DAYS" -delete

echo "[$STAMP] Backup complete -> $BACKUP_DIR"
