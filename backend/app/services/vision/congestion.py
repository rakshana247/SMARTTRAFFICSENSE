def estimate_congestion(vehicle_count: int, occupancy: float) -> str:
    # Heuristic baseline; calibrate for each camera angle before operational use.
    score = max(vehicle_count / 18.0, occupancy / 0.28)
    if score >= 1.45:
        return "CRITICAL"
    if score >= 1.0:
        return "HIGH"
    if score >= 0.55:
        return "MODERATE"
    return "LOW"