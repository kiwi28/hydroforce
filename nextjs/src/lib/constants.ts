export const POCKETBASE_URL =
	process.env.POCKETBASE_URL || "https://pb.hydroforce.ro/";
export const POCKETBASE_PUBLIC_URL =
	process.env.NEXT_PUBLIC_POCKETBASE_URL || "https://pb.hydroforce.ro/";

// Spam prevention — time-based check
export const MIN_SUBMIT_TIME_MS = 3_000;

// Contact form limits
export const MAX_IMAGES_PER_INQUIRY = 5;
export const MAX_IMAGE_SIZE_MB = 10;

// Rate limiting
export const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
export const RATE_LIMIT_MAX = 3;

// Business info defaults (overridable via admin)
export const BUSINESS_NAME = "HydroForce";
export const BUSINESS_LOCATION = "Iași, România";
export const BUSINESS_PHONE = "07XX XXX XXX";
export const BUSINESS_EMAIL = "suport@hydroforce.ro";
