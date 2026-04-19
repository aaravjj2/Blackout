#!/usr/bin/env bash
# Block credential leaks
if git diff --cached --name-only | grep -qE '\.(env|key|pem)$|creds\.md'; then
  echo "BLOCKED: credential file detected"; exit 1
fi
# Remind about AI asset rule
echo "✓ Pre-commit: remember — no AI-generated sprites or audio (jam rule)"
