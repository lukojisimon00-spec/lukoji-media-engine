"""Règle de licence commune : seulement domaine public, CC0, CC BY, CC BY-SA. Jamais NC (pas d'usage commercial) ni ND."""
import re


def propre(s):
    return re.sub(r"<[^>]+>", "", s or "").strip()


def ok(lic):
    l = (lic or "").lower()
    morceaux = re.split(r"[\s\-_/]+", l)
    if "nc" in morceaux or "nd" in morceaux or "non-commercial" in l or "noncommercial" in l or "noderiv" in l:
        return False
    return l.startswith(("public domain", "pd", "cc0", "cc by", "cc-by")) or "domaine public" in l
