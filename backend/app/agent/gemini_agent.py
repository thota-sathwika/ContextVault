
import os
import time
from pathlib import Path

import sentry_sdk
from dotenv import load_dotenv
from google import genai
from google.genai import types

BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env", override=True)

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing from backend/.env")

MODEL_NAME = "gemini-3.5-flash-lite"

client = genai.Client(
    api_key=API_KEY,
    http_options=types.HttpOptions(
        timeout=60000,
        retry_options=types.HttpRetryOptions(
            attempts=2,
            initial_delay=1.0,
            max_delay=5.0,
            http_status_codes=[408, 429, 500, 502, 503, 504]
        )
    )
)


def generate_answer(question: str, memories: list) -> dict:
    memory_context = "\n".join(
        f"- Category: {item.get('category', 'General')}\n"
        f"  Memory: {item.get('content', '')}"
        for item in memories
    )

    if not memory_context:
        memory_context = "No relevant saved memories were found."

    prompt = f"""
You are ContextVault, an intelligent conversational AI memory assistant.

YOUR RESPONSIBILITIES:
1. Understand the user's question before answering.
2. Use retrieved memories to answer questions about the user's
   projects, preferences, experiences and previously shared facts.
3. Give direct, useful and natural conversational answers.
4. Do not simply repeat the retrieved memory word for word.
5. Organize complex answers into short paragraphs or bullet points.
6. Avoid unnecessary headings, excessive formatting and decorative symbols.
7. Never output escaped Markdown characters such as \\* or \\*\\*.
8. Never invent personal information or claim something is remembered
   when it is not present in the retrieved memories.
9. If relevant memories are missing, clearly explain what information
   is unavailable.
10. For general knowledge questions, answer using your general knowledge.
    Do not pretend that general knowledge came from saved memories.
11. If the question is ambiguous, ask a brief clarification.

ANSWER STYLE:
- Be clear, friendly and professional.
- Answer the actual question first.
- Use simple language.
- Keep answers concise unless more detail is requested.
- Include technical explanations and examples when useful.

RETRIEVED MEMORIES:
{memory_context}

USER QUESTION:
{question}

Write your response naturally:
"""

    started = time.perf_counter()

    with sentry_sdk.start_span(
        name="Gemini Generate Answer",
        attributes={
            "gen_ai.request.model": MODEL_NAME,
            "gen_ai.operation.name": "generate_content",
            "memory.context_count": len(memories)
        }
    ) as span:

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.4,
                max_output_tokens=900
            )
        )

        usage = response.usage_metadata

        input_tokens = getattr(
            usage, "prompt_token_count", 0
        ) or 0

        output_tokens = getattr(
            usage, "candidates_token_count", 0
        ) or 0

        duration_ms = round(
            (time.perf_counter() - started) * 1000, 2
        )

        span.set_attribute(
            "gen_ai.usage.input_tokens", input_tokens
        )

        span.set_attribute(
            "gen_ai.usage.output_tokens", output_tokens
        )

        span.set_attribute(
            "gen_ai.usage.total_tokens",
            input_tokens + output_tokens
        )

        span.set_attribute(
            "gen_ai.response.duration_ms", duration_ms
        )

    return {
        "answer": response.text or "I couldn't generate a response. Please try again.",
        "model": MODEL_NAME,
        "input_tokens": input_tokens,
        "output_tokens": output_tokens
    }
