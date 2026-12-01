# UniParkingBuddy Web

This repository contains the **unchanged visual frontend** of [UniParkingBuddy](https://github.com/FardinSamin/UniParkingBuddy), separated for final-presentation website deployment.

**Frontend source baseline:** `5c143653d30e78416bb40976351962950c421ce1` (`frontend/` in the original repository).

The original UniParkingBuddy repository retains the FastAPI, YOLO/OpenCV, camera configurations, PostgreSQL schema, tests, and original frontend as the reproducible project baseline. The separately deployed site must not represent prerecorded parking footage or synthetic forecasts as real-time campus observations.

The built site expects a FastAPI server for `/api/*`. Local development proxies `/api` to `http://127.0.0.1:5000`. A production API host, secure data connection, and appropriate disclosure are necessary for parking counts, historical trends, and forecast API operations.
