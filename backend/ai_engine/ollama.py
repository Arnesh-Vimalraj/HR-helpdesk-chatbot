import logging
import httpx

from config import settings

logger = logging.getLogger(__name__)


class OllamaUnavailableError(Exception):
    """Raised when Ollama cannot be reached, times out, or returns an unexpected error."""


def generate_ollama_answer(system_prompt: str, user_prompt: str) -> str:
    """Send prompts to the local Ollama /api/chat endpoint using the configured model."""
    url = f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/chat"
    payload = {
        "model": settings.OLLAMA_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "stream": False,
        "think": False,
        "options": {
            "temperature": 0.1,
        },
    }

    try:
        with httpx.Client(timeout=float(settings.OLLAMA_TIMEOUT_SECONDS)) as client:
            response = client.post(url, json=payload)
            response.raise_for_status()
            data = response.json()
    except httpx.ConnectError as exc:
        logger.warning("Ollama connection failed: %s", exc)
        raise OllamaUnavailableError(
            "The AI service is currently unavailable. Please try again shortly or browse the HR Information Center."
        ) from exc
    except httpx.TimeoutException as exc:
        logger.warning("Ollama request timed out after %ss", settings.OLLAMA_TIMEOUT_SECONDS)
        raise OllamaUnavailableError(
            "The AI service took too long to respond. Please try again shortly or contact HR support."
        ) from exc
    except (httpx.HTTPError, ValueError) as exc:
        logger.warning("Ollama HTTP/parse error: %s", exc)
        raise OllamaUnavailableError(
            "The AI service encountered a temporary error. Please refer to the HR Information Center or contact HR."
        ) from exc

    message = data.get("message") or {}
    content = (message.get("content") or "").strip()
    if not content:
        raise OllamaUnavailableError(
            "The AI service returned an empty response. Please try rephrasing your question."
        )
    return content
