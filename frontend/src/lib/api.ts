import { Assignment } from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5050";

async function handleResponse<T>(res: Response): Promise<T> {
  const json = await res
    .json()
    .catch(() => ({ success: false, error: res.statusText }));
  if (!res.ok || !json.success) {
    throw new Error(json.error || json.message || "Request failed");
  }
  return json.data as T;
}

export async function fetchAssignments(): Promise<Assignment[]> {
  const res = await fetch(`${BASE_URL}/api/assignments`);
  return handleResponse<Assignment[]>(res);
}

export async function fetchAssignment(id: string): Promise<Assignment> {
  const res = await fetch(`${BASE_URL}/api/assignments/${id}`);
  return handleResponse<Assignment>(res);
}

export async function createAssignment(
  data: Partial<Assignment>,
): Promise<Assignment> {
  const res = await fetch(`${BASE_URL}/api/assignments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<Assignment>(res);
}

export async function deleteAssignment(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/assignments/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Delete failed");
}

export async function regenerateAssignment(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/assignments/${id}/regenerate`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Regenerate failed");
}

export async function uploadFile(file: File): Promise<{ filePath: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${BASE_URL}/api/assignments/upload`, {
    method: "POST",
    body: formData,
  });
  return handleResponse<{ filePath: string }>(res);
}

export async function downloadPdf(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/assignments/${id}/pdf`);
  if (!res.ok) throw new Error("PDF download failed");
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `assessment-${id}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
