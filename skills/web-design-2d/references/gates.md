# Release ledger

Use [report template](../assets/report.json). Record actual timestamp, revision, versions, authorized scope, route/state/width, command, local evidence, baseline change, exception and outstanding fixes for each decision. A **PASS** needs relevant observed evidence; **FAIL** contradicts a requirement; **BLOCKED** names a missing prerequisite; **NOT RUN** means unattempted; **N/A** needs a scoped rationale. Risk acceptance is a documented decision, not success. Use [tools](tools.md) for consolidation.

|Gate key|Required showing|
|---|---|
|scope|Brief → changed file/feature, real content, preserved behavior and exclusions.|
|system|Contract and rendered token/axis comparison across consumers.|
|layout|Geometry plus inspected matrix, media, overlays, working mobile header.|
|motion|Source and runtime, no fades, reversal, native scroll, reduced path.|
|function|Actual navigation, actions, forms, failures, persisted backend outcome where relevant.|
|access|Applicable AA review, automated results plus manual keyboard, focus, reflow, alternatives and contrast.|
|assets|Rights ledger, crop and resource success; no misleading claims.|
|performance|Environment, comparable measurements, field availability, caps and regression decisions.|
|scene|If applicable: views, interactions, hardware profile, recovery and resource lifetime.|
|wordpress|If applicable: real WP front/editor, roles, routes, update-safe changes and build.|
|security|Always baseline. Apps add threat model, data integrity, negative permissions, configuration and scan evidence.|
|operations|Project build/lint/test, safe config, change list, operator deploy, smoke and rollback instructions; state actual deployment status.|

**Blocking:** absent requirement, unusable critical journey or mobile navigation, severe clipping, integrity loss, failed build or exploitable critical/high exposure. **Major:** material usability, access, stability, cost or consistency regression. **Minor:** isolated low-impact polish. Prioritize by affected people. Fix blockers and material regressions, rerun the affected gate and shared paths; escalate unresolved risk with scope, safeguards, owner and review date. No release recommendation with known critical exposure.

For a tiny edit evaluate the changed path and shared consumers; justify unrelated N/A rows. For a whole site apply all relevant rows. Required failures or missing tests → **incomplete**, state exactly what ran instead, next action and owner. A local success never means production deployed.
