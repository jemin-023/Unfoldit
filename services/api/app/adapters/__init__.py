from . import du, files, ons

READERS = {"ons": ons.read, "du": du.read, "files": files.read}
