"use client";

import { useState } from "react";
import { uploadGigCover } from "@/lib/uploadGigCover";

export default function GigCoverField({ userId, value = "", onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploading(true);

    try {
      const publicUrl = await uploadGigCover(file, userId);
      if (onChange) {
        onChange(publicUrl);
      }
    } catch (err) {
      setError(err?.message || "Image upload fail ho gaya.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div style={{ marginTop: 12 }}>
      <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>
        Gig Cover Image (JPG, PNG, WebP — max 5 MB)
      </label>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={uploading}
        onChange={handleFileChange}
      />

      {uploading && <p style={{ marginTop: 6 }}>Uploading cover...</p>}
      {error && <p style={{ marginTop: 6, color: "#f87171" }}>{error}</p>}

      {value && (
        <div style={{ marginTop: 10 }}>
          <img
            src={value}
            alt="Gig cover preview"
            style={{
              width: "100%",
              maxWidth: 320,
              borderRadius: 8,
              objectFit: "cover",
            }}
          />
        </div>
      )}
    </div>
  );
}
