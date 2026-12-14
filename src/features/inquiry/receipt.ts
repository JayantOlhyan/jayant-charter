/** A transport success by itself never establishes that an inquiry was saved. */
export function hasInquiryReceipt(
  status: number,
  data: unknown,
): data is { inquiryId: string; status: "received" } {
  return (status === 201 || status === 200) &&
    !!data && typeof data === "object" &&
    "status" in data && data.status === "received" &&
    "inquiryId" in data && typeof data.inquiryId === "string" &&
    data.inquiryId.trim().length > 0;
}
