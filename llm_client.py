import os
import httpx
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI

load_dotenv()

# Lab environment uses an internal CA — disable SSL verification for the httpx transport
_HTTP_CLIENT = httpx.Client(verify=False)

_client: ChatOpenAI | None = None


def get_llm(temperature: float = 0.1) -> ChatOpenAI:
    global _client
    if _client is None:
        _client = _make_llm(temperature)
    return _client


def get_llm_fresh(temperature: float = 0.1) -> ChatOpenAI:
    return _make_llm(temperature)


def _make_llm(temperature: float) -> ChatOpenAI:
    base_url = os.getenv(
        "LITELLM_BASE_URL",
        "https://genailab.tcs.in/litellm/openai/deployments/genailab-maas-gpt-4o",
    )
    return ChatOpenAI(
        base_url=base_url,
        api_key=os.getenv("LITELLM_API_KEY", "dummy"),
        model=os.getenv("MODEL_NAME", "genailab-maas-gpt-4o"),
        temperature=temperature,
        max_tokens=2048,
        timeout=60,
        http_client=_HTTP_CLIENT,
    )
