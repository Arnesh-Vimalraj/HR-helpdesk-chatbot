import logging
import random
import time
from typing import Any, Dict

from google import genai
from google.genai import errors, types

from config import settings

logger = logging.getLogger(__name__)

MAX_ATTEMPTS = 3
RETRYABLE_HTTP_CODES = {429, 500, 502, 503, 504}


class GeminiServiceError(Exception):
    """Raised when Gemini generation cannot complete cleanly."""

    def __init__(self, error_code: str, user_message: str) -> None:
        super().__init__(user_message)
        self.error_code = error_code
        self.user_message = user_message


def _build_client(timeout_seconds: float | None = None) -> genai.Client:
    timeout_s = max(float(timeout_seconds or settings.GEMINI_TIMEOUT or 30), 5.0)
    return genai.Client(
        api_key=settings.GEMINI_API_KEY.strip(),
        http_options=types.HttpOptions(timeout=int(timeout_s * 1000)),
    )


def _normalize_model_name(name: str) -> str:
    cleaned = (name or "").strip()
    if cleaned.startswith("models/"):
        return cleaned[len("models/") :]
    return cleaned


def _classify_api_error(exc: errors.APIError) -> tuple[str, str, bool]:
    """Return (error_code, user_message, is_retryable) without exposing secrets."""
    code = getattr(exc, "code", None)
    status = str(getattr(exc, "status", "") or "").upper()
    msg_lower = str(getattr(exc, "message", "") or exc).lower()

    if code in (401, 403) or "api_key_invalid" in msg_lower or "api key not valid" in msg_lower or "permission_denied" in status:
        return (
            "invalid_api_key",
            "The AI service authentication is invalid or misconfigured. Please contact the HR system administrator.",
            False,
        )

    if code == 404 or "not_found" in status or "not found" in msg_lower:
        return (
            "model_unavailable",
            "The configured AI model is unavailable right now. Please contact the HR system administrator.",
            False,
        )

    if code == 429 or "resource_exhausted" in status:
        if "quota" in msg_lower or "billing" in msg_lower or "limit: 0" in msg_lower:
            return (
                "quota_exceeded",
                "The AI service quota has been exceeded. Please try again later or browse the HR Information Center.",
                False,
            )
        return (
            "rate_limited",
            "The AI service is temporarily busy due to rate limits. Please try again shortly.",
            True,
        )

    if code in {500, 502, 503, 504} or "unavailable" in status or "internal" in status:
        return (
            "service_unavailable",
            "The AI service is temporarily unavailable. Please try again shortly or browse the HR Information Center.",
            True,
        )

    if code == 400:
        return (
            "invalid_request",
            "Unable to process this request right now. Please rephrase your question or contact HR support.",
            False,
        )

    return (
        "api_error",
        "The AI service encountered an unexpected error. Please try again shortly or browse the HR Information Center.",
        False,
    )


def _is_timeout_exception(exc: BaseException) -> bool:
    name = type(exc).__name__.lower()
    text = str(exc).lower()
    return "timeout" in name or "timed out" in text or "deadline" in text


def check_gemini_health(timeout_seconds: float = 8.0) -> Dict[str, Any]:
    """Verify Gemini configuration, API key presence, and configured model availability."""
    api_key = (settings.GEMINI_API_KEY or "").strip()
    target_model = _normalize_model_name(settings.GEMINI_MODEL)

    if not api_key:
        logger.warning("Gemini health check: GEMINI_API_KEY is missing.")
        return {
            "status": "misconfigured",
            "provider": settings.AI_PROVIDER,
            "configured_model": target_model,
            "api_key_configured": False,
            "model_available": False,
            "latency_ms": 0,
            "detail": "GEMINI_API_KEY is not configured on the backend.",
        }

    started = time.perf_counter()
    try:
        client = _build_client(timeout_seconds=timeout_seconds)
        model_info = client.models.get(model=target_model)
        elapsed_ms = int((time.perf_counter() - started) * 1000)
        resolved = _normalize_model_name(getattr(model_info, "name", target_model) or target_model)
        return {
            "status": "ok",
            "provider": settings.AI_PROVIDER,
            "configured_model": resolved,
            "api_key_configured": True,
            "model_available": True,
            "latency_ms": elapsed_ms,
            "detail": "Ready",
        }
    except errors.APIError as exc:
        elapsed_ms = int((time.perf_counter() - started) * 1000)
        error_code, _, _ = _classify_api_error(exc)
        logger.warning(
            "Gemini health check failed (code=%s, http=%s, model=%s)",
            error_code,
            getattr(exc, "code", None),
            target_model,
        )
        return {
            "status": error_code,
            "provider": settings.AI_PROVIDER,
            "configured_model": target_model,
            "api_key_configured": True,
            "model_available": False,
            "latency_ms": elapsed_ms,
            "detail": f"Gemini check failed ({error_code}).",
        }
    except Exception as exc:
        elapsed_ms = int((time.perf_counter() - started) * 1000)
        code = "timeout" if _is_timeout_exception(exc) else "network_error"
        logger.warning("Gemini health check connection error (%s, model=%s): %s", code, target_model, type(exc).__name__)
        return {
            "status": code,
            "provider": settings.AI_PROVIDER,
            "configured_model": target_model,
            "api_key_configured": True,
            "model_available": False,
            "latency_ms": elapsed_ms,
            "detail": f"Gemini service check failed ({code}).",
        }


def _extract_response_text(response: Any, model: str) -> str:
    """Validate candidates/safety metadata and extract plain text safely."""
    prompt_feedback = getattr(response, "prompt_feedback", None)
    block_reason = getattr(prompt_feedback, "block_reason", None)
    if block_reason:
        logger.warning("Gemini prompt blocked (model=%s, reason=%s)", model, block_reason)
        raise GeminiServiceError(
            "blocked_response",
            "The AI assistant could not answer this prompt due to content safety filters. Please rephrase or contact HR support.",
        )

    candidates = getattr(response, "candidates", None) or []
    for candidate in candidates:
        finish_reason = str(getattr(candidate, "finish_reason", "") or "").upper()
        if any(flag in finish_reason for flag in ("SAFETY", "RECITATION", "BLOCKLIST", "PROHIBITED", "SPII")):
            logger.warning("Gemini candidate blocked (model=%s, finish_reason=%s)", model, finish_reason)
            raise GeminiServiceError(
                "blocked_response",
                "The AI assistant could not generate this response due to safety restrictions. Please browse the HR Information Center or contact HR.",
            )

    text = (getattr(response, "text", None) or "").strip()
    if not text:
        finish_reasons = [str(getattr(c, "finish_reason", "")) for c in candidates]
        logger.warning(
            "Gemini returned empty response (model=%s, candidates=%d, finish_reasons=%s)",
            model,
            len(candidates),
            finish_reasons,
        )
        raise GeminiServiceError(
            "empty_response",
            "The AI service returned an empty response. Please try rephrasing your question.",
        )
    return text


def generate_gemini_answer(system_prompt: str, user_prompt: str) -> str:
    """Generate a grounded HR policy response using the official Google Gen AI SDK."""
    api_key = (settings.GEMINI_API_KEY or "").strip()
    target_model = _normalize_model_name(settings.GEMINI_MODEL)

    if not api_key:
        logger.error("Gemini generation skipped: GEMINI_API_KEY is missing.")
        raise GeminiServiceError(
            "missing_api_key",
            "The AI service is not configured yet (missing API key). Please contact the HR system administrator or browse the HR Information Center.",
        )

    client = _build_client()
    config = types.GenerateContentConfig(
        system_instruction=system_prompt,
        temperature=0.1,
        max_output_tokens=1024,
    )

    last_error: GeminiServiceError | None = None
    for attempt in range(1, MAX_ATTEMPTS + 1):
        started = time.perf_counter()
        try:
            response = client.models.generate_content(
                model=target_model,
                contents=user_prompt,
                config=config,
            )
            text = _extract_response_text(response, target_model)
            elapsed_s = time.perf_counter() - started
            logger.info(
                "Gemini generation completed in %.2fs (model=%s, attempt=%d, chars=%d)",
                elapsed_s,
                target_model,
                attempt,
                len(text),
            )
            return text

        except GeminiServiceError as exc:
            # Blocked/empty responses are non-retryable
            raise exc

        except errors.APIError as exc:
            error_code, user_msg, retryable = _classify_api_error(exc)
            logger.warning(
                "Gemini APIError (attempt=%d/%d, code=%s, http=%s, model=%s)",
                attempt,
                MAX_ATTEMPTS,
                error_code,
                getattr(exc, "code", None),
                target_model,
            )
            last_error = GeminiServiceError(error_code, user_msg)
            if not retryable or attempt == MAX_ATTEMPTS:
                raise last_error from exc

        except Exception as exc:
            is_timeout = _is_timeout_exception(exc)
            error_code = "timeout" if is_timeout else "network_error"
            user_msg = (
                "The AI service timed out while generating an answer. Please try again shortly or browse the HR Information Center."
                if is_timeout
                else "Unable to reach the AI service due to a network error. Please try again shortly or browse the HR Information Center."
            )
            logger.warning(
                "Gemini transport failure (attempt=%d/%d, code=%s, model=%s, type=%s)",
                attempt,
                MAX_ATTEMPTS,
                error_code,
                target_model,
                type(exc).__name__,
            )
            last_error = GeminiServiceError(error_code, user_msg)
            if attempt == MAX_ATTEMPTS:
                raise last_error from exc

        delay = (2 ** (attempt - 1)) + random.uniform(0.05, 0.35)
        time.sleep(delay)

    assert last_error is not None
    raise last_error
