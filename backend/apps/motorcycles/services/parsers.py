"""
Parsing, unit standardization, and hashing helpers for API Ninjas motorcycle payloads.

All parsers are NULL-tolerant: missing or unparseable values return None rather
than inventing placeholder zeroes.
"""

import hashlib
import json
import re
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import Any


CATEGORY_MAPPING = {
    "sport": "Sport",
    "super sport": "Sport",
    "supersport": "Sport",
    "enduro/offroad": "Adventure",
    "enduro / offroad": "Adventure",
    "off-road": "Adventure",
    "adventure": "Adventure",
    "dual-sport": "Adventure",
    "allround": "Adventure",
    "custom/cruiser": "Cruiser",
    "custom / cruiser": "Cruiser",
    "cruiser": "Cruiser",
    "chopper": "Cruiser",
    "naked bike": "Naked",
    "naked": "Naked",
    "scooter": "Scooter",
    "commuter": "Commuter",
    "classic": "Cruiser",
    "touring": "Adventure",
    "sport touring": "Sport",
    "electric": "Electric",
}


# Explicit (brand_lower, raw_model_lower) -> (canonical_model, variant_name)
# Used when upstream API Ninjas includes a trim/edition inside the model string.
MODEL_VARIANT_OVERRIDES: dict[tuple[str, str], tuple[str, str]] = {
    ("royal enfield", "continental gt 650 thunder"): ("Continental GT 650", "Thunder"),
}

# Explicit, bounded trailing trim/edition suffixes (matched case-insensitively at
# a whitespace boundary only when the remaining parent prefix is non-empty).
KNOWN_TRIM_SUFFIXES: tuple[str, ...] = (
    "Special Edition",
    "Limited Edition",
    "Stealth Black",
    "Thunder",
)


def split_model_and_variant(
    make_name: str,
    raw_model_name: str,
    known_parent_models: set[str] | None = None,
) -> tuple[str, str]:
    """
    Separate explicit trim/edition suffixes from the parent motorcycle model name.

    Returns (canonical_model_name, variant_name). Defaults variant_name to
    'Standard' when no explicit override or known suffix rule applies.
    """
    clean_make = _clean_str(make_name) or ""
    clean_model = _clean_str(raw_model_name) or ""

    override = MODEL_VARIANT_OVERRIDES.get((clean_make.lower(), clean_model.lower()))
    if override:
        return override

    if known_parent_models:
        lowered_parents = {m.lower(): m for m in known_parent_models}
        for suffix in KNOWN_TRIM_SUFFIXES:
            pattern = re.compile(rf"^(.+?)\s+{re.escape(suffix)}$", re.IGNORECASE)
            match = pattern.match(clean_model)
            if match:
                parent_candidate = match.group(1).strip()
                if parent_candidate.lower() in lowered_parents:
                    return lowered_parents[parent_candidate.lower()], suffix

    return clean_model, "Standard"


def compute_payload_hash(payload: dict[str, Any]) -> str:
    """Compute a deterministic SHA-256 hex digest of a raw API payload."""
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=True)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def _to_decimal(value: float | str | Decimal, places: int = 1) -> Decimal | None:
    try:
        d = Decimal(str(value))
        quant = Decimal("1") if places == 0 else Decimal(f"0.{'0' * (places - 1)}1")
        return d.quantize(quant, rounding=ROUND_HALF_UP)
    except (InvalidOperation, ValueError, TypeError):
        return None


def _clean_str(raw: Any, max_length: int | None = None) -> str | None:
    if raw is None:
        return None
    text = re.sub(r"\s+", " ", str(raw)).strip()
    if not text:
        return None
    if max_length is not None and len(text) > max_length:
        return text[:max_length]
    return text


def normalize_category(raw_type: Any) -> str | None:
    text = _clean_str(raw_type)
    if not text:
        return None
    lowered = text.lower()
    if lowered in CATEGORY_MAPPING:
        return CATEGORY_MAPPING[lowered]
    return text[:30]


def parse_displacement_cc(raw: Any) -> Decimal | None:
    """
    Parse displacement into cubic centimetres (cc).
    Supports strings like '649.0 ccm (39.60 cubic inches)' or '39.60 ci'.
    """
    text = _clean_str(raw)
    if not text:
        return None
    ccm_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*(?:ccm|cc)\b", text, re.IGNORECASE)
    if ccm_match:
        return _to_decimal(ccm_match.group(1), places=1)
    ci_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*(?:ci|cubic\s*inches?)\b", text, re.IGNORECASE)
    if ci_match:
        cc = float(ci_match.group(1)) * 16.387
        return _to_decimal(cc, places=1)
    num_match = re.search(r"([0-9]+(?:\.[0-9]+)?)", text)
    if num_match:
        return _to_decimal(num_match.group(1), places=1)
    return None


def parse_power(raw: Any) -> tuple[Decimal | None, int | None]:
    """
    Parse power into (max_power_ps, max_power_rpm).
    Supports PS, HP (1 HP = 1.01387 PS), and kW (1 kW = 1.35962 PS).
    """
    text = _clean_str(raw)
    if not text:
        return None, None

    power_ps: Decimal | None = None
    ps_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*PS\b", text, re.IGNORECASE)
    hp_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*HP\b", text, re.IGNORECASE)
    kw_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*kW\b", text, re.IGNORECASE)

    if ps_match:
        power_ps = _to_decimal(ps_match.group(1), places=2)
    elif hp_match:
        power_ps = _to_decimal(float(hp_match.group(1)) * 1.01387, places=2)
    elif kw_match:
        power_ps = _to_decimal(float(kw_match.group(1)) * 1.35962, places=2)

    rpm_match = re.search(r"(?:@|at)\s*([0-9,]+)\s*RPM\b", text, re.IGNORECASE)
    power_rpm: int | None = None
    if rpm_match:
        try:
            power_rpm = int(rpm_match.group(1).replace(",", ""))
        except ValueError:
            power_rpm = None

    return power_ps, power_rpm


def parse_torque(raw: Any) -> tuple[Decimal | None, int | None]:
    """
    Parse torque into (max_torque_nm, max_torque_rpm).
    Supports Nm, ft-lb / lb-ft (* 1.35582), and kgf-m / kg-m (* 9.80665).
    """
    text = _clean_str(raw)
    if not text:
        return None, None

    torque_nm: Decimal | None = None
    nm_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*Nm\b", text, re.IGNORECASE)
    ftlb_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*(?:ft-lb|lb-ft)\b", text, re.IGNORECASE)
    kgm_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*(?:kgf-m|kg-m)\b", text, re.IGNORECASE)

    if nm_match:
        torque_nm = _to_decimal(nm_match.group(1), places=2)
    elif ftlb_match:
        torque_nm = _to_decimal(float(ftlb_match.group(1)) * 1.35582, places=2)
    elif kgm_match:
        torque_nm = _to_decimal(float(kgm_match.group(1)) * 9.80665, places=2)

    rpm_match = re.search(r"(?:@|at)\s*([0-9,]+)\s*RPM\b", text, re.IGNORECASE)
    torque_rpm: int | None = None
    if rpm_match:
        try:
            torque_rpm = int(rpm_match.group(1).replace(",", ""))
        except ValueError:
            torque_rpm = None

    return torque_nm, torque_rpm


def parse_cooling(raw: Any) -> str | None:
    text = _clean_str(raw)
    if not text:
        return None
    lowered = text.lower()
    if "air" in lowered and "oil" in lowered:
        return "Air/Oil"
    if "liquid" in lowered or "water" in lowered:
        return "Liquid"
    if "oil" in lowered:
        return "Oil"
    if "air" in lowered:
        return "Air"
    return text[:50]


def parse_gearbox_gears(raw: Any) -> int | None:
    text = _clean_str(raw)
    if not text:
        return None
    match = re.search(r"([1-9])\s*[-]?\s*speed\b", text, re.IGNORECASE)
    if match:
        return int(match.group(1))
    return None


def parse_transmission_type(raw: Any) -> str | None:
    text = _clean_str(raw)
    if not text:
        return None
    lowered = text.lower()
    if "cvt" in lowered or "automatic" in lowered:
        return "Automatic CVT"
    if "dual clutch" in lowered or "dct" in lowered:
        return "Dual Clutch"
    if "chain" in lowered or "belt" in lowered or "shaft" in lowered or "manual" in lowered:
        return "Manual"
    return text[:40]


def parse_distance_mm(raw: Any) -> Decimal | None:
    """Parse mm or inches (1 in = 25.4 mm) into millimetres."""
    text = _clean_str(raw)
    if not text:
        return None
    mm_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*mm\b", text, re.IGNORECASE)
    if mm_match:
        return _to_decimal(mm_match.group(1), places=1)
    in_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*(?:in|inch|inches)\b", text, re.IGNORECASE)
    if in_match:
        return _to_decimal(float(in_match.group(1)) * 25.4, places=1)
    return None


def parse_fuel_capacity_litres(raw: Any) -> Decimal | None:
    """Parse litres or US gallons (1 gal = 3.78541 L) into litres."""
    text = _clean_str(raw)
    if not text:
        return None
    l_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*(?:litres?|liters?|l)\b", text, re.IGNORECASE)
    if l_match:
        return _to_decimal(l_match.group(1), places=1)
    gal_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*(?:us\s*)?gal(?:lons?)?\b", text, re.IGNORECASE)
    if gal_match:
        return _to_decimal(float(gal_match.group(1)) * 3.78541, places=1)
    return None


def parse_weight_kg(raw: Any) -> Decimal | None:
    """Parse kg or lbs/pounds (1 lb = 0.453592 kg) into kilograms."""
    text = _clean_str(raw)
    if not text:
        return None
    kg_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*kg\b", text, re.IGNORECASE)
    if kg_match:
        return _to_decimal(kg_match.group(1), places=1)
    lb_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*(?:lbs?|pounds?)\b", text, re.IGNORECASE)
    if lb_match:
        return _to_decimal(float(lb_match.group(1)) * 0.453592, places=1)
    return None


def parse_speed_kmph(raw: Any) -> Decimal | None:
    """Parse km/h or mph (1 mph = 1.60934 km/h) into km/h."""
    text = _clean_str(raw)
    if not text:
        return None
    kmh_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*(?:km/h|kmph|kph)\b", text, re.IGNORECASE)
    if kmh_match:
        return _to_decimal(kmh_match.group(1), places=1)
    mph_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*mph\b", text, re.IGNORECASE)
    if mph_match:
        return _to_decimal(float(mph_match.group(1)) * 1.60934, places=1)
    return None


def parse_mileage_kmpl(raw: Any) -> Decimal | None:
    """Parse km/l, L/100km (100 / L), or US MPG (* 0.425144) into km/l."""
    text = _clean_str(raw)
    if not text:
        return None
    kmpl_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*km/l\b", text, re.IGNORECASE)
    if kmpl_match:
        return _to_decimal(kmpl_match.group(1), places=1)
    l100_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*(?:litres?|l)/100\s*km\b", text, re.IGNORECASE)
    if l100_match:
        val = float(l100_match.group(1))
        if val > 0:
            return _to_decimal(100.0 / val, places=1)
    mpg_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*mpg\b", text, re.IGNORECASE)
    if mpg_match:
        return _to_decimal(float(mpg_match.group(1)) * 0.425144, places=1)
    return None


def parse_brake_disc_mm(raw: Any) -> Decimal | None:
    return parse_distance_mm(raw)


def parse_abs_type(front_brakes: Any, rear_brakes: Any) -> str | None:
    """
    Extract ABS type only when explicitly mentioned in brake descriptions.
    Returns None when absent or not stated.
    """
    front = _clean_str(front_brakes) or ""
    rear = _clean_str(rear_brakes) or ""
    combined = f"{front} {rear}".strip()
    if not combined:
        return None

    lowered = combined.lower()
    if any(neg in lowered for neg in ("no abs", "non-abs", "without abs")):
        return "None"

    if not re.search(r"\babs\b", lowered):
        return None

    if "cornering abs" in lowered:
        return "Cornering ABS"
    if "switchable" in lowered:
        return "Dual Channel Switchable"
    if "dual channel" in lowered or "dual-channel" in lowered:
        return "Dual Channel"
    if "single channel" in lowered or "single-channel" in lowered:
        return "Single Channel"

    front_has_abs = bool(re.search(r"\babs\b", front.lower()))
    rear_has_abs = bool(re.search(r"\babs\b", rear.lower()))
    if front_has_abs and rear_has_abs:
        return "Dual Channel"
    return "ABS"
