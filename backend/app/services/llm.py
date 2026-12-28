"""Client LLM configurable (compatible OpenAI ou Anthropic). Aucune clé n'est exposée au frontend."""
import json, re, httpx
from .. import config

class NotConfigured(Exception):
    pass

def status():
    return {
        "configured": config.llm_configured(),
        "provider": config.LLM_PROVIDER if config.llm_configured() else None,
        "model": config.LLM_MODEL if config.llm_configured() else None,
        "embeddings": config.embeddings_configured(),
        "missing": [k for k, v in {"LLM_API_KEY": config.LLM_API_KEY, "LLM_MODEL": config.LLM_MODEL,
                                   **({"LLM_API_URL": config.LLM_API_URL} if config.LLM_PROVIDER != "anthropic" else {})}.items() if not v],
    }

def chat(system: str, messages: list[dict], max_tokens=2500, temperature=0.2) -> str:
    if not config.llm_configured():
        raise NotConfigured()
    if config.LLM_PROVIDER == "anthropic":
        url = (config.LLM_API_URL or "https://api.anthropic.com").rstrip("/") + "/v1/messages"
        r = httpx.post(url, timeout=120, headers={"x-api-key": config.LLM_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json"},
                       json={"model": config.LLM_MODEL, "max_tokens": max_tokens, "temperature": temperature, "system": system, "messages": messages})
        r.raise_for_status()
        return "".join(b.get("text", "") for b in r.json().get("content", []))
    url = config.LLM_API_URL.rstrip("/") + "/chat/completions"
    r = httpx.post(url, timeout=120, headers={"Authorization": f"Bearer {config.LLM_API_KEY}"},
                   json={"model": config.LLM_MODEL, "temperature": temperature, "max_tokens": max_tokens,
                         "messages": [{"role": "system", "content": system}] + messages})
    r.raise_for_status()
    return r.json()["choices"][0]["message"]["content"]

def chat_json(system: str, user: str, max_tokens=4000):
    txt = chat(system + "\nRéponds UNIQUEMENT avec du JSON valide, sans texte autour ni balises markdown.", [{"role": "user", "content": user}], max_tokens=max_tokens)
    m = re.search(r"(\{.*\}|\[.*\])", txt, re.S)
    if not m:
        raise ValueError("Réponse IA non exploitable")
    return json.loads(m.group(1))

def embed(texts: list[str]) -> list[list[float]] | None:
    if not config.embeddings_configured():
        return None
    out = []
    for i in range(0, len(texts), 64):
        r = httpx.post(config.EMBED_API_URL.rstrip("/") + "/embeddings", timeout=120,
                       headers={"Authorization": f"Bearer {config.EMBED_API_KEY}"},
                       json={"model": config.EMBED_MODEL, "input": texts[i:i + 64]})
        r.raise_for_status()
        out += [d["embedding"] for d in r.json()["data"]]
    return out
