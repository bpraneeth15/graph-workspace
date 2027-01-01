# Learning Lab
This DCS691 extension to the original Graph Workspace adds six lessons, parameter fitting, residuals, five model metrics, a rotating loss surface, batch gradient descent, a fixed holdout, local knowledge checks, JSON and print export. The original editor remains available from Graph editor or #editor. Plot two or more points there and reopen Learning Lab to use them. All plots are pooled. No data is sent to a model service.

Run npm ci, npm run dev, and npm run build. Run node check.mjs with Node 24 for math tests. Run node offline.mjs for a standalone file in the parent directory.

The linear model optimizes MSE for standardized X and raw Y. Standardization uses training rows only. The loss equals minimum MSE plus squared distance from the optimum in standardized coefficient space when X varies. The surface rescales to fit the trajectory. Raw slope and intercept are converted back for prediction. Holdout uses every fifth row, which can introduce ordering bias. Changing data resets the run. Model metrics are descriptive. Quiz state records most recent answers on this browser, not measured learning gains.

Data are in src/data.json with attribution links. The ten practice observations are synthetic. Iris and diabetes are selected columns from scikit-learn. California uses the first 14 rows only. AP CS Principles uses College Board global score count tables for 2023, 2024 and 2025, one row per score. Do not infer individual outcomes or causation.

