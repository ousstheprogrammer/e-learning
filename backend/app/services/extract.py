"""Extraction de texte : PDF, DOCX, PPTX, images (OCR Tesseract si disponible).
Les pages scannées (peu/pas de texte) sont détectées et passées en OCR ; si l'OCR est indisponible, elles sont signalées."""
import io, re, shutil, subprocess, tempfile
from pathlib import Path

HAS_TESS = shutil.which("tesseract") is not None
HAS_PDFTOPPM = shutil.which("pdftoppm") is not None
MIN_CHARS = 60

def _clean(t: str) -> str:
    t = t.replace("\x00", " ")
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r"\n{3,}", "\n\n", t)
    return t.strip()

def _ocr_image_bytes(data: bytes, langs="fra+eng+ara") -> str:
    if not HAS_TESS:
        return ""
    with tempfile.TemporaryDirectory() as d:
        p = Path(d) / "in.png"
        p.write_bytes(data)
        lang = langs
        try:
            avail = subprocess.run(["tesseract", "--list-langs"], capture_output=True, text=True).stdout
            lang = "+".join(l for l in langs.split("+") if l in avail) or "eng"
        except Exception:
            lang = "eng"
        r = subprocess.run(["tesseract", str(p), "stdout", "-l", lang], capture_output=True, text=True, timeout=120)
        return r.stdout

def _ocr_pdf_page(path: Path, page: int) -> str:
    if not (HAS_TESS and HAS_PDFTOPPM):
        return ""
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["pdftoppm", "-r", "200", "-f", str(page), "-l", str(page), "-png", str(path), f"{d}/p"], check=False, timeout=120)
        imgs = sorted(Path(d).glob("p*.png"))
        return _ocr_image_bytes(imgs[0].read_bytes()) if imgs else ""

def extract_pdf(path: Path):
    import pdfplumber
    pages, warnings, ocr = [], [], 0
    with pdfplumber.open(str(path)) as pdf:
        for i, pg in enumerate(pdf.pages, 1):
            try:  # retire les filigranes en diagonale (caractères pivotés)
                f = pg.filter(lambda o: o.get("object_type") != "char" or abs(o["matrix"][1]) < 1e-3)
                t = f.extract_text() or ""
            except Exception:
                t = pg.extract_text() or ""
            t = _clean(t)
            if len(t) < MIN_CHARS:
                o = _clean(_ocr_pdf_page(path, i))
                if len(o) > len(t):
                    t = o; ocr += 1
                elif len(t) < MIN_CHARS:
                    warnings.append(f"Page {i} : peu ou pas de texte{' (OCR indisponible)' if not HAS_TESS else ''} — probablement une image.")
            pages.append(t)
    return pages, warnings, ocr

def extract_docx(path: Path):
    import docx
    d = docx.Document(str(path))
    parts = [p.text for p in d.paragraphs if p.text.strip()]
    for tb in d.tables:
        for row in tb.rows:
            parts.append(" | ".join(c.text.strip() for c in row.cells))
    text = _clean("\n".join(parts))
    # découpage en pseudo-pages de ~3000 caractères
    pages = [text[i:i + 3000] for i in range(0, len(text), 3000)] or [""]
    return pages, ([] if text else ["Document vide ou sans texte."]), 0

def extract_pptx(path: Path):
    from pptx import Presentation
    from pptx.util import Emu
    prs = Presentation(str(path))
    pages, warnings, ocr = [], [], 0
    for i, s in enumerate(prs.slides, 1):
        txt, imgs = [], []
        def walk(shapes):
            for sh in shapes:
                if sh.shape_type == 6:
                    walk(sh.shapes)
                if getattr(sh, "has_text_frame", False) and sh.has_text_frame and sh.text_frame.text.strip():
                    txt.append(sh.text_frame.text.strip())
                if getattr(sh, "has_table", False) and sh.has_table:
                    for r in sh.table.rows:
                        txt.append(" | ".join(c.text for c in r.cells))
                if sh.shape_type == 13 or hasattr(sh, "image"):
                    try:
                        imgs.append(sh.image.blob)
                    except Exception:
                        pass
        walk(s.shapes)
        t = _clean("\n".join(txt))
        if len(t) < MIN_CHARS and imgs:
            o = _clean("\n".join(_ocr_image_bytes(b) for b in imgs[:4]))
            if len(o) > len(t):
                t = (t + "\n" + o).strip(); ocr += 1
        if len(t) < MIN_CHARS:
            warnings.append(f"Diapo {i} : peu ou pas de texte exploitable (schéma/image).")
        try:
            notes = s.notes_slide.notes_text_frame.text.strip() if s.has_notes_slide else ""
            if notes:
                t += "\n[Notes] " + notes
        except Exception:
            pass
        pages.append(t)
    return pages, warnings, ocr

def extract_image(path: Path):
    t = _clean(_ocr_image_bytes(path.read_bytes()))
    w = [] if t else ["Aucun texte détecté" + ("" if HAS_TESS else " (OCR Tesseract non installé sur le serveur)") + "."]
    return [t], w, 1 if t else 0

def extract(path: Path, filename: str):
    ext = filename.lower().rsplit(".", 1)[-1]
    if ext == "pdf": return extract_pdf(path)
    if ext == "docx": return extract_docx(path)
    if ext == "pptx": return extract_pptx(path)
    if ext in ("png", "jpg", "jpeg", "webp", "bmp", "tif", "tiff"): return extract_image(path)
    if ext in ("txt", "md"):
        t = _clean(path.read_text(errors="ignore")); return [t[i:i + 3000] for i in range(0, len(t), 3000)] or [""], [], 0
    raise ValueError("Format non pris en charge (PDF, DOCX, PPTX, images, TXT/MD).")

def chunk_pages(pages, max_chars=1100, overlap=150):
    out = []
    for pno, text in enumerate(pages, 1):
        if not text.strip():
            continue
        paras = [p.strip() for p in re.split(r"\n{1,}", text) if p.strip()]
        buf = ""
        for p in paras:
            if len(buf) + len(p) + 1 <= max_chars:
                buf = (buf + "\n" + p).strip()
            else:
                if buf: out.append((pno, buf))
                buf = (buf[-overlap:] + "\n" + p).strip() if buf and len(p) < max_chars else p[:max_chars]
        if buf: out.append((pno, buf))
    return out
