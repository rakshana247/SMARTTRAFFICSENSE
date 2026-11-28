from app.services.vision.congestion import estimate_congestion

def test_congestion_levels():
    assert estimate_congestion(1, 0.01) == "LOW"
    assert estimate_congestion(11, 0.01) == "MODERATE"
    assert estimate_congestion(20, 0.01) == "HIGH"
    assert estimate_congestion(30, 0.01) == "CRITICAL"