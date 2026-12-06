// A ride's `complaint` field arrives as a stringified JSON array of complaints
// (a ride can have zero, one, or several). Treat the ride as complained when
// that array is non-empty. Tolerates a raw array, a single object, or null, and
// returns false on malformed JSON.
export const hasComplaint = (complaint: any): boolean => {
	if (complaint == null) return false;
	try {
		const parsed =
			typeof complaint === "string" ? JSON.parse(complaint) : complaint;
		return Array.isArray(parsed) ? parsed.length > 0 : parsed != null;
	} catch {
		return false;
	}
};
