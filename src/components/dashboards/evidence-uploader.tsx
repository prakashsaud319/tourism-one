"use client";
import { useCallback, useEffect, useState } from "react";
import { FileCheck2, Trash2, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/services/external/supabase/client";
import { EVIDENCE_MAX_BYTES, EVIDENCE_MIME_TYPES, EVIDENCE_TYPES } from "@/schemas/forms";

interface Listing { id: string; name: string; verificationStatus: string }
interface Evidence {
  id: string; documentType: string; fileName: string; storagePath: string;
  mimeType: string; sizeBytes: number; createdAt: string;
}

const TYPE_LABELS: Record<string, string> = {
  BUSINESS_REGISTRATION: "Business registration",
  TAX_DOCUMENT: "PAN / VAT document",
  OWNER_ID: "Owner ID",
  PROPERTY_PHOTO: "Property photo",
  LICENCE: "Licence / permit",
  OTHER: "Other document",
};

export function EvidenceUploader() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [listingId, setListingId] = useState("");
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [documentType, setDocumentType] = useState<string>("BUSINESS_REGISTRATION");
  const [message, setMessage] = useState("Loading your listings...");
  const [busy, setBusy] = useState(false);

  const loadEvidence = useCallback(async (id: string) => {
    if (!id) { setEvidence([]); return; }
    const response = await fetch(`/api/businesses/${id}/evidence`);
    const payload = await response.json();
    if (response.ok) setEvidence(payload.data ?? []);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/businesses/mine");
        const payload = await response.json();
        if (!response.ok) {
          setMessage(payload.message ?? payload.error ?? "Sign in with a business account to upload evidence.");
          return;
        }
        const rows = (payload.data ?? []) as Listing[];
        setListings(rows);
        setListingId(rows[0]?.id ?? "");
        setMessage(rows.length ? "" : "Create a business listing first, then add verification evidence here.");
        if (rows[0]) await loadEvidence(rows[0].id);
      } catch {
        setMessage("Listings could not be reached.");
      }
    })();
  }, [loadEvidence]);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get("file") as File | null;
    if (!listingId || !file || file.size === 0) { setMessage("Choose a listing and a file first."); return; }
    if (!(EVIDENCE_MIME_TYPES as readonly string[]).includes(file.type)) {
      setMessage("Only JPEG, PNG, WebP images or PDF documents are accepted.");
      return;
    }
    if (file.size > EVIDENCE_MAX_BYTES) { setMessage("File is larger than 10 MB."); return; }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setMessage("Storage is not configured yet; nothing was uploaded."); return; }
    setBusy(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) { setMessage("Sign in first; evidence uploads belong to your account folder."); return; }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const storagePath = `${userData.user.id}/${listingId}/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from("business-evidence")
        .upload(storagePath, file, { contentType: file.type, upsert: false });
      if (uploadError) { setMessage(`Upload failed: ${uploadError.message}`); return; }
      const response = await fetch(`/api/businesses/${listingId}/evidence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentType, fileName: file.name, storagePath,
          mimeType: file.type, sizeBytes: file.size,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        await supabase.storage.from("business-evidence").remove([storagePath]);
        setMessage(payload.message ?? payload.error ?? "Evidence could not be registered; the uploaded file was removed.");
        return;
      }
      setMessage(payload.message ?? "Evidence added for verification review.");
      (event.target as HTMLFormElement).reset();
      await loadEvidence(listingId);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: Evidence) {
    const response = await fetch(`/api/businesses/${listingId}/evidence/${item.id}`, { method: "DELETE" });
    const payload = await response.json();
    if (response.ok) {
      const supabase = createSupabaseBrowserClient();
      if (supabase && payload.storagePath) {
        await supabase.storage.from("business-evidence").remove([payload.storagePath]);
      }
      setMessage("Evidence removed.");
      await loadEvidence(listingId);
    } else {
      setMessage(payload.message ?? payload.error ?? "Evidence could not be removed.");
    }
  }

  return (
    <Card className="p-6 sm:p-8">
      <h3 className="flex items-center gap-2 font-display text-2xl text-forest-900">
        <FileCheck2 className="h-6 w-6 text-clay" /> Verification evidence
      </h3>
      <p className="mt-1 text-sm leading-6 text-ink/60">
        Upload registration, tax, ID or licence documents for authority review. Files go to a
        private bucket only you and tourism authorities can read. JPEG, PNG, WebP or PDF, up to 10 MB.
      </p>
      {message && <p role="status" className="mt-4 rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {listings.length > 0 && (
        <form onSubmit={upload} className="mt-5 grid gap-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="evidence-listing">Listing</Label>
              <select
                id="evidence-listing" value={listingId}
                onChange={(e) => { setListingId(e.target.value); void loadEvidence(e.target.value); }}
                className="h-11 rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold"
              >
                {listings.map((listing) => (
                  <option key={listing.id} value={listing.id}>{listing.name} ({listing.verificationStatus})</option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="evidence-type">Document type</Label>
              <select
                id="evidence-type" value={documentType} onChange={(e) => setDocumentType(e.target.value)}
                className="h-11 rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold"
              >
                {EVIDENCE_TYPES.map((type) => <option key={type} value={type}>{TYPE_LABELS[type]}</option>)}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="evidence-file">File</Label>
              <Input id="evidence-file" name="file" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" required />
            </div>
          </div>
          <Button type="submit" className="w-fit" disabled={busy}>
            <Upload className="h-4 w-4" /> {busy ? "Uploading..." : "Upload evidence"}
          </Button>
        </form>
      )}
      {evidence.length > 0 && (
        <ul className="mt-6 divide-y divide-forest-900/8 border-t border-forest-900/10">
          {evidence.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span>
                <strong className="text-sm text-forest-900">{item.fileName}</strong>
                <span className="mt-0.5 block text-xs text-ink/55">
                  {TYPE_LABELS[item.documentType] ?? item.documentType} · {(item.sizeBytes / 1024).toFixed(0)} KB · {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </span>
              <span className="flex items-center gap-2">
                <Badge tone="sand">For review</Badge>
                <Button size="sm" variant="ghost" onClick={() => remove(item)} aria-label={`Remove ${item.fileName}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
