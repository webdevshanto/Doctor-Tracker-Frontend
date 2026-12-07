// Resolves the doctor route parameter and renders its interactive profile view.
import { DoctorDetailsClient } from "./DoctorDetailsClient";

// This page awaits runtime route params and is allowed to block during navigation.
export const instant = false;

export default async function DoctorDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DoctorDetailsClient id={id} />;
}
