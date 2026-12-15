# Scene procedure

Write the spatial question: “Where does the latch sit when closed?” needs inspection; “Which plan should I buy?” rarely does. Decide by required viewpoint, actual runtime, maintainers, payload and target hardware:

|Need|Smallest path|Tradeoff / exit|
|---|---|---|
|Surface depth|CSS perspective on a child|Not geometry; retain flat path.|
|Explanation with fixed projection|SVG or Canvas 2D plus DOM list|Canvas pixels don't expose structure.|
|Fixed high-fidelity views|Responsive stills, indexed frames or seekable video|Budget decoded memory/seek lag; no free orbit.|
|Real rotation, picking, changing view|Supported engine such as Three.js or a small native WebGL module|Test capability and shader compilation; fall back explicitly.|
|Scene tied to React state|Consider React Three Fiber only if installed React, renderer and peers match and declarative integration saves complexity.|Don't add React just to power a WordPress block.|
|Compute-heavy advanced path|Only use WebGPU with verified engine support, actual adapter/device creation and tested WebGL/static path.|API presence alone doesn't establish usable resources.|

1. Map scene boxes and DOM content on narrow and wide grids. Establish a world rule: e.g. ivory folded paper, directional amber key, matte shadows, horizon level, quarter turns about a common pivot. Mark actions, protected text bounds and representative poster for each. Pick [source geometry](models.md) and write [budgets](render.md) first.
2. Build semantic alternatives with view captions, direct selection and product actions. For decorative canvas hide from AT. For inspection label the region and expose equivalent HTML state, keyboard and touch controls. Preserve copy on fetch failure.
3. Prove one poster → load → visible frame → interaction → cleanup cycle on real hardware where available. Wire [camera](camera.md) inputs to a single state, isolate animation from UI updates and scope assets by route. Confirm lost context and retry.
4. Expand immersive work deliberately. Example: overview of assembled object, chapter isolating a hinge with annotation, exploded stack comparing parts, final material selector against the same light. Reuse geometry but vary focus and tasks. No unrelated particle wallpaper. Schedule one shared canvas or visible scissored subviews; clear depth and convert DOM rectangles to drawing-buffer coordinates per view. Cap simultaneous live scenes.
5. Compare scene stages, silhouettes, exposure and focus to the DOM equivalent; exercise weak tier, touch scroll, route changes and reduced motion. Include [render evidence](review.md). No promise of full GPU experience on blocked devices.
