#!/bin/bash
termux-wake-lock
while true; do
  echo "BOT JALAN..."
  node index.js
  echo "BOT KE-RESTART, NYALA LAGI DALAM 3 DETIK..."
  sleep 3
done
