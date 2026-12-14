# Charts

The agent makes every chart in the deck itself, from the notebook's data. It does not
reuse the notebook's own figures, and it never edits or runs the author's notebook in
place.

## Decide what to chart

The agent decides which analyses and charts the deck needs. It bases the choice on:

- the notebook: what it computes, which cells carry the evidence, and which figures the
  author drew
- the context: `open-01` to `open-04`, the decision asked, and the agreed alternatives
- the topic module, and its required analysis
- the template slides selected in step 4

Each chart answers one question the narrative raises. One example is "is the swap-out
segment loss-making against the rest of the book?". Do not chart something because the
notebook happens to plot it.

Record the chart plan in the build log before building any chart: the slide, the
question it answers, the chart type, the data source, and the notebook cells it rests
on. Report it to the user together with the build.

## Get the data

**Primary: reproduce the data.** Write a script, `$W/charts.py`, that loads the data
and recomputes the figures the chart needs. Lift the loading, filtering, and
segmentation code from the notebook cells it rests on, and cite each cell ID in a
comment above the code taken from it. Run it from the project venv. This gives the
chart full series, where the notebook may have printed only a summary.

- **Follow the machine's resource rules.** Check the load first, wrap the run in
  `timeout`, cap workers with `get_recommended_cores_amount`, and never submit Slurm
  jobs. Clean up any leftover processes afterwards.
- **Reconcile before charting.** Every recomputed figure that the notebook also printed
  must match the notebook's value to the precision it was printed at. A mismatch stops
  the chart. Report the figure, both values, and the cell. Do not chart a series the
  notebook disagrees with.
- **Stale or sample outputs** (`SAMPLE=True`, a source cell that disagrees with its
  printed config) cannot reconcile anything. Say so, and ask the author whether the
  reproduced full run is the one to trust.

**Fallback: the printed tables.** If the data cannot be reproduced, chart from the
tables the notebook printed. That covers:

- no access to the data
- a run too heavy for the machine
- a dependency that fails to import
- a run that times out

`index_notebook.py` stores every HTML table output with its header and rows under each
cell's `tables` key. Each point then traces directly to a cell ID. Using the fallback
is a compromise: log it, with the reason the primary route failed.

## PEB heatmaps

Every PEB heatmap is drawn by the datascience code in `bbt/reporters/core/peb_reporter.py`
(in the datascience checkout). Do not hand-roll a look-alike. There are two entry points:

- **`PebIssuedReporter.plot`**, the method on the reporter the notebook built. Use it when
  the notebook's reporter can be rebuilt, so the bins, assumptions, and summary are the
  notebook's own.
- **`heatmap_plot`**, the module-level function `plot` calls internally. Use it only when
  you already have a summary frame and cannot rebuild the reporter. It needs:
  - the `x` and `y` columns, named as the bins
  - `irr` or `interpolated_irr`
  - `annot_col`, the text printed in each cell (`PebIssuedReporter.plot` builds it when it
    is missing)

  ```python
  from bbt.reporters.core.peb_reporter import heatmap_plot

  grid = heatmap_plot(
      summary, x="<x bin column>", y="<y bin column>", aspect=2, height=10,
      title="<human-readable title>", return_facetgrid=True,
  )
  ```

**Colour scale is fixed.** `heatmap_plot` passes `vmin=0`, `center=7`, `vmax=14` to the
plotting code. Values outside that range saturate. If a topic's IRR does not fit, report it
as a deviation and ask. Do not change the scale silently.

**Style reference: slide 10 of the brand template** (`1wA4O7HuxvNpyztpjs0D95i-zjjiZTb8sTefxZ2vmVmI`)
holds a mock heatmap as the target look. Match its title, axes, cell annotations, and colour
bar. Its values are placeholders, not data. Never copy them into a deck, and never trace them
to a notebook cell.

- Rebuild the reporter from the notebook cell that ran it: the same `dfr` population,
  `x_axis`, `y_axis`, `graph_col_bin`, `graph_row_bin`, assumptions, and `irr_use_g2n`.
  The `bbt-peb-reporter` skill in the datascience checkout covers the constructor.
- Pass `return_facetgrid=True`. Without it, `plot` calls `plt.show()` and nothing is
  returned to save.
- Pass `summarized_df` from `get_summarized_df()`, so the values on the heatmap are the
  same frame you reconcile against the notebook.
- `extra_bins` and `summarized_drop_redundant_index_level` are not supported by `plot`.
  If the notebook's reporter used them, rebuild the binning without them, or fall back
  to a table.

```python
rep = PebIssuedReporter(dfr=dfr, x_axis=..., y_axis=..., assumptions=...)  # from cell <id>
summary = rep.get_summarized_df()
grid = rep.plot(summarized_df=summary, title="<human-readable title>", return_facetgrid=True)
grid.figure.savefig(f"{W}/charts/<slide>-<name>.png", dpi=200, bbox_inches="tight")
```

## Output

- PNG, written to `$W/charts/<slide-number>-<short-name>.png`, at 200 dpi.
- Every chart meets the chart rules in [data-presentation.md](data-presentation.md) and
  the palette in [branding.md](branding.md). Set Poppins through matplotlib's
  `rcParams` before plotting. For heatmaps from either entry point, restyle the titles,
  labels, and annotations on the returned grid.
- Labels say Best Egg, never Marlette, and carry no snake_case field names.

## Trace

Each chart gets one row in the chart trace in
[build-log-template.md](build-log-template.md).

A number written on a chart — a data label, a title, an annotation — is placed like any
other number and goes into the number trace as well.
