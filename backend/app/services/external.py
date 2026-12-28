"""Compléments externes : PubMed (API publique NCBI E-utilities). Aucune référence n'est inventée :
seuls les articles réellement renvoyés par PubMed sont présentés, avec lien et date de consultation."""
import httpx
from datetime import date

def pubmed(query: str, n=4):
    try:
        r = httpx.get("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi", timeout=15,
                      params={"db": "pubmed", "term": query, "retmax": n, "retmode": "json", "sort": "relevance"})
        ids = r.json()["esearchresult"]["idlist"]
        if not ids:
            return {"ok": True, "items": []}
        s = httpx.get("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi", timeout=15,
                      params={"db": "pubmed", "id": ",".join(ids), "retmode": "json"}).json()["result"]
        items = []
        for i in ids:
            d = s.get(i, {})
            items.append({"title": d.get("title", ""), "authors": ", ".join(a["name"] for a in d.get("authors", [])[:3]),
                          "journal": d.get("fulljournalname", ""), "year": (d.get("pubdate") or "")[:4],
                          "url": f"https://pubmed.ncbi.nlm.nih.gov/{i}/", "pmid": i, "accessed": date.today().isoformat(), "source": "PubMed"})
        return {"ok": True, "items": items}
    except Exception as e:
        return {"ok": False, "items": [], "error": f"PubMed injoignable depuis le serveur ({type(e).__name__})."}
