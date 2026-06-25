/**
 * ContractGuard AI – Document Renderer v1.0
 * Renders PDF and DOCX files with risk clause highlights overlaid.
 *
 * Dependencies (loaded via CDN in index.html):
 *   • PDF.js  (pdfjsLib global)
 *   • mammoth.js (mammoth global)
 */

const DocRenderer = (() => {
  // ── State ────────────────────────────────────────────────
  let _pdfDoc       = null;   // PDF.js PDFDocumentProxy
  let _currentFile  = null;   // File object (PDF or DOCX)
  let _mammothHtml  = null;   // Rendered DOCX HTML string
  let _risks        = [];     // Risk array from AI analysis
  let _renderMode   = "text"; // "pdf" | "docx" | "text"
  let _container    = null;   // DOM element to render into
  let _pageCount    = 0;
  let _renderScale  = 1.5;

  // ── Public API ───────────────────────────────────────────

  /** Call once to wire up the renderer to a container element */
  function init(containerEl) {
    _container = containerEl;
  }

  /** Store the uploaded file for later rendering */
  function setFile(file) {
    _currentFile = file;
    _pdfDoc      = null;
    _mammothHtml = null;
    if (file.type === "application/pdf") {
      _renderMode = "pdf";
    } else if (
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      file.name.toLowerCase().endsWith(".docx")
    ) {
      _renderMode = "docx";
    } else {
      _renderMode = "text";
    }
  }

  /** Returns true if we have a renderable file (PDF or DOCX) */
  function hasNativeDocument() {
    return _renderMode === "pdf" || _renderMode === "docx";
  }

  function getRenderMode() { return _renderMode; }

  /**
   * Render the document with risk highlights.
   * Called after AI analysis returns results.
   */
  async function renderWithHighlights(risks) {
    _risks = risks || [];
    if (!_container) return;
    if (!_currentFile) return;

    if (_renderMode === "pdf") {
      await renderPDF();
    } else if (_renderMode === "docx") {
      await renderDocx();
    }
  }

  /** Clear state on reset */
  function reset() {
    _pdfDoc = null;
    _currentFile = null;
    _mammothHtml = null;
    _risks = [];
    _renderMode = "text";
    if (_container) _container.innerHTML = "";
  }

  // ── PDF Rendering ─────────────────────────────────────────

  async function renderPDF() {
    if (!window.pdfjsLib) {
      console.warn("DocRenderer: PDF.js not loaded");
      return;
    }

    _container.innerHTML = `<div class="doc-render-loading"><span class="spin-icon">⟳</span> Đang tải bản xem PDF...</div>`;

    try {
      const arrayBuffer = await _currentFile.arrayBuffer();
      _pdfDoc = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      _pageCount = _pdfDoc.numPages;

      _container.innerHTML = "";

      // Build text index across all pages for risk matching
      const pageTexts = [];
      for (let p = 1; p <= _pageCount; p++) {
        const page = await _pdfDoc.getPage(p);
        const tc   = await page.getTextContent();
        pageTexts.push({ page, tc });
      }

      // Build full text string and position map for fuzzy matching
      const riskPositions = buildRiskPositionMap(pageTexts, _risks);

      // Render each page
      for (let p = 1; p <= _pageCount; p++) {
        const { page, tc } = pageTexts[p - 1];
        await renderPDFPage(page, tc, p, riskPositions[p] || []);
      }
    } catch (err) {
      console.error("DocRenderer PDF error:", err);
      _container.innerHTML = `<div class="doc-render-error">⚠️ Không thể render PDF: ${err.message}</div>`;
    }
  }

  async function renderPDFPage(page, textContent, pageNum, highlights) {
    const viewport = page.getViewport({ scale: _renderScale });

    // Page wrapper
    const pageWrap = document.createElement("div");
    pageWrap.className = "pdf-page-wrap";
    pageWrap.setAttribute("data-page", pageNum);

    // Page number label
    const pageLabel = document.createElement("div");
    pageLabel.className = "pdf-page-label";
    pageLabel.textContent = `Trang ${pageNum} / ${_pageCount}`;
    pageWrap.appendChild(pageLabel);

    // Canvas for PDF rendering
    const canvas  = document.createElement("canvas");
    const ctx     = canvas.getContext("2d");
    canvas.width  = viewport.width;
    canvas.height = viewport.height;
    pageWrap.appendChild(canvas);

    // Text layer div (absolute positioned over canvas for selection & highlights)
    const textLayerDiv = document.createElement("div");
    textLayerDiv.className = "pdf-text-layer";
    textLayerDiv.style.width  = viewport.width  + "px";
    textLayerDiv.style.height = viewport.height + "px";
    pageWrap.appendChild(textLayerDiv);

    _container.appendChild(pageWrap);

    // Render canvas
    await page.render({ canvasContext: ctx, viewport }).promise;

    // Render text layer
    if (window.pdfjsLib.renderTextLayer) {
      await window.pdfjsLib.renderTextLayer({
        textContentSource: textContent,
        container: textLayerDiv,
        viewport,
        textDivs: []
      }).promise;
    } else {
      // Fallback: manually place spans
      textContent.items.forEach(item => {
        if (!item.str) return;
        const span = document.createElement("span");
        const tx   = window.pdfjsLib.Util.transform(viewport.transform, item.transform);
        const style = `left:${tx[4]}px;top:${tx[5] - item.height * _renderScale}px;font-size:${item.height * _renderScale}px;`;
        span.style.cssText = style + "position:absolute;white-space:pre;color:transparent;";
        span.textContent = item.str;
        textLayerDiv.appendChild(span);
      });
    }

    // Apply highlight overlays
    if (highlights.length > 0) {
      applyPDFHighlights(textLayerDiv, highlights, viewport);
    }
  }

  /**
   * Build a map: pageNum → array of {risk, rects}
   * by scanning each page's text items for risk clause text.
   */
  function buildRiskPositionMap(pageTexts, risks) {
    const result = {};

    risks.forEach(risk => {
      if (!risk.clauseText || !risk.clauseText.trim()) return;

      const needle = normalizeText(risk.clauseText);
      if (needle.length < 5) return;

      // Search each page
      for (let p = 0; p < pageTexts.length; p++) {
        const pageNum = p + 1;
        const { tc }  = pageTexts[p];
        const items   = tc.items;

        // Concatenate item texts with positions
        let pageText = "";
        const charMap = []; // charIndex → item index
        items.forEach((item, idx) => {
          const s = item.str || "";
          for (let c = 0; c < s.length; c++) {
            charMap.push(idx);
          }
          pageText += s;
        });

        const normPage = normalizeText(pageText);
        const matchIdx = fuzzyFind(normPage, needle);

        if (matchIdx >= 0) {
          if (!result[pageNum]) result[pageNum] = [];
          // Find which items cover matchIdx..matchIdx+needle.length
          const startItem = charMap[matchIdx] || 0;
          const endItem   = charMap[Math.min(matchIdx + needle.length, charMap.length - 1)] || startItem;
          result[pageNum].push({ risk, startItem, endItem, items });
          break; // found on this page, stop
        }
      }
    });

    return result;
  }

  function applyPDFHighlights(textLayerDiv, highlights, viewport) {
    // After text layer rendered, find spans and apply background color
    const spans = Array.from(textLayerDiv.querySelectorAll("span"));
    if (spans.length === 0) return;

    highlights.forEach(({ risk, startItem, endItem }) => {
      const color = risk.severity === "red"
        ? "var(--risk-red-glow)"
        : risk.severity === "yellow"
        ? "var(--risk-yellow-glow)"
        : "var(--risk-green-glow)";

      const border = risk.severity === "red" ? "var(--risk-red)" : risk.severity === "yellow" ? "var(--risk-yellow)" : "var(--risk-green)";

      // Apply to spans in range
      for (let i = startItem; i <= Math.min(endItem, spans.length - 1); i++) {
        if (spans[i]) {
          spans[i].style.backgroundColor = color;
          spans[i].style.borderRadius = "2px";
          spans[i].style.cursor = "pointer";
          spans[i].title = `⚠ ${risk.title}`;
          spans[i].setAttribute("data-risk-id", risk.id);
          // Add outline to first span of risk
          if (i === startItem) {
            spans[i].style.outline = `2px solid ${border}`;
          }
        }
      }
    });
  }

  // ── DOCX Rendering ────────────────────────────────────────

  async function renderDocx() {
    if (!window.mammoth) {
      console.warn("DocRenderer: mammoth.js not loaded");
      return;
    }

    _container.innerHTML = `<div class="doc-render-loading"><span class="spin-icon">⟳</span> Đang chuyển đổi tài liệu Word...</div>`;

    try {
      const arrayBuffer = await _currentFile.arrayBuffer();
      const result      = await window.mammoth.convertToHtml({ arrayBuffer });
      _mammothHtml      = result.value;

      // Inject risk highlights into the HTML
      const highlightedHtml = injectDocxHighlights(_mammothHtml, _risks);

      _container.innerHTML = `<div class="docx-render-body">${highlightedHtml}</div>`;

      // Bind click events on highlighted spans
      _container.querySelectorAll("[data-risk-id]").forEach(el => {
        el.addEventListener("click", () => {
          const riskId = el.getAttribute("data-risk-id");
          // Dispatch custom event for app.js to handle
          document.dispatchEvent(new CustomEvent("contractguard:riskclick", { detail: { riskId } }));
        });
      });

    } catch (err) {
      console.error("DocRenderer DOCX error:", err);
      _container.innerHTML = `<div class="doc-render-error">⚠️ Không thể render DOCX: ${err.message}</div>`;
    }
  }

  function injectDocxHighlights(html, risks) {
    let result = html;

    // Sort by clauseText length descending to avoid nested replacement issues
    const sorted = [...risks]
      .filter(r => r.clauseText && r.clauseText.trim().length > 8)
      .sort((a, b) => b.clauseText.length - a.clauseText.length);

    const placeholders = [];

    sorted.forEach((risk, idx) => {
      const needle = risk.clauseText.trim();
      // Try exact match first (HTML-escaped)
      const escaped = escHtmlForSearch(needle);

      if (result.includes(escaped)) {
        const cls   = `risk-hl hl-${risk.severity}`;
        const ph    = `%%RISK_PH_${idx}%%`;
        const repl  = `<mark class="${cls}" data-risk-id="${risk.id}" title="${escAttr(risk.title)}" style="cursor:pointer">${escaped}</mark>`;
        placeholders.push({ ph, repl });
        result = result.replace(escaped, ph);
        return;
      }

      // Fuzzy: try matching a significant substring (first 60 chars)
      const shortNeedle = escaped.substring(0, Math.min(60, escaped.length));
      if (shortNeedle.length >= 15 && result.includes(shortNeedle)) {
        const cls   = `risk-hl hl-${risk.severity}`;
        const ph    = `%%RISK_PH_${idx}%%`;
        const repl  = `<mark class="${cls}" data-risk-id="${risk.id}" title="${escAttr(risk.title)}" style="cursor:pointer">${shortNeedle}</mark>`;
        placeholders.push({ ph, repl });
        result = result.replace(shortNeedle, ph);
      }
    });

    // Replace placeholders
    placeholders.forEach(({ ph, repl }) => {
      result = result.replace(ph, repl);
    });

    return result;
  }

  // ── Utilities ─────────────────────────────────────────────

  function normalizeText(s) {
    return (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function fuzzyFind(haystack, needle) {
    if (!needle || !haystack) return -1;
    // Exact normalized match
    const idx = haystack.indexOf(needle);
    if (idx >= 0) return idx;
    // Try shorter prefix (80%)
    const short = needle.substring(0, Math.floor(needle.length * 0.8));
    if (short.length < 10) return -1;
    return haystack.indexOf(short);
  }

  function escHtmlForSearch(s) {
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escAttr(s) {
    return (s || "").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // ── Public interface ──────────────────────────────────────
  return { init, setFile, hasNativeDocument, getRenderMode, renderWithHighlights, reset };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = DocRenderer;
} else {
  window.DocRenderer = DocRenderer;
}
