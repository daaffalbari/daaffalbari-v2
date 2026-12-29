"use client";

import { useState } from "react";
import styles from "./medium.module.css";

export function ImportActions({ url, html, matched }: { url: string; html: string; matched: boolean }) {
  const [status, setStatus] = useState("");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Article URL copied.");
    } catch {
      setStatus("Copy the article URL from the field below.");
    }
  }

  async function copyStory() {
    try {
      const text = new DOMParser().parseFromString(html, "text/html").body;
      const plain = Array.from(text.children, (item) => item.textContent).join("\n\n");
      await navigator.clipboard.write([new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([plain], { type: "text/plain" }),
      })]);
      setStatus("Story copied. Paste it into a Medium draft and set the canonical link below.");
    } catch {
      setStatus("Formatted copying is unavailable. Try importing the article URL instead.");
    }
  }

  return (
    <>
      <div className={styles.actions}>
        {!matched && (
          <a href="https://medium.com/p/import" target="_blank" rel="noopener noreferrer" onClick={copyLink}>
            Copy URL &amp; open Medium ↗
          </a>
        )}
        <button type="button" onClick={copyStory}>Copy formatted story</button>
      </div>
      <p role="status">{status}</p>
      <label>Original article URL
        <input readOnly value={url} onFocus={(event) => event.target.select()} />
      </label>
      <details>
        <summary>Missing a diagram or an image?</summary>
        <p>Use the formatted copy in a new draft. It includes direct links to interactive diagrams. Check the images, then set the original URL in Medium’s advanced story settings before publishing.</p>
      </details>
    </>
  );
}
