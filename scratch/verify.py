import os

project_dir = "/Users/huynhquochuy/.gemini/antigravity-ide/scratch/contractguard-ai"
html_path = os.path.join(project_dir, "index.html")
css_path = os.path.join(project_dir, "css/style.css")

print("--- VERIFYING INDEX.HTML ---")
with open(html_path, "r", encoding="utf-8") as f:
    html_content = f.read()

if "class=\"dashboard-top-row\"" in html_content:
    print("[PASS] found 'class=\"dashboard-top-row\"' in index.html")
else:
    print("[FAIL] 'class=\"dashboard-top-row\"' not found in index.html")

print("\n--- VERIFYING STYLE.CSS ---")
with open(css_path, "r", encoding="utf-8") as f:
    css_content = f.read()

if ".dashboard-top-row" in css_content:
    print("[PASS] found '.dashboard-top-row' in style.css")
else:
    print("[FAIL] '.dashboard-top-row' not found in style.css")

if ".risk-list { display: flex; flex-direction: column; gap: 0.6rem; overflow-y: auto; max-height: 520px; padding-right: 2px; }" in css_content:
    print("[PASS] .risk-list max-height is set to 520px (matching doc-viewer for symmetry)")
else:
    print("[FAIL] .risk-list max-height is NOT set to 520px")

if "[data-theme=\"light\"] .form-input" in css_content:
    print("[PASS] found light mode overrides for '.form-input'")
else:
    print("[FAIL] light mode overrides for '.form-input' not found")

if "--primary-light: #4338CA;" in css_content:
    print("[PASS] found high-contrast variables for light mode")
else:
    print("[FAIL] high-contrast variables for light mode not found")

print("\n--- ALL TESTS COMPLETED ---")
