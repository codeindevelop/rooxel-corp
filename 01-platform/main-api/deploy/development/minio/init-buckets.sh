#!/bin/sh

# ROOXEL Main API — MinIO Bucket Initialization
# Creates predefined buckets with appropriate policies.
# Runs automatically during Docker development startup after MinIO becomes healthy.

set -eu

# Configuration
ALIAS="local"
ENDPOINT="http://${MINIO_HOST:-minio-dev}:9000"

# Wait for MinIO to be ready
echo "Waiting for MinIO to be ready at ${ENDPOINT}..."
for i in $(seq 1 30); do
  if mc alias set "${ALIAS}" "${ENDPOINT}" "${MINIO_ROOT_USER}" "${MINIO_ROOT_PASSWORD}" >/dev/null 2>&1; then
    echo "MinIO connection established."
    break
  fi
  echo "Attempt ${i}/30: MinIO not ready yet, waiting..."
  sleep 2
done

# Verify alias is set - use mc ls which will fail if alias doesn't exist
if ! mc ls "${ALIAS}/" >/dev/null 2>&1; then
  echo "ERROR: Failed to configure MinIO client alias after retries"
  exit 1
fi

echo "Initializing MinIO buckets..."

# Predefined buckets (name:public)
# Only public-bucket allows anonymous download
buckets="
blog-bucket:false
training-bucket:false
auth-bucket:false
public-bucket:true
backup-bucket:false
system-bucket:false
support-bucket:false
"

for entry in $buckets; do
  name=$(echo "$entry" | cut -d: -f1)
  public=$(echo "$entry" | cut -d: -f2)

  echo "  Creating bucket: ${name} (public=${public})"
  mc mb --ignore-existing "${ALIAS}/${name}"

  if [ "${public}" = "true" ]; then
    echo "  Setting anonymous download policy for: ${name}"
    mc anonymous set download "${ALIAS}/${name}"
  else
    # Ensure private (default) - explicitly remove any anonymous policy
    mc anonymous set none "${ALIAS}/${name}" 2>/dev/null || true
  fi
done

echo "MinIO bucket initialization complete."

# List created buckets for verification
echo ""
echo "Verified buckets:"
mc ls "${ALIAS}/"