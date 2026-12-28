"""Helpers pour décrire le contenu pédagogique de façon compacte.

origin : 'course'  = reformulation/extrait fidèle des supports du professeur (page citée)
         'derived' = question rédigée à partir d'un passage précis du cours (à valider par l'admin)
         'external'= complément hors cours (toujours étiqueté)
"""
def S(title, pts, src, defs=None, table=None, note=None):
    return {"title": title, "points": pts, "src": src, "defs": defs or [], "table": table, "note": note}

def D(term, definition, src=None):
    return {"term": term, "def": definition, "src": src}

def Q(prompt, options, answer, expl, src, diff="medium", t="single", origin="derived", image=None):
    """t: single | multi | tf | fill | match | open | image"""
    return {"type": t, "prompt": prompt, "options": options, "answer": answer,
            "explanation": expl, "src": src, "difficulty": diff, "origin": origin, "image": image}

def single(prompt, opts, correct, expl, src, diff="medium", origin="derived"):
    return Q(prompt, opts, opts.index(correct), expl, src, diff, "single", origin)

def multi(prompt, opts, corrects, expl, src, diff="medium", origin="derived"):
    return Q(prompt, opts, sorted(opts.index(c) for c in corrects), expl, src, diff, "multi", origin)

def tf(statement, value, expl, src, diff="easy", origin="derived"):
    return Q(statement, ["Vrai", "Faux"], bool(value), expl, src, diff, "tf", origin)

def fill(prompt, accepted, expl, src, diff="medium", origin="derived"):
    return Q(prompt, None, accepted if isinstance(accepted, list) else [accepted], expl, src, diff, "fill", origin)

def match(prompt, pairs, expl, src, diff="medium", origin="derived"):
    return Q(prompt, pairs, pairs, expl, src, diff, "match", origin)

def openq(prompt, model, expl, src, diff="medium", origin="derived"):
    return Q(prompt, None, model, expl, src, diff, "open", origin)

def F(front, back, src):
    return {"front": front, "back": back, "src": src}

def CH(id, title, src, summary, sections, questions=None, cards=None, status="published", note=None, images=None):
    return {"id": id, "title": title, "src": src, "summary": summary, "sections": sections,
            "questions": questions or [], "cards": cards or [], "status": status, "note": note, "images": images or []}
