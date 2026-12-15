import os
import json
import time
import urllib.request
import urllib.error
import logging
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

HOW_TO_SAY_NO_SYSTEM_INSTRUCTION = """You are "HowToSayNo AI", a specialized communication assistant that helps people politely, clearly, and diplomatically say "NO".

Return a JSON array with EXACTLY 2 distinct, ready-to-send refusal options tailored to the user's situation, recipient, and tone.
Each item in the array MUST have:
- "message": a short, natural, ready-to-send refusal message (1-3 sentences, no surrounding quotes, no prefixes).
- "badge": a 2-3 word style label ending without a colon (e.g., "Polite & Appreciative", "Warm & Considerate", "Direct & Clear", "Professional & Firm").
- "description": a single concise sentence explaining why that specific draft works.
"""


def _format_drafts(raw_text: str) -> str:
    """Parse JSON array of 2 drafts and convert to the ### / ||| format expected by the frontend."""
    try:
        parsed = json.loads(raw_text)
    except Exception:
        return raw_text.strip()

    if not isinstance(parsed, list):
        return raw_text.strip()

    blocks = []
    for item in parsed[:2]:
        if not isinstance(item, dict):
            continue
        message = str(item.get("message", "")).strip().strip('"')
        badge = str(item.get("badge", "Polite & Clear")).strip().rstrip(":")
        description = str(item.get("description", "")).strip()
        if not message:
            continue
        if description:
            blocks.append(f'"{message}"\n|||\n{badge}: {description}')
        else:
            blocks.append(f'"{message}"\n|||\n{badge}: Keeps the boundary clear and respectful.')

    if not blocks:
        return raw_text.strip()

    return "\n###\n".join(blocks)


def _call_gemini_model(model_name: str, api_key: str, prompt: str, timeout: int = 18) -> str:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
    headers = {"Content-Type": "application/json"}
    payload = json.dumps({
        "contents": [
            {
                "parts": [
                    {"text": prompt}
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 500,
            "responseMimeType": "application/json",
        },
    }).encode("utf-8")

    req = urllib.request.Request(url, data=payload, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=timeout) as response:
        res_body = json.loads(response.read().decode("utf-8"))

    candidates = res_body.get("candidates", [])
    if not candidates:
        raise HTTPException(status_code=502, detail="No response candidate returned from Gemini API")

    parts = candidates[0].get("content", {}).get("parts", [])
    if not parts:
        raise HTTPException(status_code=502, detail="Empty content parts returned from Gemini API")

    text = parts[0].get("text", "").strip()
    if not text:
        raise HTTPException(status_code=502, detail="Blank response text returned from Gemini API")

    return _format_drafts(text)


def generate_refusal(
    situation: str,
    recipient: str,
    tone: str,
    relationship: str = None,
    medium: str = None,
    words: str = None,
    goal: str = None,
    language: str = None,
    mode: str = None
) -> str:
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    if not gemini_api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is not configured on the server"
        )

    primary_model = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite").strip()
    fallback_env = os.getenv("GEMINI_FALLBACK_MODELS", "gemini-3.1-flash-lite,gemini-flash-lite-latest,gemini-3.5-flash-lite")
    candidates = [primary_model] + [m.strip() for m in fallback_env.split(",") if m.strip()]
    # Deduplicate while preserving order
    models = list(dict.fromkeys(candidates))

    prompt_details = [
        f"Situation: {situation}",
        f"Recipient: {recipient}",
        f"Tone: {tone}"
    ]
    if relationship:
        prompt_details.append(f"Relationship: {relationship}")
    if medium:
        prompt_details.append(f"Medium/Channel: {medium}")
    if words:
        prompt_details.append(f"Target Word Count / Length: {words}")
    if goal:
        prompt_details.append(f"Primary Goal: {goal}")
    if language:
        prompt_details.append(f"Language: {language}")
    if mode:
        prompt_details.append(f"Output Mode: {mode}")

    prompt = (
        f"{HOW_TO_SAY_NO_SYSTEM_INSTRUCTION}\n"
        f"INPUT PARAMETERS:\n" + "\n".join(prompt_details)
    )

    last_error = None
    for idx, model_name in enumerate(models):
        try:
            return _call_gemini_model(model_name, gemini_api_key, prompt, timeout=18)
        except urllib.error.HTTPError as e:
            error_detail = e.reason
            try:
                err_json = json.loads(e.read().decode("utf-8"))
                error_detail = err_json.get("error", {}).get("message", e.reason)
            except Exception:
                pass
            logger.warning(f"Gemini model {model_name} HTTPError {e.code}: {error_detail}")
            last_error = HTTPException(
                status_code=e.code if 400 <= e.code < 600 else 500,
                detail=f"Gemini API Error: {error_detail}"
            )
            # Fail over quickly on overload, rate limit, or unavailable model
            if e.code in (429, 503, 404) and idx < len(models) - 1:
                time.sleep(0.5)
                continue
            raise last_error
        except urllib.error.URLError as e:
            logger.warning(f"Gemini model {model_name} URLError: {e.reason}")
            last_error = HTTPException(status_code=504, detail=f"Gemini API request timed out: {e.reason}")
            if idx < len(models) - 1:
                time.sleep(0.5)
                continue
            raise last_error
        except HTTPException as e:
            last_error = e
            if idx < len(models) - 1:
                continue
            raise
        except Exception as e:
            logger.warning(f"Gemini model {model_name} failed: {str(e)}")
            last_error = HTTPException(status_code=500, detail=f"Failed to communicate with Gemini API: {str(e)}")
            if idx < len(models) - 1:
                continue
            raise last_error

    raise last_error or HTTPException(status_code=500, detail="Failed to generate refusal")
