#!/usr/bin/env python3
"""Index a Jupyter notebook so every number in a deck can be traced back to a cell.

    python3 index_notebook.py <notebook.ipynb> --out notebook_index.json

Writes a JSON index of every executed code cell, the numeric values its outputs
carry, and any tables it produced, with their header and rows so a chart can be
built from them. Standard library only; the notebook is never executed.

The index is the trace source for the build log. A value that is not in it did not
come from the notebook, and belongs to a different source (or to nowhere, which is
the thing this is meant to catch).
"""

import argparse
import hashlib
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

# Matches numbers a reader would recognise on a slide: optional sign, thousands
# separators, decimals, optional %/currency. Deliberately not scientific notation —
# those are intermediates, not slide values.
NUMBER_RE = re.compile(
    r"""(?<![\w.])            # not mid-identifier
        (?P<sign>[-+])?
        (?P<currency>\$)?
        (?P<value>\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+|\d+)
        (?P<unit>%|\s?(?:bps|pp|MM|M|K)\b)?
    """,
    re.VERBOSE,
)

# Numbers too common to be meaningful as traceable slide values on their own.
NOISE = {"0", "1", "2", "100"}


def cell_id(cell, index):
    """Stable identifier for a cell: its own id when nbformat 4.5+, else a hash."""
    if cell.get("id"):
        return str(cell["id"])
    source = "".join(cell.get("source", []))
    digest = hashlib.sha1(source.encode("utf-8")).hexdigest()[:10]
    return f"cell{index:03d}-{digest}"


def text_of(payload):
    """Notebook text fields are either a string or a list of lines."""
    if isinstance(payload, list):
        return "".join(payload)
    if isinstance(payload, str):
        return payload
    return ""


def output_texts(output):
    """Every human-readable text an output carries, with its mime type."""
    kind = output.get("output_type")
    texts = []

    if kind == "stream":
        texts.append(("stream", text_of(output.get("text"))))
    elif kind in ("execute_result", "display_data"):
        data = output.get("data", {})
        for mime in ("text/plain", "text/html", "text/markdown", "text/latex"):
            if mime in data:
                texts.append((mime, text_of(data[mime])))
    elif kind == "error":
        trace = "\n".join(output.get("traceback", []))
        texts.append(("error", trace))

    return [(mime, body) for mime, body in texts if body.strip()]


def numbers_in(text):
    """Distinct numeric values in a block of text, in order of first appearance."""
    found = []
    seen = set()

    for match in NUMBER_RE.finditer(text):
        raw = match.group(0).strip()
        value = match.group("value").replace(",", "")

        if value in NOISE and not match.group("unit") and not match.group("currency"):
            continue

        try:
            numeric = float(value)
        except ValueError:
            continue

        if match.group("sign") == "-":
            numeric = -numeric

        key = (raw, numeric)
        if key in seen:
            continue
        seen.add(key)

        unit = (match.group("unit") or "").strip()
        if match.group("currency"):
            unit = f"${unit}".strip()

        found.append({"text": raw, "value": numeric, "unit": unit or None})

    return found


def has_table(texts):
    """True when an output looks like a rendered DataFrame or a text table."""
    for mime, body in texts:
        if mime == "text/html" and "<table" in body.lower():
            return True
        lines = [line for line in body.splitlines() if line.strip()]
        if len(lines) >= 3 and sum(1 for line in lines if re.search(r"\s{2,}\S", line)) >= 3:
            return True
    return False


class _TableParser(HTMLParser):
    """Collects the rows of every <table> in an HTML output, as lists of cell text."""

    def __init__(self):
        super().__init__()
        self.tables = []
        self._row = None
        self._cell = None

    def handle_starttag(self, tag, attrs):
        if tag == "table":
            self.tables.append([])
        elif tag == "tr" and self.tables:
            self._row = []
        elif tag in ("td", "th") and self._row is not None:
            self._cell = []

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self._cell is not None:
            self._row.append(" ".join("".join(self._cell).split()))
            self._cell = None
        elif tag == "tr" and self._row is not None:
            if any(self._row):
                self.tables[-1].append(self._row)
            self._row = None

    def handle_data(self, data):
        if self._cell is not None:
            self._cell.append(data)


def tables_in(texts):
    """Every HTML table in an output as {header, rows}. The first row is the header."""
    found = []
    for mime, body in texts:
        if mime != "text/html" or "<table" not in body.lower():
            continue
        parser = _TableParser()
        parser.feed(body)
        for rows in parser.tables:
            if rows:
                found.append({"header": rows[0], "rows": rows[1:]})
    return found


def index_notebook(path):
    with open(path, encoding="utf-8") as handle:
        notebook = json.load(handle)

    cells = notebook.get("cells", [])
    entries = []
    unexecuted = 0
    total_values = 0

    for position, cell in enumerate(cells):
        if cell.get("cell_type") != "code":
            continue

        source = text_of(cell.get("source"))
        if not source.strip():
            continue

        outputs = cell.get("outputs") or []
        if not outputs:
            unexecuted += 1

        collected = []
        kinds = []
        tables = []
        tabular = False
        errored = False

        for output in outputs:
            # Figures carry a text/plain repr too, so record images before the text.
            kinds.extend(mime for mime in output.get("data", {}) if mime.startswith("image/"))

            texts = output_texts(output)
            if not texts:
                continue

            if any(mime == "error" for mime, _ in texts):
                errored = True

            tabular = tabular or has_table(texts)
            tables.extend(tables_in(texts))
            for mime, body in texts:
                kinds.append(mime)
                collected.extend(numbers_in(body))

        # Dedupe across outputs while preserving order.
        values = []
        seen = set()
        for item in collected:
            key = (item["text"], item["value"])
            if key not in seen:
                seen.add(key)
                values.append(item)

        total_values += len(values)

        entries.append(
            {
                "cellId": cell_id(cell, position),
                "position": position,
                "executionCount": cell.get("execution_count"),
                "executed": bool(outputs),
                "errored": errored,
                "hasTable": tabular,
                "outputTypes": sorted(set(kinds)),
                "source": source,
                "values": values,
                "tables": tables,
            }
        )

    return {
        "notebook": str(path),
        "nbformat": f"{notebook.get('nbformat')}.{notebook.get('nbformat_minor')}",
        "kernel": notebook.get("metadata", {}).get("kernelspec", {}).get("name"),
        "summary": {
            "codeCells": len(entries),
            "executedCells": sum(1 for entry in entries if entry["executed"]),
            "unexecutedCells": unexecuted,
            "cellsWithErrors": sum(1 for entry in entries if entry["errored"]),
            "cellsWithTables": sum(1 for entry in entries if entry["hasTable"]),
            "traceableValues": total_values,
        },
        "cells": entries,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("notebook", type=Path)
    parser.add_argument("--out", type=Path, default=Path("notebook_index.json"))
    args = parser.parse_args()

    if not args.notebook.exists():
        sys.exit(f"error: no such notebook: {args.notebook}")

    try:
        index = index_notebook(args.notebook)
    except json.JSONDecodeError as exc:
        sys.exit(f"error: {args.notebook} is not valid JSON ({exc})")

    args.out.parent.mkdir(parents=True, exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as handle:
        json.dump(index, handle, indent=2)
        handle.write("\n")

    summary = index["summary"]
    print(f"wrote {args.out}")
    print(
        f"  {summary['codeCells']} code cells, "
        f"{summary['executedCells']} executed, "
        f"{summary['traceableValues']} traceable values, "
        f"{summary['cellsWithTables']} with tables"
    )

    if summary["executedCells"] == 0:
        sys.exit("error: no executed cells — this notebook has no numbers to trace to")
    if summary["unexecutedCells"]:
        print(f"  warning: {summary['unexecutedCells']} code cells have no output")
    if summary["cellsWithErrors"]:
        print(f"  warning: {summary['cellsWithErrors']} cells ended in an error")


if __name__ == "__main__":
    main()
