"""
Client for the API Ninjas Motorcycles API (/v1/motorcycles).

Loads API_NINJAS_KEY from Django settings (populated from backend/.env) and
authenticates via the X-Api-Key request header. Never logs or exposes the key.
"""

import json
import logging
import socket
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

from django.conf import settings

logger = logging.getLogger(__name__)


class ApiNinjasError(Exception):
    """Base exception for API Ninjas client errors."""


class ApiNinjasConfigurationError(ApiNinjasError):
    """Raised when API_NINJAS_KEY is missing or invalidly configured."""


class ApiNinjasAuthError(ApiNinjasError):
    """Raised on HTTP 401/403 authentication or authorization failures."""


class ApiNinjasRateLimitError(ApiNinjasError):
    """Raised on HTTP 429 rate-limit responses."""


class ApiNinjasRequestError(ApiNinjasError):
    """Raised on network failures, timeouts, HTTP 4xx/5xx, or invalid JSON."""


class ApiNinjasClient:
    """HTTP client for API Ninjas /v1/motorcycles."""

    MOTORCYCLES_ENDPOINT = "/v1/motorcycles"

    def __init__(
        self,
        api_key: str | None = None,
        base_url: str | None = None,
        timeout: int | None = None,
    ):
        self.api_key = (
            api_key
            if api_key is not None
            else getattr(settings, "API_NINJAS_KEY", "")
        )
        self.base_url = (
            base_url
            if base_url is not None
            else getattr(settings, "API_NINJAS_BASE_URL", "https://api.api-ninjas.com")
        ).rstrip("/")
        self.timeout = (
            timeout
            if timeout is not None
            else getattr(settings, "API_NINJAS_TIMEOUT", 15)
        )

    def fetch_motorcycles(
        self,
        *,
        make: str | None = None,
        model: str | None = None,
        year: int | None = None,
        offset: int | None = None,
    ) -> list[dict[str, Any]]:
        """
        Query GET /v1/motorcycles with supported filter parameters.

        API Ninjas requires at least one of `make` or `model`.
        """
        if not self.api_key:
            raise ApiNinjasConfigurationError(
                "API_NINJAS_KEY is not configured. Set it in backend/.env."
            )

        if not make and not model:
            raise ValueError("At least one of 'make' or 'model' must be provided.")

        params: dict[str, Any] = {}
        if make:
            params["make"] = make.strip()
        if model:
            params["model"] = model.strip()
        if year is not None:
            params["year"] = int(year)
        if offset is not None:
            params["offset"] = int(offset)

        query_string = urllib.parse.urlencode(params)
        url = f"{self.base_url}{self.MOTORCYCLES_ENDPOINT}?{query_string}"

        request = urllib.request.Request(
            url,
            headers={
                "X-Api-Key": self.api_key,
                "Accept": "application/json",
            },
            method="GET",
        )

        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                status_code = getattr(response, "status", 200)
                raw_body = response.read().decode("utf-8")
        except urllib.error.HTTPError as exc:
            if exc.code in (401, 403):
                raise ApiNinjasAuthError(
                    f"API Ninjas authentication failed (HTTP {exc.code})."
                ) from exc
            if exc.code == 429:
                raise ApiNinjasRateLimitError(
                    "API Ninjas rate limit exceeded (HTTP 429). Please retry later."
                ) from exc
            raise ApiNinjasRequestError(
                f"API Ninjas request failed with HTTP {exc.code}."
            ) from exc
        except (urllib.error.URLError, TimeoutError, socket.timeout) as exc:
            raise ApiNinjasRequestError(
                f"API Ninjas network/timeout error: {exc}"
            ) from exc

        if status_code != 200:
            raise ApiNinjasRequestError(
                f"Unexpected HTTP status {status_code} from API Ninjas."
            )

        try:
            payload = json.loads(raw_body)
        except json.JSONDecodeError as exc:
            raise ApiNinjasRequestError(
                "Invalid JSON received from API Ninjas."
            ) from exc

        if not isinstance(payload, list):
            raise ApiNinjasRequestError(
                "Unexpected response format from API Ninjas: expected a JSON list."
            )

        return [item for item in payload if isinstance(item, dict)]
